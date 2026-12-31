/**
 * Genera posiciones de apertura donde el rival amenaza el mate del pastor o el mate del loco.
 *
 *   node scripts/genera-tempranos.ts
 *
 * Con `AGREGA=16` suma hasta 16 por grupo sin tocar las publicadas.
 *
 * Las aperturas se arman con jugadas típicas al azar. Las reglas confirman el mate y Stockfish, las defensas.
 */
import { comoDefiende, matesDelRival } from '../src/analysis/respuestas.ts';
import { buenas } from '../src/content/reales.ts';
import type { Real } from '../src/content/types.ts';
import { fenOf, isLegal, legalMoves, load, matesInOne, play } from '../src/rules/position.ts';
import { elige, revuelve, semilla } from '../src/tareas/azar.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';
import { AGREGA, clave, cupo, escribe, leeLote, yaUsadas } from './agrega.ts';

const azar = semilla(7 + AGREGA);
const engine = createNodeEngine('lite-single', 500_000);
const INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
/** Refleja una jugada para el otro bando. */
const espejo = (u: string) => `${u[0]}${9 - Number(u[1])}${u[2]}${9 - Number(u[3])}${u.slice(4)}`;
const TRANQUILAS = ['e7e5', 'e7e5', 'e7e6', 'd7d6', 'b8c6', 'b8c6', 'a7a6', 'h7h6', 'b7b6', 'c7c5', 'c7c6', 'g8f6', 'f8c5', 'f8e7', 'f8d6', 'c8b7', 'a7a5', 'b7b5'];
const CUPO: Record<string, number> = { pastor: 16, 'pastor-n': 16, loco: 12, 'loco-n': 12, 'mate-pastor': 10, 'mate-pastor-n': 10, 'mate-loco': 8, 'mate-loco-n': 8 };
const found: Real[] = [];
const { tableros: seen } = yaUsadas(['temprano']);
const antes = AGREGA ? leeLote('temprano').length : 0;
const have = (t: string) => found.filter((r) => r.t === t).length;

const limite = Date.now() + Number(process.argv[2] ?? 75) * 1000;
while (Date.now() < limite && Object.keys(CUPO).some((t) => have(t) < cupo(CUPO[t]))) {
  // El atacante juega con blancas y la mitad de las veces se refleja.
  const loco = azar() < 0.5;
  const flip = azar() < 0.5;
  const attack = loco ? [] : ['e2e4', ...revuelve(azar, ['f1c4', elige(azar, ['d1h5', 'd1f3'])])];
  // En el mate del loco ataca quien mueve la dama a h5 o h4 y se equivoca el otro.
  const quiet = loco ? [...revuelve(azar, [elige(azar, ['f7f6', 'f7f5']), 'g7g5']), elige(azar, ['a7a6', 'h7h6', 'b7b6', 'c7c5'])] : [];
  const simple = ['e2e4', ...revuelve(azar, ['d2d4', 'b1c3', 'd2d3', 'a2a3', 'c2c4', 'h2h3', 'g2g3']).slice(0, 2)];
  let pos = load(INICIO);
  const flipMove = (u: string) => (flip ? espejo(u) : u);
  if (flip) {
    // Con el atacante de negras, las blancas gastan primero una jugada tranquila.
    const first = elige(azar, loco ? ['a2a3', 'h2h3', 'b2b3', 'c2c4'] : ['e2e4', 'e2e4', 'b1c3', 'a2a3', 'd2d3']);
    pos = play(pos, first);
  }
  let last = '';
  let before = pos;
  const step = (u: string) => {
    if (!isLegal(pos, flipMove(u))) return false;
    before = pos;
    last = flipMove(u);
    pos = play(pos, last);
    return true;
  };
  const attackerMoves = loco ? simple : attack;
  for (const [i, u] of attackerMoves.entries()) {
    if (!step(u)) break;
    // Se pregunta defensa en cuanto la amenaza aparece; también, si nadie la atendió, el mate.
    if (!pos.isCheck() && !pos.isEnd() && matesInOne(pos).length === 0) {
      const mates = matesDelRival(pos);
      const target = flip ? (loco ? 'h4' : 'f2') : loco ? 'h5' : 'f7';
      if (mates.length === 1 && mates[0]!.slice(2, 4) === target) await keep(`${loco ? 'loco' : 'pastor'}${flip ? '-n' : ''}`, mates[0]!);
    }
    if (i === attackerMoves.length - 1) {
      const careless = revuelve(azar, loco ? quiet : TRANQUILAS).find((q) => isLegal(pos, flipMove(q)));
      if (careless && step(careless)) await keep(`mate-${loco ? 'loco' : 'pastor'}${flip ? '-n' : ''}`);
    } else {
      const options = loco ? quiet.splice(0, 1) : revuelve(azar, TRANQUILAS);
      if (!options.some((q) => step(q))) break;
    }
  }

  async function keep(t: string, mate?: string) {
    if (have(t) >= cupo(CUPO[t])) return;
    const key = clave(pos);
    if (seen.has(key)) return;
    const r: Real = { id: `t${AGREGA ? `${antes}-` : ''}${found.length + 1}`, fen: fenOf(before), previa: last, t };
    if (!mate) {
      const mates = matesInOne(pos);
      const target = flip ? (t.includes('loco') ? 'h4' : 'f2') : t.includes('loco') ? 'h5' : 'f7';
      if (mates.length !== 1 || mates[0]!.slice(2, 4) !== target) return;
      seen.add(key);
      found.push({ ...r, s: mates[0]! });
      return;
    }
    const lines = await engine.analyse(fenOf(pos), legalMoves(pos).length);
    const j = Object.fromEntries(lines.map((l) => [l.move, [l.score, l.reply ?? null] as [number, string | null]]));
    const good = buenas(j);
    if (lines[0]!.score < -350 || good.some((u) => !comoDefiende(pos, u, mate))) return;
    seen.add(key);
    found.push({ ...r, s: mate, j });
  }
}
engine.close();
escribe('temprano', found);
console.log(Object.keys(CUPO).map((t) => `${t} ${have(t)}`).join(', '));
