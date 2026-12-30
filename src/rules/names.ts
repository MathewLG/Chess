import type { Chess } from 'chessops/chess';
import { makeSan } from 'chessops/san';
import type { Role } from 'chessops/types';
import { parseSquare, parseUci } from 'chessops/util';
import { play, toSpanishSan } from './position.ts';

/**
 * Cómo se nombran jugadas y casillas. `palabras` no usa letras ni números del tablero: es lo que ve
 * quien todavía no llega a la lección que los enseña. `casillas` ya los usa, pero dice las jugadas
 * con palabras. `es` y `en` son la notación escrita.
 */
export type Notation = 'palabras' | 'casillas' | 'es' | 'en';

const NAME: Record<Role, string> = { pawn: 'peón', knight: 'caballo', bishop: 'alfil', rook: 'torre', queen: 'dama', king: 'rey' };
const isFeminine = (role: Role) => role === 'rook' || role === 'queen';

export const roleName = (role: Role) => NAME[role];

export const colorName = (color: 'white' | 'black', role: Role) => {
  const masculine = color === 'white' ? 'blanco' : 'negro';
  return isFeminine(role) ? `${masculine.slice(0, -1)}a` : masculine;
};

const PLURAL: Record<Role, string> = { pawn: 'peones', knight: 'caballos', bishop: 'alfiles', rook: 'torres', queen: 'damas', king: 'reyes' };
const pieceOn = (pos: Chess, square: string) => pos.board.get(parseSquare(square)!)!;

/** «el alfil de g4». Con palabras: «el alfil», o «un peón» si su bando tiene varios. */
export function pieceAt(pos: Chess, square: string, notation: Notation): string {
  const { role, color } = pieceOn(pos, square);
  const the = isFeminine(role) ? 'la' : 'el';
  if (notation !== 'palabras') return `${the} ${NAME[role]} de ${square}`;
  const only = pos.board.pieces(color, role).size() === 1;
  return `${only ? the : isFeminine(role) ? 'una' : 'un'} ${NAME[role]}`;
}

/** La pieza que el tablero está señalando: «el alfil marcado». */
export function markedPiece(pos: Chess, square: string, notation: Notation): string {
  if (notation !== 'palabras') return pieceAt(pos, square, notation);
  const { role } = pieceOn(pos, square);
  return isFeminine(role) ? `la ${NAME[role]} marcada` : `el ${NAME[role]} marcado`;
}

/** La pieza de la que se acaba de hablar: «ese alfil». */
export function thatPiece(pos: Chess, square: string, notation: Notation): string {
  if (notation !== 'palabras') return pieceAt(pos, square, notation);
  const { role } = pieceOn(pos, square);
  return `${isFeminine(role) ? 'esa' : 'ese'} ${NAME[role]}`;
}

/** «el caballo de b6 y el peón de c6». Con palabras, las iguales se cuentan: «dos torres». */
export function piecesAt(pos: Chess, squares: string[], notation: Notation): string {
  if (notation !== 'palabras') return list(squares.map((s) => pieceAt(pos, s, notation)));
  const roles = squares.map((s) => pieceOn(pos, s).role);
  return list([...new Set(roles)].map((role) => {
    const n = roles.filter((r) => r === role).length;
    return n === 1 ? pieceAt(pos, squares[roles.indexOf(role)]!, notation) : `${['', '', 'dos', 'tres', 'cuatro'][n] ?? n} ${PLURAL[role]}`;
  }));
}

export const pronounAt = (pos: Chess, square: string) => (isFeminine(pos.board.get(parseSquare(square)!)!.role) ? 'la' : 'lo');

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** «a, b y c». */
export const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} y ${items.at(-1)}`);

/** La jugada, suelta: «Axg4» o «Alfil captura caballo». */
export function san(pos: Chess, uci: string, notation: Notation): string {
  if (notation === 'palabras' || notation === 'casillas') return inWords(pos, uci, notation);
  const english = makeSan(pos, parseUci(uci)!);
  return notation === 'es' ? toSpanishSan(english) : english;
}

/** La jugada dentro de una oración. */
export const quoted = (pos: Chess, uci: string, notation: Notation) =>
  notation === 'palabras' || notation === 'casillas' ? `«${san(pos, uci, notation)}»` : san(pos, uci, notation);

function inWords(pos: Chess, uci: string, notation: 'palabras' | 'casillas'): string {
  const [from, to] = [uci.slice(0, 2), uci.slice(2, 4)];
  const squares = notation === 'casillas';
  const { role } = pieceOn(pos, uci.slice(0, 2));
  const target = pos.board.get(parseSquare(uci.slice(2, 4))!);
  const after = play(pos, uci);
  const promoted = uci.length > 4 ? pieceOn(after, uci.slice(2, 4)).role : undefined;
  const castles = role === 'king' && (target?.color === pos.turn || Math.abs(uci.charCodeAt(0) - uci.charCodeAt(2)) === 2);
  const enPassant = role === 'pawn' && !target && uci[0] !== uci[2];
  const base = castles ? 'Enroque'
    : target ? `${capitalize(NAME[role])}${squares ? ` de ${from}` : ''} captura ${NAME[target.role]}${squares ? ` en ${to}` : ''}`
    : enPassant ? `Peón${squares ? ` de ${from}` : ''} captura peón al paso`
    : squares ? `${capitalize(NAME[role])} de ${from} a ${to}`
    : `Mueve ${pieceAt(pos, from, 'palabras')}`;
  return base + (promoted ? ` y corona ${NAME[promoted]}` : '') + (after.isCheckmate() ? ', jaque mate' : after.isCheck() ? ', jaque' : '');
}
