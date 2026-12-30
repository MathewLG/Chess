/** Reglas exactas de los finales con un peón: casillas clave, oposición y carrera. */
import type { Chess } from 'chessops/chess';
import { makeSquare } from 'chessops/util';

const at = (f: number, r: number) => (f >= 0 && f < 8 && r >= 1 && r <= 8 ? [`${String.fromCharCode(97 + f)}${r}`] : []);
const xy = (s: string): [number, number] => [s.charCodeAt(0) - 97, Number(s[1])];
export const lejos = (a: string, b: string) => { const [[x, y], [u, v]] = [xy(a), xy(b)]; return Math.max(Math.abs(x - u), Math.abs(y - v)); };
const pasa = (r: number) => (r === 2 ? 3 : r);

/** Si el rey del peón blanco llega a una de ellas, gana sin importar a quién le toque. */
export function casillasClave(peon: string): string[] {
  const [f, r] = xy(peon);
  if (f === 0) return ['b7', 'b8'];
  if (f === 7) return ['g7', 'g8'];
  const ranks = r <= 4 ? [r + 2] : [r + 1, r + 2].filter((x) => x <= 8);
  return ranks.flatMap((y) => [-1, 0, 1].flatMap((d) => at(f + d, y)));
}
/** Reyes frente a frente, con una casilla en medio. La tiene quien no mueve. */
export function oposicion(pos: Chess): boolean {
  const [[a, b], [c, d]] = [xy(makeSquare(pos.board.kingOf('white')!)), xy(makeSquare(pos.board.kingOf('black')!))];
  const [x, y] = [Math.abs(a - c), Math.abs(b - d)];
  return (x === 0 && y === 2) || (x === 2 && y === 0);
}
/** ¿El rey negro alcanza al peón blanco si nadie ayuda? `margen`: jugadas que le sobran o le faltan. */
export function corre(pos: Chess): { alcanza: boolean; margen: number; meta: string; pasos: number } {
  const peon = makeSquare([...pos.board.pieces('white', 'pawn')][0]!);
  const meta = `${peon[0]}8`;
  const pasos = 8 - pasa(Number(peon[1]));
  const margen = pasos + (pos.turn === 'black' ? 1 : 0) - lejos(makeSquare(pos.board.kingOf('black')!), meta);
  return { alcanza: margen >= 0, margen, meta, pasos };
}
/** Esquinas y casillas del cuadrado del peón: si el rey rival está dentro o entra, lo alcanza. */
export function cuadrado(peon: string, hacia: -1 | 1): string[] {
  const [f, r0] = xy(peon);
  const r = pasa(r0);
  const n = 8 - r;
  const files = Array.from({ length: n + 1 }, (_, i) => f + i * hacia).filter((x) => x >= 0 && x < 8);
  return files.flatMap((x) => Array.from({ length: n + 1 }, (_, i) => at(x, r + i)).flat());
}
