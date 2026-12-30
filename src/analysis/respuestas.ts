/** Clasifica una respuesta por lo que hace en el tablero, solo con las reglas. */
import type { Chess } from 'chessops/chess';
import { between } from 'chessops/attacks';
import { parseSquare } from 'chessops/util';
import { capturasEn } from '../rules/cambios.ts';
import { pointingAt } from '../rules/captures.ts';
import { isLegal, legalMoves, matesInOne, passTurn, play } from '../rules/position.ts';

export type Salvada = 'mover' | 'capturar' | 'interponer' | 'defender' | 'otra';
const sq = (s: string) => parseSquare(s)!;

/** Cómo ayuda una jugada a la pieza atacada de `square`. */
export function comoSalva(pos: Chess, uci: string, square: string): Salvada {
  const [from, to] = [uci.slice(0, 2), uci.slice(2, 4)];
  if (from === square) return 'mover';
  const attackers = capturasEn(passTurn(pos), square).map((u) => u.slice(0, 2));
  if (attackers.includes(to)) return 'capturar';
  if (attackers.some((a) => between(sq(a), sq(square)).has(sq(to)))) return 'interponer';
  const before = pointingAt(pos, square, pos.turn).length;
  return pointingAt(play(pos, uci), square, pos.turn).length > before ? 'defender' : 'otra';
}

export type Defensa = 'captura' | 'interpone' | 'cubre' | 'escape';

/** Mates en una que tendría el rival si le tocara. Vacío también cuando hay jaque y no se puede preguntar. */
export const matesDelRival = (pos: Chess): string[] => (pos.isCheck() ? [] : matesInOne(passTurn(pos)));

/** Cómo evita una jugada el mate `mate` del rival. `undefined` si no lo evita. */
export function comoDefiende(pos: Chess, uci: string, mate: string): Defensa | undefined {
  const after = play(pos, uci);
  if (matesInOne(after).length > 0) return undefined;
  const [from, to] = [mate.slice(0, 2), mate.slice(2, 4)];
  if (uci.slice(2, 4) === from) return 'captura';
  if (pos.board.king.has(sq(uci.slice(0, 2)))) return 'escape';
  if (!isLegal(after, mate)) return 'interpone';
  const end = play(after, mate);
  const replies = legalMoves(end);
  if (replies.some((u) => u.slice(2, 4) === to && !end.board.king.has(sq(u.slice(0, 2))))) return 'cubre';
  if (replies.some((u) => end.board.king.has(sq(u.slice(0, 2))))) return to === uci.slice(2, 4) ? 'cubre' : 'escape';
  return replies.length > 0 ? 'interpone' : 'cubre';
}
