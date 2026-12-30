/** Tabla exacta de rey y una pieza contra rey: en cuántas jugadas hay mate con juego perfecto. */
import { kingAttacks, queenAttacks, rookAttacks } from 'chessops/attacks';
import { SquareSet } from 'chessops/squareSet';
import type { Chess } from 'chessops/chess';
import { play } from '../rules/position.ts';

export interface Tabla {
  /** Jugadas propias hasta el mate, con el turno de quien tiene la pieza. `undefined` si no hay mate. */
  jugadas: (pos: Chess) => number | undefined;
  /** Lo mismo después de hacer una jugada propia, contándola. */
  despues: (pos: Chess, uci: string) => number | undefined;
}

export function tablaDe(role: 'queen' | 'rook'): Tabla {
  const reach = role === 'queen' ? queenAttacks : rookAttacks;
  const index = (k: number, x: number, r: number) => k * 4096 + x * 64 + r;
  // -1: sin decidir. `mine[i]`: jugadas hasta el mate si mueve la pieza; `theirs[i]`: si mueve el rey solo.
  const mine = new Int8Array(262_144).fill(-1);
  const theirs = new Int8Array(262_144).fill(-1);
  const valid = (k: number, x: number, r: number) => k !== x && x !== r && k !== r && !kingAttacks(k).has(r);
  const pairs: [k: number, x: number, r: number][] = [];
  for (let k = 0; k < 64; k++) for (let x = 0; x < 64; x++) for (let r = 0; r < 64; r++) if (valid(k, x, r)) pairs.push([k, x, r]);
  const occupied = (...s: number[]) => s.reduce((set, q) => set.with(q), SquareSet.empty());

  let openTheirs = pairs;
  let openMine = pairs.filter(([k, x, r]) => !reach(x, occupied(k)).has(r));
  for (let n = 0; n < 40; n++) {
    let changed = false;
    openTheirs = openTheirs.filter(([k, x, r]) => {
      const seen = reach(x, occupied(k));
      let moves = 0;
      for (const to of kingAttacks(r)) {
        if (kingAttacks(k).has(to) || (to !== x && seen.has(to))) continue;
        moves++;
        if (to === x || mine[index(k, x, to)] === -1) return true;
      }
      if (moves === 0 && !seen.has(r)) return true;
      theirs[index(k, x, r)] = n;
      changed = true;
      return false;
    });
    openMine = openMine.filter(([k, x, r]) => {
      const wins = [...kingAttacks(k)].some((to) => to !== x && valid(to, x, r) && theirs[index(to, x, r)] === n)
        || [...reach(x, occupied(k, r))].some((to) => valid(k, to, r) && theirs[index(k, to, r)] === n);
      if (!wins) return true;
      mine[index(k, x, r)] = n + 1;
      changed = true;
      return false;
    });
    if (!changed) break;
  }
  const at = (pos: Chess, side: 'white' | 'black') => {
    const x = pos.board.pieces(side, role).first();
    return x === undefined ? undefined : index(pos.board.kingOf(side)!, x, pos.board.kingOf(side === 'white' ? 'black' : 'white')!);
  };
  const read = (table: Int8Array, i: number | undefined) => (i === undefined || table[i] === -1 ? undefined : table[i]);
  return {
    jugadas: (pos) => read(mine, at(pos, pos.turn)),
    despues: (pos, uci) => {
      const n = read(theirs, at(play(pos, uci), pos.turn));
      return n === undefined ? undefined : n + 1;
    },
  };
}
