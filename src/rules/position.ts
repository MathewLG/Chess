import { Castles, Chess } from 'chessops/chess';
import { makeFen, parseFen } from 'chessops/fen';
import { SquareSet } from 'chessops/squareSet';
import type { Role } from 'chessops/types';
import { makeUci, parseSquare, parseUci } from 'chessops/util';

export const INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const PIECE_VALUE: Record<Role, number> = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 0 };
const SPANISH: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' };

export const toSpanishSan = (san: string) => san.replace(/[KQRBN]/g, (letter) => SPANISH[letter]!);

/** Lanza un error si la posición no es legal. */
export function load(fen: string): Chess {
  return Chess.fromSetup(parseFen(fen).unwrap()).unwrap();
}

/**
 * Para dibujar y recorrer ejercicios donde el rival no juega: acepta tableros sin reyes
 * o con el turno repetido, que las reglas rechazan.
 */
export function loadLoose(fen: string): Chess {
  const setup = parseFen(fen).unwrap();
  const strict = Chess.fromSetup(setup);
  if (strict.isOk) return strict.value;
  const pos = Chess.default();
  pos.board = setup.board.clone();
  pos.turn = setup.turn;
  pos.castles = Castles.empty();
  pos.epSquare = undefined;
  return pos;
}

export const fenOf = (pos: Chess) => makeFen(pos.toSetup());

/** Destinos cuando el rival se queda quieto: nunca se captura al rey. */
export const quietDests = (pos: Chess, square: number): SquareSet => pos.dests(square).diff(pos.board.king);

/**
 * Si el rey de quien juega le quita jugadas a alguna de sus piezas: porque está en jaque, porque una
 * pieza lo tapa de un ataque o porque no puede capturar algo defendido. Antes de enseñar el jaque no
 * debe pasar: la respuesta dependería de una regla que nadie ha explicado.
 */
export function reyLimita(pos: Chess): boolean {
  if (pos.isCheck()) return true;
  const free = { ...pos.ctx(), king: undefined, blockers: SquareSet.empty(), checkers: SquareSet.empty() };
  return [...pos.board[pos.turn]].some((square) => {
    const lost = pos.dests(square, free).diff(pos.dests(square));
    return (pos.board.king.has(square) ? lost.intersect(pos.board.occupied) : lost).nonEmpty();
  });
}

/** Hace la jugada y deja el turno en el mismo bando. */
export const playQuiet = (pos: Chess, uci: string): Chess => {
  const next = pos.clone();
  next.play(parseUci(uci)!);
  next.turn = pos.turn;
  next.epSquare = undefined;
  return next;
};

export const isLegal = (pos: Chess, uci: string) => {
  const move = parseUci(uci);
  return move !== undefined && pos.isLegal(move);
};

export const play = (pos: Chess, uci: string): Chess => {
  if (!isLegal(pos, uci)) throw new Error(`jugada ilegal: ${uci}`);
  const next = pos.clone();
  next.play(parseUci(uci)!);
  return next;
};

/** Mismo tablero con el turno cambiado, para preguntar qué amenaza el rival. */
export const passTurn = (pos: Chess): Chess => {
  const setup = pos.toSetup();
  setup.turn = setup.turn === 'white' ? 'black' : 'white';
  setup.epSquare = undefined;
  return Chess.fromSetup(setup).unwrap();
};

/** El enroque puede escribirse como rey sobre torre (`e1h1`). Aquí siempre se escribe como lo hace Stockfish: `e1g1`. */
export const conEnroque = (pos: Chess, uci: string): string => {
  const own = (s: string) => { const piece = pos.board.get(parseSquare(s)!); return piece?.color === pos.turn ? piece.role : undefined; };
  const [from, to] = [uci.slice(0, 2), uci.slice(2, 4)];
  return own(from) === 'king' && own(to) === 'rook' ? `${from}${to[0]! > from[0]! ? 'g' : 'c'}${from[1]}` : uci;
};

export const legalMoves = (pos: Chess): string[] =>
  [...pos.allDests()].flatMap(([from, dests]) =>
    [...dests].flatMap((to) => {
      const isPromotion = pos.board.pawn.has(from) && SquareSet.backranks().has(to);
      return isPromotion
        ? (['queen', 'rook', 'bishop', 'knight'] as const).map((promotion) => makeUci({ from, to, promotion }))
        : [conEnroque(pos, makeUci({ from, to }))];
    }),
  );

export const matesInOne = (pos: Chess): string[] => legalMoves(pos).filter((uci) => play(pos, uci).isCheckmate());


export const material = (pos: Chess, color: 'white' | 'black') =>
  (Object.keys(PIECE_VALUE) as Role[]).reduce((sum, role) => sum + PIECE_VALUE[role] * pos.board.pieces(color, role).size(), 0);
