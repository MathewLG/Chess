/** Qué tan buena fue cada jugada de una partida y quién iba mejor en cada momento. */
import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import { capturasEn, saldo } from '../rules/cambios.ts';
import { fenOf, legalMoves, load, passTurn, PIECE_VALUE, play } from '../rules/position.ts';
import type { EngineLine } from './engine.ts';
import { BIG_LOSS, SMALL_LOSS, winChance, winLoss } from './score.ts';

export type Analiza = (fen: string, lines: number, ms: number) => Promise<EngineLine[]>;
/** De mejor a peor. `apertura` y `obligada` no se califican: una es conocida y la otra no se eligió. */
export const CALIDADES = ['brillante', 'unica', 'mejor', 'buena', 'apertura', 'obligada', 'imprecisa', 'error', 'grave'] as const;
export type Calidad = (typeof CALIDADES)[number];

interface Descripcion {
  nombre: string;
  plural: string;
  /** Signo con el que se acostumbra anotar. */
  signo?: string;
  tono: 'bien' | 'neutra' | 'mal';
  explica: string;
}
export const CALIDAD: Record<Calidad, Descripcion> = {
  brillante: { nombre: 'Brillante', plural: 'Brillantes', signo: '!!', tono: 'bien', explica: 'Deja que el rival capture algo valioso y aun así es de lo mejor que había.' },
  unica: { nombre: 'Gran jugada', plural: 'Grandes jugadas', signo: '!', tono: 'bien', explica: 'Era la única buena: cualquier otra dejaba la partida bastante peor.' },
  mejor: { nombre: 'La mejor', plural: 'La mejor', tono: 'bien', explica: 'La que elegiría Stockfish.' },
  buena: { nombre: 'Buena', plural: 'Buenas', tono: 'bien', explica: 'Mantiene la partida casi igual que la mejor.' },
  apertura: { nombre: 'De apertura', plural: 'De apertura', tono: 'neutra', explica: 'Un comienzo conocido, que se repite en partidas de maestros.' },
  obligada: { nombre: 'Obligada', plural: 'Obligadas', tono: 'neutra', explica: 'No había otra jugada permitida.' },
  imprecisa: { nombre: 'Imprecisa', plural: 'Imprecisas', signo: '?!', tono: 'neutra', explica: `Había algo mejor. Cuesta de ${SMALL_LOSS} a 10 puntos de cada 100 de probabilidad de ganar.` },
  error: { nombre: 'Error', plural: 'Errores', signo: '?', tono: 'mal', explica: `Empeora la partida. Cuesta de 10 a ${BIG_LOSS} puntos.` },
  grave: { nombre: 'Error grave', plural: 'Errores graves', signo: '??', tono: 'mal', explica: `Puede decidir la partida. Cuesta ${BIG_LOSS} puntos o más.` },
};
export const ERROR = 10;
export const esFallo = (c: Calidad | undefined) => c === 'imprecisa' || c === 'error' || c === 'grave';

/** Lo que se sabe de una posición: la mejor jugada, su valor y el de la segunda, para quien tiene el turno. */
export interface Vistazo { valor: number; mejor?: string; segunda?: [uci: string, valor: number] }

const TOPE = 100_000;
export const terminal = (pos: Chess): Vistazo | undefined => (pos.isCheckmate() ? { valor: -TOPE } : pos.isEnd() ? { valor: 0 } : undefined);

export async function mira(pos: Chess, analiza: Analiza, ms: number): Promise<Vistazo> {
  const end = terminal(pos);
  if (end) return end;
  const [best, second] = await analiza(fenOf(pos), 2, ms);
  return { valor: best!.score, mejor: best!.move, ...(second ? { segunda: [second.move, second.score] as [string, number] } : {}) };
}

/** Lo más que gana quien tiene el turno con una captura, si después ambos siguen capturando en esa casilla. */
const alcance = (pos: Chess) => Math.max(0, ...[...pos.board.occupied].flatMap((s) => capturasEn(pos, makeSquare(s)).map((u) => saldo(pos, u))));

/** Deja que el rival gane material que antes no podía ganar, más de lo que se acaba de capturar. */
function entrega(pos: Chess, uci: string): boolean {
  const after = play(pos, uci);
  if (after.isEnd() || pos.isCheck()) return false;
  const taken = capturasEn(pos, uci.slice(2, 4)).includes(uci) ? PIECE_VALUE[pos.board.get(parseSquare(uci.slice(2, 4))!)!.role] : 0;
  const offered = alcance(after);
  return offered - taken >= 2 && offered > alcance(passTurn(pos));
}

/** Puntos de probabilidad de ganar que costó la jugada. */
export function costo(antes: Vistazo, despues: Vistazo, uci: string): number {
  if (uci === antes.mejor) return 0;
  // Dos valores de la misma búsqueda se comparan mejor que los de dos búsquedas.
  if (antes.segunda?.[0] === uci) return winLoss(antes.valor, antes.segunda[1]);
  return winLoss(antes.valor, -despues.valor);
}

export function califica(pos: Chess, uci: string, antes: Vistazo, despues: Vistazo, previa?: string): Calidad {
  if (legalMoves(pos).length === 1) return 'obligada';
  const loss = costo(antes, despues, uci);
  if (loss >= BIG_LOSS) return 'grave';
  if (loss >= ERROR) return 'error';
  if (loss >= SMALL_LOSS) return 'imprecisa';
  const chance = winChance(antes.valor);
  // Con la partida ya decidida, entregar algo no tiene mérito.
  if (loss < 2 && chance >= 40 && chance < 97 && entrega(pos, uci)) return 'brillante';
  if (uci !== antes.mejor) return 'buena';
  const recapture = previa?.slice(2, 4) === uci.slice(2, 4) && pos.board.occupied.size() > play(pos, uci).board.occupied.size();
  return antes.segunda && !recapture && winLoss(antes.valor, antes.segunda[1]) >= ERROR ? 'unica' : 'mejor';
}

/** Resultado que se guarda con la partida. `v` tiene una posición más que jugadas y se mide desde las blancas. */
export interface Analisis { v: number[]; m: (string | null)[]; c: Calidad[] }

const RAPIDO = 150;
const LENTO = 700;
export type DeApertura = (pos: Chess, uci: string) => boolean;

/** Analiza todas las posiciones. Lo que parece un fallo se mira otra vez con más calma antes de decirlo. */
export async function analizaPartida(inicio: string, jugadas: string[], analiza: Analiza, avance: (x: number) => void = () => {}, deApertura: DeApertura = () => false): Promise<Analisis> {
  const positions = [load(inicio)];
  for (const uci of jugadas) positions.push(play(positions.at(-1)!, uci));
  const seen: Vistazo[] = [];
  for (const [i, pos] of positions.entries()) {
    seen.push(await mira(pos, analiza, RAPIDO));
    avance((0.75 * (i + 1)) / positions.length);
  }
  const doubt = jugadas.flatMap((uci, i) => (costo(seen[i]!, seen[i + 1]!, uci) >= SMALL_LOSS ? [i, i + 1] : []));
  const again = [...new Set(doubt)];
  for (const [n, i] of again.entries()) {
    seen[i] = await mira(positions[i]!, analiza, LENTO);
    avance(0.75 + (0.25 * (n + 1)) / again.length);
  }
  let book = true;
  const c = jugadas.map((uci, i) => {
    const mark = califica(positions[i]!, uci, seen[i]!, seen[i + 1]!, jugadas[i - 1]);
    book &&= deApertura(positions[i]!, uci);
    return book && !esFallo(mark) ? 'apertura' : mark;
  });
  return { v: seen.map((s, i) => (positions[i]!.turn === 'white' ? s.valor : -s.valor)), m: seen.map((s) => s.mejor ?? null), c };
}

/** Precisión de 0 a 100 de un bando: el promedio de sus jugadas según la fórmula pública de Lichess. */
export function precision(a: Analisis, bando: 'white' | 'black', empieza: 'white' | 'black' = 'white'): number | undefined {
  const sign = bando === 'white' ? 1 : -1;
  const own = a.c.flatMap((q, i) => {
    if ((i % 2 === 0) !== (bando === empieza) || q === 'obligada') return [];
    const loss = ['brillante', 'unica', 'mejor'].includes(q) ? 0 : winLoss(sign * a.v[i]!, sign * a.v[i + 1]!);
    return [Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669))];
  });
  return own.length ? Math.round(own.reduce((x, y) => x + y, 0) / own.length) : undefined;
}

/** Quién va mejor, con palabras. `v` se mide desde las blancas. */
export function ventaja(v: number): string {
  const w = winChance(v);
  const who = w >= 50 ? 'las blancas' : 'las negras';
  const lead = Math.max(w, 100 - w);
  return lead < 55 ? 'La partida está igualada' : lead < 65 ? `Van un poco mejor ${who}` : lead < 80 ? `Van mejor ${who}` : lead < 95 ? `Van mucho mejor ${who}` : `Van ganando ${who}`;
}
/** Parte de la barra que ocupan las blancas. Nunca se llena del todo si la partida sigue. */
export const parte = (v: number): number => (Math.abs(v) >= TOPE ? (v > 0 ? 100 : 0) : Math.max(3, Math.min(97, winChance(v))));

const objeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
export const esAnalisis = (v: unknown, jugadas: number): v is Analisis => objeto(v)
  && Array.isArray(v.v) && v.v.length === jugadas + 1 && v.v.every(Number.isFinite)
  && Array.isArray(v.m) && v.m.length === jugadas + 1 && v.m.every((m) => m === null || (typeof m === 'string' && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m)))
  && Array.isArray(v.c) && v.c.length === jugadas && v.c.every((c) => CALIDADES.includes(c as Calidad));
