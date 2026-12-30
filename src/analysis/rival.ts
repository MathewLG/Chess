import type { Chess } from 'chessops/chess';
import { cambio } from '../rules/cambios.ts';
import { isLegal, legalMoves, matesInOne, play } from '../rules/position.ts';
import type { EngineLine } from './engine.ts';
import { winChance } from './score.ts';

/**
 * Niveles del rival, del más fácil al más fuerte. No equivalen a ningún Elo.
 * `dispersion`: puntos de probabilidad de ganar que el rival está dispuesto a regalar al elegir.
 */
export const NIVELES = [
  { nivel: 1, nombre: 'Nivel 1', detalle: 'Se equivoca muy seguido', dispersion: 30 },
  { nivel: 2, nombre: 'Nivel 2', detalle: 'Se equivoca seguido', dispersion: 16 },
  { nivel: 3, nombre: 'Nivel 3', detalle: 'A veces deja algo colgado', dispersion: 8 },
  { nivel: 4, nombre: 'Nivel 4', detalle: 'Comete errores pequeños', dispersion: 4 },
  { nivel: 5, nombre: 'Nivel 5', detalle: 'Casi no se equivoca', dispersion: 1.5 },
  { nivel: 6, nombre: 'Nivel 6', detalle: 'Stockfish sin errores a propósito', dispersion: 0 },
] as const;

export const dispersionOf = (nivel: number) => NIVELES[Math.max(1, Math.min(NIVELES.length, nivel)) - 1]!.dispersion;

/** Elige entre las jugadas analizadas: cuanto peor es una, menos probable. */
export function chooseMove(lines: EngineLine[], nivel: number, random: () => number): string {
  const spread = dispersionOf(nivel);
  const best = winChance(lines[0]!.score);
  if (spread === 0) return lines[0]!.move;
  const weights = lines.map((l) => Math.exp(-(best - winChance(l.score)) / spread));
  let left = random() * weights.reduce((a, b) => a + b, 0);
  for (const [i, w] of weights.entries()) {
    left -= w;
    if (left <= 0) return lines[i]!.move;
  }
  return lines[0]!.move;
}

/** Jugadas con las que se intenta el mate del pastor, vistas desde las blancas. */
const PASTOR = ['e2e4', 'f1c4', 'd1h5'];
/** Siguiente paso del mate del pastor. `undefined` si ya no se puede sin regalar algo. */
export function siguientePastor(pos: Chess): string | undefined {
  const side = (u: string) => (pos.turn === 'white' ? u : `${u[0]}${9 - Number(u[1])}${u[2]}${9 - Number(u[3])}`);
  const mate = matesInOne(pos)[0];
  if (mate) return mate;
  if (pos.isCheck() || pos.fullmoves > 6) return undefined;
  return PASTOR.map(side).find((u) => isLegal(pos, u) && cambio(play(pos, u), u.slice(2, 4)) === 0 && legalMoves(play(pos, u)).length > 0);
}
