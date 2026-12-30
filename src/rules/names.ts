import type { Chess } from 'chessops/chess';
import { makeSan } from 'chessops/san';
import type { Role } from 'chessops/types';
import { parseSquare, parseUci } from 'chessops/util';
import { toSpanishSan } from './position.ts';

export type Notation = 'es' | 'en';

const NAME: Record<Role, string> = { pawn: 'peón', knight: 'caballo', bishop: 'alfil', rook: 'torre', queen: 'dama', king: 'rey' };
const isFeminine = (role: Role) => role === 'rook' || role === 'queen';

export const roleName = (role: Role) => NAME[role];

export const colorName = (color: 'white' | 'black', role: Role) => {
  const masculine = color === 'white' ? 'blanco' : 'negro';
  return isFeminine(role) ? `${masculine.slice(0, -1)}a` : masculine;
};

/** «el alfil de g4», «la torre de e1». */
export function pieceAt(pos: Chess, square: string): string {
  const role = pos.board.get(parseSquare(square)!)!.role;
  return `${isFeminine(role) ? 'la' : 'el'} ${NAME[role]} de ${square}`;
}

export const pronounAt = (pos: Chess, square: string) => (isFeminine(pos.board.get(parseSquare(square)!)!.role) ? 'la' : 'lo');

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** «a, b y c». */
export const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} y ${items.at(-1)}`);

export function san(pos: Chess, uci: string, notation: Notation): string {
  const english = makeSan(pos, parseUci(uci)!);
  return notation === 'es' ? toSpanishSan(english) : english;
}
