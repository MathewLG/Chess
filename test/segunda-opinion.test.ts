/** Las respuestas de los ejercicios generados se comparan con otra librería de reglas. */
import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { construye, lecciones } from '../src/lecciones/index.ts';
import { semilla } from '../src/tareas/azar.ts';

const azar = semilla(99);
const samples = (skill: string, kind: string, n = 60): string[] => {
  const all = Object.values(lecciones.get(skill)!.bloques).flat();
  const ids = new Set<string>();
  for (let i = 0; ids.size < n && i < n * 12; i++) {
    const id = all[i % all.length]!(azar);
    if (id?.startsWith(`${kind}|`)) ids.add(id);
  }
  expect(ids.size, `${skill} ${kind}`).toBeGreaterThan(10);
  return [...ids];
};
const correct = (skill: string, id: string) => construye(lecciones.get(skill)!, id, 'casillas').correcta;
const open = (fen: string, moves = '') => {
  const game = new Chess(fen);
  for (const uci of moves.split(' ').filter(Boolean)) game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), ...(uci[4] ? { promotion: uci[4] } : {}) });
  return game;
};
const uciOf = (m: { from: string; to: string; promotion?: string | undefined }) => `${m.from}${m.to}${m.promotion ?? ''}`;

describe('los ejercicios coinciden con chess.js', () => {
  it.each(['rey', 'torre', 'alfil', 'dama', 'caballo', 'peon'])('destinos de %s', (skill) => {
    for (const id of samples(skill, 'destinos')) {
      const [, fen, square] = id.split('|') as [string, string, string];
      const to = [...new Set(open(fen).moves({ square: square as never, verbose: true }).map((m) => m.to as string))].sort();
      expect([...correct(skill, id)].sort(), id).toEqual(to.length > 0 ? to : ['ninguna']);
    }
  });
  it('todas las salidas del jaque', () => {
    for (const id of samples('jaque', 'salidas', 40)) {
      const game = open(id.split('|')[1]!);
      expect(game.inCheck()).toBe(true);
      expect([...correct('jaque', id)].sort(), id).toEqual(game.moves({ verbose: true }).map(uciOf).sort());
    }
  });
  it('mate o salida', () => {
    for (const id of samples('jaque-mate', 'salida', 40)) expect(correct('jaque-mate', id)[0] === 'ninguna', id).toBe(open(id.split('|')[1]!).isCheckmate());
  });
  it('finales de partida', () => {
    for (const skill of ['ahogado', 'otras-tablas', 'primera-partida']) {
      for (const id of samples(skill, 'final', 40)) {
        const [, fen, moves] = id.split('|') as [string, string, string];
        const game = open(fen, moves);
        const end = game.isCheckmate() ? 'mate' : game.isStalemate() ? 'ahogado' : game.isInsufficientMaterial() ? 'insuficiente' : game.isThreefoldRepetition() ? 'repeticion' : game.isDrawByFiftyMoves() ? 'cincuenta' : 'sigue';
        expect(correct(skill, id)[0], id).toBe(end);
      }
    }
  });
  it('enroque', () => {
    for (const kind of ['enroca', 'motivo']) {
      for (const id of samples('enroque', kind, 40)) {
        const [, fen, side, moves] = id.split('|') as [string, string, string, string];
        const allowed = open(fen, moves).moves({ verbose: true }).some((m) => (side === 'h' ? m.isKingsideCastle() : m.isQueensideCastle()));
        expect(!['ninguna', 'movido', 'medio', 'jaque', 'pasa', 'llega'].includes(correct('enroque', id)[0]!), id).toBe(allowed);
      }
    }
  });
  it('captura al paso', () => {
    for (const id of samples('al-paso', 'paso', 60)) {
      const [, fen, moves] = id.split('|') as [string, string, string];
      const list = open(fen, moves).moves({ verbose: true }).filter((m) => m.isEnPassant()).map(uciOf);
      const [answer] = correct('al-paso', id);
      if (answer === 'ninguna') expect(list, id).toEqual([]);
      else expect(list, id).toContain(answer);
    }
  });
});
