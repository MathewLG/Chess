/** Cómo se leen los informes de Stockfish. */
import { afterAll, describe, expect, it } from 'vitest';
import { lector } from '../src/analysis/engine.ts';
import { legalMoves, load } from '../src/rules/position.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';

const info = (depth: number, rank: number, score: string, pv: string) => `info depth ${depth} seldepth 9 multipv ${rank} score ${score} nodes 1 nps 1 hashfull 0 tbhits 0 time 1 pv ${pv}`;
const reads = (lines: string[]) => { const l = lector(); lines.forEach(l.lee); return l.lineas(); };

describe('lector de Stockfish', () => {
  it('ignora una ronda cortada: no compara valores de dos profundidades', () => {
    const cut = [info(8, 1, 'cp 50', 'a2a3 a7a6'), info(8, 2, 'cp 40', 'b2b3'), info(8, 3, 'cp 30', 'c2c3'),
      info(9, 1, 'cp -20', 'b2b3 a7a6'), info(9, 2, 'cp -60', 'a2a3'), info(8, 3, 'cp 30', 'c2c3')];
    expect(reads(cut)).toEqual([{ move: 'a2a3', score: 50, reply: 'a7a6' }, { move: 'b2b3', score: 40 }, { move: 'c2c3', score: 30 }]);
  });
  it('usa la ronda más profunda cuando está completa, y descarta valores provisionales', () => {
    expect(reads([info(8, 1, 'cp 50', 'a2a3'), info(8, 2, 'cp 40', 'b2b3'), info(9, 1, 'cp 90 lowerbound', 'b2b3'), info(9, 1, 'mate 3', 'b2b3'), info(9, 2, 'mate -2', 'a2a3')]))
      .toEqual([{ move: 'b2b3', score: 99_997, mate: 3 }, { move: 'a2a3', score: -99_998, mate: -2 }]);
    expect(reads([])).toEqual([]);
  });

  const engine = createNodeEngine('lite-single', 30_000);
  afterAll(() => engine.close());
  it('entrega cada jugada legal una sola vez, sin importar dónde se corte', async () => {
    const fen = '6k1/1b3rpp/p2p1q2/1ppP4/2P2N2/PP1Q3P/4rPP1/4R1K1 w - - 0 27';
    const lines = await engine.analyse(fen, legalMoves(load(fen)).length);
    expect(lines.map((l) => l.move).sort()).toEqual(legalMoves(load(fen)).sort());
    expect(lines.map((l) => l.score)).toEqual(lines.map((l) => l.score).sort((a, b) => b - a));
  }, 30_000);
});
