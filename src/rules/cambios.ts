import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import { legalMoves, passTurn, PIECE_VALUE, play } from './position.ts';

const valueAt = (pos: Chess, square: string) => {
  const piece = pos.board.get(parseSquare(square)!);
  return piece ? PIECE_VALUE[piece.role] : 0;
};
/** Capturas legales sobre una casilla. Una coronación cuenta solo como dama. */
export const capturasEn = (pos: Chess, square: string): string[] =>
  valueAt(pos, square) === 0 && !pos.board.king.has(parseSquare(square)!) ? [] : legalMoves(pos).filter((u) => u.slice(2, 4) === square && (u.length === 4 || u[4] === 'q'));

/** Lo que gana una captura si después ambos siguen capturando en la misma casilla o se detienen cuando les conviene. */
export const saldo = (pos: Chess, uci: string): number =>
  valueAt(pos, uci.slice(2, 4)) + (uci.length > 4 ? 8 : 0) - cambio(play(pos, uci), uci.slice(2, 4));

/** Lo máximo que gana quien tiene el turno capturando en esa casilla. Cero si no le conviene empezar. */
export const cambio = (pos: Chess, square: string): number => Math.max(0, ...capturasEn(pos, square).map((u) => saldo(pos, u)));

/** La secuencia completa de capturas en una casilla, cada bando con su pieza menos valiosa. */
export function secuencia(pos: Chess, uci: string): string[] {
  const line = [uci];
  let current = play(pos, uci);
  for (;;) {
    const options = capturasEn(current, uci.slice(2, 4));
    if (options.length === 0) return line;
    const value = (u: string) => (current.board.king.has(parseSquare(u.slice(0, 2))!) ? 99 : valueAt(current, u.slice(0, 2)));
    const next = options.reduce((a, b) => (value(b) < value(a) ? b : a));
    line.push(next);
    current = play(current, next);
  }
}

export interface Riesgo { casilla: string; pierde: number }
/** Piezas de quien tiene el turno que el rival ganaría si le tocara jugar. `undefined` si no se puede preguntar (hay jaque). */
export function enRiesgo(pos: Chess): Riesgo[] | undefined {
  if (pos.isCheck()) return undefined;
  const other = passTurn(pos);
  return [...pos.board[pos.turn].diff(pos.board.king)]
    .map((s) => ({ casilla: makeSquare(s), pierde: cambio(other, makeSquare(s)) }))
    .filter((r) => r.pierde > 0);
}
