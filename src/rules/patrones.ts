/** Reconoce la figura de un mate solo por dónde están las piezas. No usa las etiquetas de nadie. */
import { attacks } from 'chessops/attacks';
import type { Chess } from 'chessops/chess';
import { SquareSet } from 'chessops/squareSet';
import type { Square } from 'chessops/types';
import { makeSquare, opposite } from 'chessops/util';

export type Patron = 'coz' | 'opera' | 'pillsbury' | 'morphy' | 'arabe' | 'anastasia' | 'gancho' | 'boden' | 'vecinos' | 'charreteras' | 'paloma' | 'golondrina' | 'septima';

const col = (s: Square) => s & 7;
const row = (s: Square) => s >> 3;
/** Pasos de rey entre dos casillas. */
const lejos = (a: Square, b: Square) => Math.max(Math.abs(col(a) - col(b)), Math.abs(row(a) - row(b)));
const recta = (a: Square, b: Square) => col(a) === col(b) || row(a) === row(b);
/** Sentido de una diagonal: las dos que se cruzan tienen signo contrario. */
const sentido = (a: Square, b: Square) => Math.sign((col(a) - col(b)) * (row(a) - row(b)));
const vecinas = (k: Square) => [...SquareSet.full()].filter((s) => s !== k && lejos(s, k) === 1);

/** Figuras que forma el mate de `pos`. Vacío si no es mate o no es una figura conocida. */
export function patrones(pos: Chess): Patron[] {
  if (!pos.isCheckmate()) return [];
  const loser = pos.turn;
  const winner = opposite(loser);
  const { board } = pos;
  const k = board.kingOf(loser)!;
  const checkers = [...pos.ctx().checkers];
  if (checkers.length !== 1) return [];
  const c = checkers[0]!;
  const by = board.get(c)!.role;
  const occ = board.occupied.without(k);
  const near = vecinas(k);
  const own = (s: Square) => board[loser].has(s);
  const ataca = (from: Square, s: Square) => attacks(board.get(from)!, from, occ).has(s);
  const cuidan = (s: Square, role: 'knight' | 'bishop' | 'pawn' | 'rook') => [...board[winner].intersect(board[role])].filter((f) => f !== s && ataca(f, s));
  const back = row(k) === (loser === 'white' ? 0 : 7);
  const corner = (col(k) === 0 || col(k) === 7) && (row(k) === 0 || row(k) === 7);
  const side = lejos(c, k) === 1;
  const out: Patron[] = [];

  if (by === 'knight' && near.every(own)) out.push('coz');
  if (by === 'rook') {
    const horses = side && recta(c, k) ? cuidan(c, 'knight') : [];
    if (side && back && row(c) === row(k) && cuidan(c, 'bishop').length > 0) out.push('opera');
    const rincon = near.find((s) => (col(s) === 0 || col(s) === 7) && row(s) === row(k));
    if (back && !corner && col(c) === col(k) && rincon !== undefined && (col(k) === 1 || col(k) === 6) && !own(rincon) && cuidan(rincon, 'bishop').length > 0) out.push('pillsbury');
    if (corner && horses.length > 0) out.push('arabe');
    if (!corner && horses.some((h) => cuidan(h, 'pawn').length > 0)) out.push('gancho');
    const second = loser === 'white' ? 1 : 6;
    if (back && side && row(c) === second && [...board[winner].intersect(board.rook)].some((f) => f !== c && row(f) === second)) out.push('septima');
  }
  if ((by === 'rook' || by === 'queen') && (col(k) === 0 || col(k) === 7) && col(c) === col(k) && !side) {
    const inner = near.filter((s) => col(s) !== col(k));
    if (inner.some(own) && inner.some((s) => !own(s) && cuidan(s, 'knight').length > 0)) out.push('anastasia');
  }
  if (by === 'bishop') {
    if (corner && near.some((s) => col(s) !== col(k) && !own(s) && [...board[winner].intersect(board.rook)].some((f) => col(f) === col(s) && ataca(f, s)))) out.push('morphy');
    const other = near.filter((s) => !own(s)).flatMap((s) => cuidan(s, 'bishop').filter((f) => f !== c).map((f) => sentido(f, s)));
    if (other.length > 0) out.push(other.some((d) => d !== sentido(c, k)) ? 'boden' : 'vecinos');
  }
  if (by === 'queen' || by === 'rook') {
    const flat = row(k) === 0 || row(k) === 7;
    const wall = near.filter((s) => (flat ? row(s) === row(k) : col(s) === col(k)));
    const edge = flat || col(k) === 0 || col(k) === 7;
    if (edge && !side && wall.length === 2 && wall.every(own) && (flat ? col(c) === col(k) : row(c) === row(k))) out.push('charreteras');
  }
  if (by === 'queen' && side && near.length === 8) {
    const open = near.filter((s) => s !== c && !attacks(board.get(c)!, c, occ).has(s));
    if (open.length === 2 && open.every(own)) out.push(recta(c, k) ? 'golondrina' : 'paloma');
  }
  return out;
}
/** Piezas que protegen a la que da el mate. */
export function apoyo(pos: Chess): string[] {
  const winner = opposite(pos.turn);
  const [c] = [...pos.ctx().checkers];
  return c === undefined ? [] : [...pos.board[winner]].filter((f) => f !== c && attacks(pos.board.get(f)!, f, pos.board.occupied).has(c)).map(makeSquare);
}
