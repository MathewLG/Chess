import { makeFen } from 'chessops/fen';
import type { Chess } from 'chessops/chess';
import type { TrainingPosition } from '../content/types.ts';
import { captures, isPlain, simpleBalance, statusOf, type Capture } from '../rules/captures.ts';
import { legalMoves, load, matesInOne, passTurn } from '../rules/position.ts';
import { BIG_LOSS, winLoss } from '../analysis/score.ts';
import type { Engine } from '../analysis/engine.ts';

/** Pérdida mínima para afirmar que ninguna captura conviene o que la mejor es la única buena. */
const CLEAR_LOSS = 10;
const UNIQUE_MARGIN = 100;
const MIN_PIECE = 3;
/** Sin piezas colgadas se piden posiciones todavía disputadas, para que no todo dé igual. */
const MAX_IMBALANCE = 500;

const looksGood = (pos: Chess, c: Capture) => c.recapturas.length > 0 && c.gana >= 1 && simpleBalance(pos, c) < 0;

/** Tipo que sugieren las reglas, sin motor. `undefined` si la posición no sirve para esta habilidad. */
export function kindByRules(pos: Chess): TrainingPosition['tipo'] | undefined {
  if (pos.isEnd() || pos.isCheck() || matesInOne(pos).length > 0 || !isPlain(pos)) return undefined;
  if (legalMoves(pos).some((uci) => uci.length > 4)) return undefined;
  const all = captures(pos);
  const free = all.filter((c) => c.recapturas.length === 0);
  if (free.length === 0) return all.some((c) => looksGood(pos, c)) ? 'nada' : undefined;
  return Math.max(...free.map((c) => c.gana)) >= MIN_PIECE ? 'captura' : undefined;
}

/** Revisa con las reglas y con los valores guardados. Vacío significa publicable. */
export function checkPosition(p: TrainingPosition): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, message: string) => { if (!ok) problems.push(`${p.id}: ${message}`); };
  let pos: Chess;
  try {
    pos = load(p.fen);
  } catch (error) {
    return [`${p.id}: posición ilegal (${(error as Error).message})`];
  }
  const all = captures(pos);
  const best = p.jugadas[p.mejor]?.[0];
  need(kindByRules(pos) === p.tipo, `las reglas no confirman el tipo ${p.tipo}`);
  need(JSON.stringify(legalMoves(pos).sort()) === JSON.stringify(Object.keys(p.jugadas).sort()), 'las jugadas analizadas no son las legales');
  if (best === undefined) return [...problems, `${p.id}: falta el valor de la mejor jugada`];
  const loss = (uci: string) => winLoss(best, p.jugadas[uci]![0]);

  const expectedTraps = all.filter((c) => looksGood(pos, c) && loss(c.uci) >= BIG_LOSS).map((c) => c.uci).sort();
  need(JSON.stringify(expectedTraps) === JSON.stringify([...p.trampas].sort()), 'las trampas no coinciden');

  const chosen = all.find((c) => c.uci === p.mejor);
  if (p.tipo === 'captura') {
    need(chosen !== undefined && statusOf(pos, chosen.casilla, all) === 'colgada', 'la mejor jugada no captura algo colgado');
    const others = all.filter((c) => c.recapturas.length === 0 && c.casilla !== chosen?.casilla);
    need(others.every((c) => c.gana < (chosen?.gana ?? 0)), 'hay otra pieza colgada de igual o mayor valor');
    for (const [uci, [value]] of Object.entries(p.jugadas)) {
      if (uci !== p.mejor) need(best - value >= UNIQUE_MARGIN && loss(uci) >= CLEAR_LOSS, `${uci} es casi igual de buena`);
    }
  } else {
    need(Math.abs(best) <= MAX_IMBALANCE, 'la partida ya está decidida');
    need(chosen === undefined, 'la mejor jugada es una captura');
    need(p.trampas.length > 0, 'no hay ninguna captura engañosa');
    for (const c of all) need(loss(c.uci) >= CLEAR_LOSS, `la captura ${c.uci} no es claramente mala`);
  }
  return problems;
}

/** Repite el análisis con el motor y comprueba que sostenga lo publicado. */
export async function checkWithEngine(p: TrainingPosition, engine: Engine): Promise<string[]> {
  const [first, second] = await engine.analyse(p.fen, 2);
  if (first === undefined) return [`${p.id}: sin análisis`];
  if (p.tipo === 'captura') {
    if (first.move !== p.mejor) return [`${p.id}: Stockfish prefiere ${first.move}`];
    return second && first.score - second.score < UNIQUE_MARGIN ? [`${p.id}: ${second.move} es casi igual de buena`] : [];
  }
  return captures(load(p.fen)).some((c) => c.uci === first.move) ? [`${p.id}: Stockfish prefiere capturar`] : [];
}

/** Analiza todas las jugadas y arma la posición publicable, o `undefined` si no cumple. */
export async function buildPosition(id: string, fen: string, engine: Engine): Promise<TrainingPosition | undefined> {
  const pos = load(fen);
  const tipo = kindByRules(pos);
  if (!tipo) return undefined;
  const clean = makeFen(pos.toSetup());
  const all = captures(pos);
  const [quick] = await engine.analyse(clean, 1);
  const bestIsCapture = all.some((c) => c.uci === quick?.move && c.recapturas.length === 0);
  if (!quick || bestIsCapture !== (tipo === 'captura')) return undefined;
  if (tipo === 'nada' && Math.abs(quick.score) > MAX_IMBALANCE) return undefined;

  const lines = await engine.analyse(clean, legalMoves(pos).length);
  const [threat] = await engine.analyse(makeFen(passTurn(pos).toSetup()), 1);
  if (!lines[0] || !threat) return undefined;
  const best = lines[0];
  const jugadas = Object.fromEntries(lines.map((l) => [l.move, [l.score, l.reply ?? null] as [number, string | null]]));
  const trampas = all
    .filter((c) => looksGood(pos, c) && winLoss(best.score, jugadas[c.uci]?.[0] ?? best.score) >= BIG_LOSS)
    .map((c) => c.uci);
  const result: TrainingPosition = { id, fen: clean, tipo, mejor: best.move, trampas, jugadas, amenaza: [threat.move, threat.score] };
  if (checkPosition(result).length > 0) return undefined;
  return (await checkWithEngine(result, engine)).length > 0 ? undefined : result;
}
