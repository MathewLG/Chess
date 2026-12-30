import { describe, expect, it } from 'vitest';
import { describePiece, diagnose, outcome, REASONS, type Reasoning } from '../src/analysis/diagnosis.ts';
import { bases } from '../src/content/bases.ts';
import json from '../src/content/capturar-gratis.json' with { type: 'json' };
import type { PositionSet } from '../src/content/types.ts';
import { captures, rivalPieces } from '../src/rules/captures.ts';
import { pieceAt, piecesAt, san } from '../src/rules/names.ts';
import { legalMoves, load } from '../src/rules/position.ts';
import { initialState } from '../src/storage/state.ts';

/** Casillas («e4») o jugadas («Axg4», «O-O») escritas con notación. */
const NOTATION = /\b[a-h][1-8]\b|\b[RDTACKQBN]?[a-h]?[1-8]?x[a-h][1-8]|O-O/;
const all = Object.values(json as unknown as PositionSet).flat();

describe('sin notación hasta que se enseñe', () => {
  it('una instalación nueva usa palabras', () => {
    expect(initialState().ajustes.notacion).toBe('palabras');
  });

  it('ningún efecto, solución, descripción o diagnóstico de las posiciones publicadas trae notación', () => {
    const texts = new Set<string>();
    for (const p of all) {
      const pos = load(p.fen);
      const options = captures(pos).map((c) => c.uci);
      for (const s of rivalPieces(pos)) texts.add(describePiece(pos, s, 'palabras'));
      for (const uci of Object.keys(p.jugadas)) texts.add(san(pos, uci, 'palabras'));
      for (const answer of [null, ...options]) {
        const o = outcome(p, answer, 'palabras');
        texts.add(o.efecto).add(o.solucion);
        for (const { id: razon } of REASONS[answer === null ? 'ninguna' : 'captura']) {
          for (const candidatas of [answer === null ? [] : [answer], options]) {
            const replies = answer === null ? [undefined] : [null, p.jugadas[answer]![1]];
            for (const respuesta of replies) {
              const r: Reasoning = { candidatas, razon, ...(respuesta === undefined ? {} : { respuesta }) };
              const d = diagnose(p, answer, r, 'palabras');
              if (d) texts.add(d.titulo).add(d.texto);
            }
          }
        }
      }
    }
    expect(texts.size).toBeGreaterThan(300);
    expect([...texts].filter((t) => NOTATION.test(t))).toEqual([]);
  });

  it('el resumen de lo básico tampoco, y sus tableros muestran lo que dice', () => {
    const text = bases.flatMap((b) => [b.titulo, ...b.parrafos, b.tablero?.texto ?? '']);
    expect(text.filter((t) => NOTATION.test(t))).toEqual([]);
    const board = (id: string) => bases.find((b) => b.id === id)!.tablero!;
    const moves = (id: string) => legalMoves(load(board(id).fen)).filter((m) => m.startsWith(board(id).desde!));
    expect(['rey', 'torre', 'alfil', 'dama', 'caballo'].map((id) => moves(id).length)).toEqual([8, 14, 13, 27, 8]);
    expect(moves('peon')).toEqual(['e4d5']);
    expect(moves('captura')).toContain('d1d5');
    expect(moves('captura')).not.toContain('d1d6');
    expect(load(board('jaque').fen).isCheck()).toBe(true);
    expect(load(board('jaque').fen).isCheckmate()).toBe(false);
    expect(load(board('jaque-mate').fen).isCheckmate()).toBe(true);
  });
});

describe('nombrar con palabras', () => {
  const pos = load('r4rk1/pp3ppp/1np5/3p4/6b1/2N5/PPP1BPPP/R4RK1 w - - 0 1');
  it('distingue la única pieza de una entre varias y cuenta las iguales', () => {
    expect(pieceAt(pos, 'g4', 'palabras')).toBe('el alfil');
    expect(pieceAt(pos, 'c6', 'palabras')).toBe('un peón');
    expect(pieceAt(pos, 'a8', 'palabras')).toBe('una torre');
    expect(piecesAt(pos, ['a8', 'f8', 'b6'], 'palabras')).toBe('dos torres y el caballo');
    expect(describePiece(pos, 'd5', 'palabras')).toBe('Lo ataca el caballo; lo defienden el caballo y un peón.');
  });

  it('dice capturas y jugadas especiales', () => {
    expect(san(pos, 'e2g4', 'palabras')).toBe('Alfil captura alfil');
    expect(san(pos, 'g1h1', 'palabras')).toBe('Mueve el rey');
    expect(san(load('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1'), 'e1g1', 'palabras')).toBe('Enroque');
    expect(san(load('7k/8/8/3pP3/8/8/8/K7 w - d6 0 1'), 'e5d6', 'palabras')).toBe('Peón captura peón al paso');
    expect(san(load('3rk3/2P5/8/8/8/8/8/K7 w - - 0 1'), 'c7d8q', 'palabras')).toBe('Peón captura torre y corona dama, jaque');
    expect(san(load('6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1'), 'e1e8', 'palabras')).toBe('Mueve la torre, jaque mate');
  });
});
