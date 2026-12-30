/** Clasifica con hechos del tablero un error de una partida: `l[0]` es la jugada hecha y `j` el análisis de todas. */
import type { Chess } from 'chessops/chess';
import { parseSquare } from 'chessops/util';
import { enRiesgo, saldo } from '../rules/cambios.ts';
import { play } from '../rules/position.ts';
import { destino } from '../rules/temas.ts';
import { posicionDe } from './reales.ts';
import type { Real } from './types.ts';

export type Fallo = 'amenaza' | 'suelta' | 'oportunidad' | 'juicio';
const captura = (pos: Chess, u: string) => pos.board.get(parseSquare(destino(u))!) !== undefined;
/** La mejor del análisis. */
export const laMejorJ = (r: Real) => Object.keys(r.j!).reduce((a, b) => (r.j![b]![0] > r.j![a]![0] ? b : a));
/** Qué paso del método falló. Sin valor cuando el tablero no lo deja claro. */
export function fallo(r: Real): Fallo | undefined {
  const pos = posicionDe(r);
  const mistake = r.l![0]!;
  const best = laMejorJ(r);
  const reply = r.j![mistake]![1];
  const after = play(pos, mistake);
  const wins = reply !== null && captura(after, reply) && saldo(after, reply) >= 1;
  if (wins) {
    const victim = destino(reply!);
    const before = enRiesgo(pos)?.map((x) => x.casilla) ?? [];
    if (before.includes(victim)) return 'amenaza';
    return victim === destino(mistake) || !before.includes(victim) ? 'suelta' : undefined;
  }
  if ((captura(pos, best) && saldo(pos, best) >= 1) || (play(pos, best).isCheck() && r.j![best]![0] >= 150)) return 'oportunidad';
  return reply && !play(after, reply).isCheck() && !captura(after, reply) && !captura(pos, best) ? 'juicio' : undefined;
}
