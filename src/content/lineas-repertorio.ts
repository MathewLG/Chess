/** Las líneas del repertorio convertidas a jugadas de tablero. */
import { Chess } from 'chessops/chess';
import { parseSan } from 'chessops/san';
import { makeUci } from 'chessops/util';
import { conEnroque, fenOf } from '../rules/position.ts';
import { REPERTORIO } from './repertorio.ts';

export const INICIAL = () => Chess.default();
export const fenDe = fenOf;
export const LINEAS: Record<string, string[]> = Object.fromEntries(REPERTORIO.map((a) => {
  const pos = Chess.default();
  return [a.id, a.jugadas.split(' ').map((s) => { const m = parseSan(pos, s)!; const u = conEnroque(pos, makeUci(m)); pos.play(m); return u; })];
}));
