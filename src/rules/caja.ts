import type { Chess } from 'chessops/chess';
import { attacks, kingAttacks } from 'chessops/attacks';
import { SquareSet } from 'chessops/squareSet';

/**
 * Casillas donde puede moverse el rey rival sin cruzar una casilla atacada, contando la suya.
 * Es el tamaño de «la caja». Se mira a través del rey, porque si se mueve deja libre la línea.
 */
export function caja(pos: Chess, side: 'white' | 'black' = pos.turn): number {
  const king = pos.board.kingOf(side === 'white' ? 'black' : 'white')!;
  const occupied = pos.board.occupied.without(king);
  let attacked = SquareSet.empty();
  for (const s of pos.board[side]) attacked = attacked.union(attacks(pos.board.get(s)!, s, occupied));
  let inside = SquareSet.fromSquare(king);
  let edge = inside;
  while (edge.nonEmpty()) {
    let next = SquareSet.empty();
    for (const s of edge) next = next.union(kingAttacks(s));
    edge = next.diff(attacked).diff(inside).diff(pos.board[side]);
    inside = inside.union(edge);
  }
  return inside.size();
}
