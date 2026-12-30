import { Chess } from 'chessops/chess';
import { parseFen } from 'chessops/fen';
import { SquareSet } from 'chessops/squareSet';
import type { Role } from 'chessops/types';
import { makeUci, parseUci } from 'chessops/util';

export const PIECE_VALUE: Record<Role, number> = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 0 };
const SPANISH: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' };

export const toSpanishSan = (san: string) => san.replace(/[KQRBN]/g, (letter) => SPANISH[letter]!);

/** Lanza un error si la posición no es legal. */
export function load(fen: string): Chess {
  return Chess.fromSetup(parseFen(fen).unwrap()).unwrap();
}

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

export const legalMoves = (pos: Chess): string[] =>
  [...pos.allDests()].flatMap(([from, dests]) =>
    [...dests].flatMap((to) => {
      const isPromotion = pos.board.pawn.has(from) && SquareSet.backranks().has(to);
      return isPromotion
        ? (['queen', 'rook', 'bishop', 'knight'] as const).map((promotion) => makeUci({ from, to, promotion }))
        : [makeUci({ from, to })];
    }),
  );

export const matesInOne = (pos: Chess): string[] => legalMoves(pos).filter((uci) => play(pos, uci).isCheckmate());


export const material = (pos: Chess, color: 'white' | 'black') =>
  (Object.keys(PIECE_VALUE) as Role[]).reduce((sum, role) => sum + PIECE_VALUE[role] * pos.board.pieces(color, role).size(), 0);
