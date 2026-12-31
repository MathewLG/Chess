/**
 * Revisa en el tablero que un problema cumpla lo que dice la definición de su tema.
 * Las etiquetas vienen de un programa de Lichess con reglas propias; lo que aquí no se confirma no se nombra.
 */
import { attacks } from 'chessops/attacks';
import type { Chess } from 'chessops/chess';
import type { Role } from 'chessops/types';
import { opposite, parseSquare } from 'chessops/util';
import { saldo } from '../rules/cambios.ts';
import { patrones, type Patron } from '../rules/patrones.ts';
import { load, material, play } from '../rules/position.ts';
import { atraida, atrapada, clavadas, descubiertos, despejada, destino, enfiladas, esJaqueDoble, horquilla, interferida, origen, rayosX, sinDefensor } from '../rules/temas.ts';

interface Caso { pos: Chess; line: string[]; own: { pos: Chess; uci: string; after: Chess }[]; end: Chess }
const col = (s: number) => s & 7;
const row = (s: number) => s >> 3;
const lejos = (a: number, b: number) => Math.max(Math.abs(col(a) - col(b)), Math.abs(row(a) - row(b)));
const figura = (...names: Patron[]) => ({ end }: Caso) => patrones(end).some((x) => names.includes(x));
const mateEn = (n: number, orMore = false) => ({ own, end }: Caso) => end.isCheckmate() && (orMore ? own.length >= n : own.length === n);
const final = (roles: Role[], all = false) => ({ pos }: Caso) => {
  const rest = [...pos.board.occupied.diff(pos.board.king).diff(pos.board.pawn)].map((s) => pos.board.getRole(s)!);
  return rest.every((r) => roles.includes(r)) && (roles.length === 0 || rest.length > 0) && (!all || roles.every((r) => rest.includes(r)));
};
const rey = ({ pos }: Caso) => pos.board.kingOf(opposite(pos.turn))!;

/** Mate dado por una pieza de línea: quién lo da, dónde está el rey y quién más participa. */
function mate({ end }: Caso) {
  if (!end.isCheckmate()) return undefined;
  const { board } = end;
  const winner = opposite(end.turn);
  const k = board.kingOf(end.turn)!;
  const checkers = [...end.ctx().checkers];
  const c = checkers[0]!;
  const occ = board.occupied.without(k);
  const near = Array.from({ length: 64 }, (_, s) => s).filter((s) => lejos(s, k) === 1);
  const cuida = (role: Role, s: number) => [...board[winner].intersect(board[role])].filter((f) => f !== s && attacks(board.get(f)!, f, occ).has(s));
  return { board, k, c, by: board.getRole(c)!, solo: checkers.length === 1, near, cuida, propias: board[end.turn], esquina: (col(k) === 0 || col(k) === 7) && (row(k) === 0 || row(k) === 7), fondo: row(k) === (end.turn === 'white' ? 0 : 7), orilla: [0, 7].includes(col(k)) || [0, 7].includes(row(k)) };
}
type Mate = NonNullable<ReturnType<typeof mate>>;
const siMate = (f: (m: Mate) => boolean) => (x: Caso) => { const m = mate(x); return m !== undefined && m.solo && f(m); };
const recto = (a: number, b: number) => col(a) === col(b) || row(a) === row(b);

const REGLAS: Record<string, (x: Caso) => boolean> = {
  mateIn1: mateEn(1), mateIn2: mateEn(2), mateIn3: mateEn(3), mateIn4: mateEn(4), mateIn5: mateEn(5, true),
  backRankMate: siMate(({ fondo, by, c, k, near, propias, board }) => fondo && (by === 'rook' || by === 'queen') && row(c) === row(k) && near.filter((s) => row(s) !== row(k)).some((s) => propias.intersect(board.pawn).has(s))),
  smotheredMate: figura('coz'), operaMate: figura('opera'), pillsburysMate: figura('pillsbury'), anastasiaMate: figura('anastasia'), arabianMate: figura('arabe'), hookMate: figura('gancho'),
  bodenMate: figura('boden'), doubleBishopMate: figura('vecinos'), epauletteMate: figura('charreteras'), dovetailMate: figura('paloma'), swallowstailMate: figura('golondrina'), morphysMate: figura('morphy'), blindSwineMate: figura('septima'),
  cornerMate: siMate(({ esquina, by, near, cuida, board }) => esquina && (by === 'knight' || near.some((s) => cuida('knight', s).length > 0)) && board.rooksAndQueens().nonEmpty()),
  vukovicMate: siMate(({ orilla, by, c, k, near, cuida }) => orilla && by === 'rook' && lejos(c, k) === 1 && recto(c, k) && near.some((s) => s !== c && cuida('knight', s).length > 0) && (['king', 'pawn', 'bishop', 'rook', 'queen', 'knight'] as Role[]).some((r) => cuida(r, c).length > 0)),
  killBoxMate: siMate(({ by, c, k, cuida }) => by === 'rook' && lejos(c, k) === 1 && recto(c, k) && cuida('queen', c).some((q) => lejos(q, k) === 2)),
  triangleMate: siMate(({ by, c, k, cuida }) => by === 'queen' && lejos(c, k) === 1 && cuida('rook', c).some((r) => lejos(r, k) <= 2 && !(col(r) === col(k) && col(c) === col(k)) && !(row(r) === row(k) && row(c) === row(k)))),
  balestraMate: siMate(({ by, near, cuida }) => by === 'bishop' && near.some((s) => cuida('queen', s).length > 0)),
  fork: ({ own }) => own.some(({ pos, uci }) => horquilla(pos, uci).length > 1),
  pin: ({ pos, own }) => clavadas(pos, opposite(pos.turn)).length > 0 || own.some(({ after }) => clavadas(after, opposite(pos.turn)).length > 0),
  skewer: ({ pos, own }) => own.some(({ after }) => enfiladas(after, opposite(pos.turn)).length > 0),
  discoveredAttack: ({ own }) => own.some(({ pos, uci }) => descubiertos(pos, uci).length > 0),
  doubleCheck: ({ own }) => own.some(({ pos, uci }) => esJaqueDoble(pos, uci)),
  hangingPiece: ({ pos, line }) => pos.board.occupied.has(parseSquare(destino(line[0]!))!) && saldo(pos, line[0]!) >= 1,
  // La pieza que cae no tenía salida en algún momento de la línea.
  trappedPiece: ({ own }) => own.some(({ pos, after }, i) => {
    const caen = own.slice(i).map(({ uci }) => destino(uci));
    return [after, i === 0 ? pos : after].some((p) => [...p.board[opposite(pos.turn)].diff(p.board.king).diff(p.board.pawn)].some((s) => { const q = p.clone(); q.turn = opposite(pos.turn); q.epSquare = undefined; return caen.length > 0 && !q.isCheck() && atrapada(q, square(s)); }));
  }),
  capturingDefender: ({ pos, line }) => sinDefensor(pos, line)?.clase === 'captura',
  deflection: ({ pos, own, line }) => own.some((_, i) => sinDefensor(line.slice(0, i * 2).reduce(play, pos), line.slice(i * 2))?.clase === 'desvia'),
  attraction: ({ own, pos, line }) => own.some((_, i) => atraida(line.slice(0, i * 2).reduce(play, pos), line.slice(i * 2)) !== undefined),
  interference: ({ own, pos, line }) => own.some((_, i) => interferida(line.slice(0, i * 2).reduce(play, pos), line.slice(i * 2)) !== undefined),
  clearance: ({ own, pos, line }) => own.some((_, i) => despejada(line.slice(0, i * 2).reduce(play, pos), line.slice(i * 2)) !== undefined),
  xRayAttack: ({ own, pos, line }) => own.some((_, i) => rayosX(line.slice(0, i * 2).reduce(play, pos), line.slice(i * 2)) !== undefined),
  sacrifice: ({ pos, line, end }) => {
    const lead = (p: Chess) => material(p, pos.turn) - material(p, opposite(pos.turn));
    let p = pos;
    return line.some((u) => { p = play(p, u); return p.turn === pos.turn && lead(p) <= lead(pos) - 2; }) || (end.isCheckmate() && lead(end) <= lead(pos) - 2);
  },
  advancedPawn: ({ own }) => own.some(({ pos, uci }) => pos.board.getRole(parseSquare(origen(uci))!) === 'pawn' && (pos.turn === 'white' ? Number(uci[3]) >= 6 : Number(uci[3]) <= 3)),
  promotion: ({ own }) => own.some(({ uci }) => uci.length > 4),
  underPromotion: ({ own }) => own.some(({ uci }) => uci.length > 4 && uci[4] !== 'q'),
  enPassant: ({ own }) => own.some(({ pos, uci }) => pos.board.getRole(parseSquare(origen(uci))!) === 'pawn' && uci[0] !== uci[2] && !pos.board.occupied.has(parseSquare(destino(uci))!)),
  quietMove: ({ own }) => own.some(({ pos, uci, after }) => !after.isCheck() && !pos.board.occupied.has(parseSquare(destino(uci))!) && uci.length === 4),
  kingsideAttack: (x) => col(rey(x)) >= 5, queensideAttack: (x) => col(rey(x)) <= 3,
  attackingF2F7: ({ pos, own }) => own.some(({ uci }) => destino(uci) === (pos.turn === 'white' ? 'f7' : 'f2')),
  pawnEndgame: final([]), rookEndgame: final(['rook']), bishopEndgame: final(['bishop']), knightEndgame: final(['knight']), queenEndgame: final(['queen']), queenRookEndgame: final(['queen', 'rook'], true),
};
/** Temas que describen la decisión y no una figura del tablero: se toma la palabra de Lichess y la app los presenta con cuidado. */
export const SIN_REGLA = ['intermezzo', 'defensiveMove', 'exposedKing', 'zugzwang'] as const;

const square = (s: number) => `${'abcdefgh'[col(s)]}${row(s) + 1}`;

/** Por tema: `true` si se confirma, `false` si el tablero lo contradice y `undefined` si no hay cómo comprobarlo. */
export function confirmados(temas: string[], fen: string, jugadas: string[]): Map<string, boolean | undefined> {
  const pos = play(load(fen), jugadas[0]!);
  const line = jugadas.slice(1);
  const own: Caso['own'] = [];
  let p = pos;
  line.forEach((uci, i) => { const after = play(p, uci); if (i % 2 === 0) own.push({ pos: p, uci, after }); p = after; });
  const x: Caso = { pos, line, own, end: p };
  return new Map(temas.map((t) => [t, REGLAS[t]?.(x)]));
}
/** Los temas que el tablero no contradice. */
export const soloCiertos = (temas: string[], fen: string, jugadas: string[]): string[] => { const seen = confirmados(temas, fen, jugadas); return temas.filter((t) => seen.get(t) !== false); };
