import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import json from '../src/content/capturar-gratis.json' with { type: 'json' };
import type { Pool, PositionSet } from '../src/content/types.ts';
import { EXAM } from '../src/mastery/mastery.ts';
import { pick } from '../src/mastery/pick.ts';
import { captures } from '../src/rules/captures.ts';
import { legalMoves, load } from '../src/rules/position.ts';
import { checkPosition } from '../src/validator/positions.ts';

const set = json as unknown as PositionSet;
const all = Object.values(set).flat();

describe('posiciones publicadas', () => {
  it('todas pasan el validador', () => {
    expect(all.flatMap(checkPosition)).toEqual([]);
  });

  it('práctica, examen y repaso no comparten posiciones', () => {
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    expect(new Set(all.map((p) => p.fen.split(' ')[0])).size).toBe(all.length);
  });

  it('chess.js, una segunda implementación, da las mismas jugadas y recapturas', () => {
    for (const p of all) {
      const chess = new Chess(p.fen);
      expect(chess.moves({ verbose: true }).map((m) => m.lan).sort()).toEqual(legalMoves(load(p.fen)).sort());
      for (const c of captures(load(p.fen))) {
        chess.move({ from: c.desde, to: c.casilla });
        expect(chess.moves({ verbose: true }).filter((m) => m.to === c.casilla).map((m) => m.lan).sort()).toEqual([...c.recapturas].sort());
        chess.undo();
      }
    }
  });

  it('alcanza para varios exámenes sin repetir, y cada uno trae capturas engañosas', () => {
    const seen = new Set<string>();
    let exams = 0;
    for (let ids; (ids = pick('examen', set.examen, seen, Math.random)); exams++) {
      const tricky = ids.filter((id) => set.examen.find((p) => p.id === id)!.trampas.length > 0);
      expect(tricky.length).toBeGreaterThanOrEqual(EXAM.enganos);
      ids.forEach((id) => seen.add(id));
    }
    expect(exams).toBeGreaterThanOrEqual(8);
  });

  it.each(['practica', 'examen', 'repaso'] as Pool[])('%s mezcla blancas y negras', (pool) => {
    const white = set[pool].filter((p) => p.fen.includes(' w ')).length / set[pool].length;
    expect(white).toBeGreaterThan(0.25);
    expect(white).toBeLessThan(0.75);
  });
});

describe('el validador rechaza contenido dañado', () => {
  const good = all.find((p) => p.tipo === 'captura')!;
  it.each([
    ['posición ilegal', { fen: '8/8/8/8/8/8/8/K7 w - - 0 1' }],
    ['tipo equivocado', { tipo: 'nada' as const }],
    ['trampas incompletas', { trampas: ['a1a1'] }],
    ['mejor jugada falsa', { mejor: Object.keys(good.jugadas).find((m) => m !== good.mejor)! }],
    ['jugadas sin analizar', { jugadas: { [good.mejor]: good.jugadas[good.mejor]! } }],
  ])('%s', (_name, change) => {
    expect(checkPosition({ ...good, ...change })).not.toEqual([]);
  });
});
