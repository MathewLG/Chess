import type { Chess } from 'chessops/chess';
import { parseSquare } from 'chessops/util';
import type { GuidedPosition } from '../content/types.ts';
import { captures, isPlain, rivalPieces, statusOf } from '../rules/captures.ts';
import { load, matesInOne } from '../rules/position.ts';
import type { Engine } from '../analysis/engine.ts';

const UNIQUE_MARGIN = 100;
const MAX_ADVANTAGE = 1500;

/** Tres piezas rivales, además de peones: una colgada, otra atacada y defendida. Devuelve la captura gratis. */
export function guidedByRules(pos: Chess): string | undefined {
  if (pos.isEnd() || pos.isCheck() || matesInOne(pos).length > 0 || !isPlain(pos)) return undefined;
  const all = captures(pos);
  const free = all.filter((c) => c.recapturas.length === 0);
  if (free.length !== 1 || free[0]!.gana < 3) return undefined;
  const pieces = rivalPieces(pos).filter((s) => !pos.board.pawn.has(parseSquare(s)!));
  const states = pieces.map((s) => statusOf(pos, s, all));
  return pieces.length === 3 && states.includes('defendida') ? free[0]!.uci : undefined;
}

export async function checkGuided(p: GuidedPosition, engine: Engine): Promise<string[]> {
  if (guidedByRules(load(p.fen)) !== p.mejor) return [`las reglas no confirman ${p.mejor}: ${p.fen}`];
  const [first, second] = await engine.analyse(p.fen, 2);
  if (first?.move !== p.mejor) return [`Stockfish prefiere ${first?.move}: ${p.fen}`];
  if (Math.abs(first.score) > MAX_ADVANTAGE) return [`la partida ya está decidida: ${p.fen}`];
  return second && first.score - second.score < UNIQUE_MARGIN ? [`${second.move} es casi igual de buena: ${p.fen}`] : [];
}
