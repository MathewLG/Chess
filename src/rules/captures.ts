import type { Chess } from 'chessops/chess';
import { attacks } from 'chessops/attacks';
import { makeSquare, parseSquare } from 'chessops/util';
import { legalMoves, PIECE_VALUE, play } from './position.ts';

/** Estado de una pieza frente a quien tiene el turno. */
export type PieceStatus = 'sin-ataque' | 'defendida' | 'colgada';

export interface Capture {
  uci: string;
  desde: string;
  casilla: string;
  gana: number;
  /** Jugadas con las que el rival puede recapturar en la misma casilla. */
  recapturas: string[];
}

const target = (uci: string) => uci.slice(2, 4);

const recaptures = (pos: Chess, uci: string) =>
  legalMoves(play(pos, uci)).filter((reply) => target(reply) === target(uci));

/** Capturas legales de quien tiene el turno. La captura al paso no cuenta: no cae en la casilla de la pieza. */
export function captures(pos: Chess): Capture[] {
  const rival = pos.turn === 'white' ? 'black' : 'white';
  return legalMoves(pos)
    .filter((uci) => pos.board[rival].has(parseSquare(target(uci))!))
    .map((uci) => ({
      uci,
      desde: uci.slice(0, 2),
      casilla: target(uci),
      gana: PIECE_VALUE[pos.board.get(parseSquare(target(uci))!)!.role],
      recapturas: recaptures(pos, uci),
    }));
}

/** Material que queda después de capturar y de la recaptura, si existe. */
export function simpleBalance(pos: Chess, capture: Capture): number {
  const mover = pos.board.get(parseSquare(capture.desde)!)!;
  return capture.gana - (capture.recapturas.length > 0 ? PIECE_VALUE[mover.role] : 0);
}

export function statusOf(pos: Chess, square: string, all = captures(pos)): PieceStatus {
  const here = all.filter((c) => c.casilla === square);
  if (here.length === 0) return 'sin-ataque';
  return here.some((c) => c.recapturas.length === 0) ? 'colgada' : 'defendida';
}

export const rivalPieces = (pos: Chess): string[] =>
  [...pos.board[pos.turn === 'white' ? 'black' : 'white']]
    .filter((square) => !pos.board.king.has(square))
    .map(makeSquare);

/** Piezas del bando indicado que apuntan a una casilla, sin revisar si la jugada sería legal. */
export function pointingAt(pos: Chess, square: string, color: 'white' | 'black'): string[] {
  const goal = parseSquare(square)!;
  return [...pos.board[color]]
    .filter((from) => attacks(pos.board.get(from)!, from, pos.board.occupied).has(goal))
    .map(makeSquare);
}

/**
 * Verdadero si lo que se ve a simple vista coincide con las reglas en cada pieza rival:
 * sin clavadas, sin defensas que aparecen al capturar y sin defensores que no pueden actuar.
 */
export function isPlain(pos: Chess): boolean {
  const all = captures(pos);
  const rival = pos.turn === 'white' ? 'black' : 'white';
  return rivalPieces(pos).every((square) => {
    const here = all.filter((c) => c.casilla === square);
    const defended = pointingAt(pos, square, rival).length > 0;
    return here.length === pointingAt(pos, square, pos.turn).length && here.every((c) => c.recapturas.length > 0 === defended);
  });
}

