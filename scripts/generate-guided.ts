/**
 * Genera las posiciones de la práctica guiada con una semilla fija y las valida con Stockfish.
 *
 *   node scripts/generate-guided.ts
 */
import { writeFileSync } from 'node:fs';
import { Board } from 'chessops/board';
import { makeFen } from 'chessops/fen';
import { defaultSetup } from 'chessops/setup';
import type { Role } from 'chessops/types';
import { shuffle } from '../src/mastery/pick.ts';
import { load } from '../src/rules/position.ts';
import { checkGuided, guidedByRules } from '../src/validator/guided.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';

const AMOUNT = 12;
const OUT = new URL('../src/content/guiada.json', import.meta.url);
let seed = 20261230;
/** mulberry32: basta para repetir la misma lista en cualquier computadora. */
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const between = (from: number, to: number) => from + Math.floor(random() * (to - from + 1));

function propose(): string {
  const board = Board.empty();
  const free = shuffle([...Array(64).keys()], random);
  const put = (color: 'white' | 'black', role: Role, ranks: [number, number]) => {
    const index = free.findIndex((s) => s >> 3 >= ranks[0] && s >> 3 <= ranks[1]);
    board.set(free.splice(index, 1)[0]!, { color, role });
  };
  const pieces: Role[] = ['knight', 'bishop', 'rook', 'queen', 'knight', 'bishop', 'rook'];
  put('white', 'king', [0, 0]);
  put('black', 'king', [7, 7]);
  for (const role of shuffle(pieces, random).slice(0, 3)) put('white', role, [0, 4]);
  for (const role of shuffle(pieces, random).slice(0, 3)) put('black', role, [2, 6]);
  for (let i = between(2, 4); i > 0; i--) put('white', 'pawn', [1, 2]);
  for (let i = between(2, 4); i > 0; i--) put('black', 'pawn', [5, 6]);
  const setup = defaultSetup();
  return makeFen({ ...setup, board, castlingRights: setup.castlingRights.without(0).without(7).without(56).without(63) });
}

const engine = createNodeEngine();
const found: { fen: string; mejor: string }[] = [];
const solutions = new Set<string>();
while (found.length < AMOUNT) {
  const fen = propose();
  let best: string | undefined;
  try {
    best = guidedByRules(load(fen));
  } catch {
    continue;
  }
  if (!best || solutions.has(best.slice(2, 4))) continue;
  const candidate = { fen, mejor: best };
  if ((await checkGuided(candidate, engine)).length > 0) continue;
  solutions.add(best.slice(2, 4));
  found.push(candidate);
}
engine.close();
writeFileSync(OUT, `${JSON.stringify(found, null, 2)}\n`);
console.log(`${found.length} posiciones`);
process.exit(0);
