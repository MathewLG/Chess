/** Reglas especiales, incluidas las de fin de partida que usa la app al jugar. */
import { describe, expect, it } from 'vitest';
import { finalDe } from '../src/analysis/meta.ts';
import { conEnroque, fenOf, isLegal, legalMoves, load, play } from '../src/rules/position.ts';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const board = (fen: string, moves: string[]) => fenOf(moves.reduce(play, load(fen))).split(' ')[0];

describe('enroque', () => {
  const free = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
  it('mueve rey y torre a los dos lados', () => {
    expect(board(free, ['e1g1'])).toBe('r3k2r/8/8/8/8/8/8/R4RK1');
    expect(board(free, ['e1c1'])).toBe('r3k2r/8/8/8/8/8/8/2KR3R');
    expect(board(free, ['e1g1', 'e8c8'])).toBe('2kr3r/8/8/8/8/8/8/R4RK1');
  });
  it('se escribe igual que en Stockfish, aunque el rey se lleve sobre la torre', () => {
    const castles = (fen: string, king: string) => legalMoves(load(fen)).filter((u) => u.startsWith(king) && 'cgah'.includes(u[2]!)).sort();
    expect(castles(free, 'e1')).toEqual(['e1c1', 'e1g1']);
    expect(castles(free.replace(' w ', ' b '), 'e8')).toEqual(['e8c8', 'e8g8']);
    expect([conEnroque(load(free), 'e1h1'), conEnroque(load(free), 'e1a1'), conEnroque(load(free), 'h1h8')]).toEqual(['e1g1', 'e1c1', 'h1h8']);
  });
  it('no se permite si el rey o la torre ya se movieron, aunque regresen', () => {
    const later = ['h1h2', 'a8b8', 'h2h1', 'b8a8'].reduce(play, load(free));
    expect(isLegal(later, 'e1g1')).toBe(false);
    expect(isLegal(later, 'e1c1')).toBe(true);
    expect(isLegal(['e1e2', 'a8b8', 'e2e1', 'b8a8'].reduce(play, load(free)), 'e1c1')).toBe(false);
  });
  it.each([
    ['en jaque', '4k3/8/8/8/4r3/8/8/R3K2R w KQ - 0 1', false, false],
    ['si pasa por una casilla atacada', '4k3/8/8/8/5r2/8/8/R3K2R w KQ - 0 1', false, true],
    ['si llega a una casilla atacada', '4k3/8/8/8/6r1/8/8/R3K2R w KQ - 0 1', false, true],
    ['con una pieza en medio', '4k3/8/8/8/8/8/8/RN2K2R w KQ - 0 1', true, false],
    ['si solo la torre pasa por una casilla atacada', '4k3/8/8/8/1r6/8/8/R3K2R w KQ - 0 1', true, true],
  ])('%s', (_, fen, short, long) => expect([isLegal(load(fen), 'e1g1'), isLegal(load(fen), 'e1c1')]).toEqual([short, long]));
});

describe('captura al paso', () => {
  const before = '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1';
  it('quita al peón que avanzó dos casillas', () => expect(board(before, ['d7d5', 'e5d6'])).toBe('4k3/8/3P4/8/8/8/8/4K3'));
  it('solo se puede justo después', () => expect(isLegal(['d7d5', 'e1e2', 'e8e7'].reduce(play, load(before)), 'e5d6')).toBe(false));
  it('no se puede si el peón avanzó de una en una', () => expect(isLegal(['d7d6', 'e1e2', 'd6d5'].reduce(play, load(before)), 'e5d6')).toBe(false));
  it('no se puede si deja al rey en jaque', () => expect(isLegal(play(load('4k3/3p4/8/K3P2r/8/8/8/8 b - - 0 1'), 'd7d5'), 'e5d6')).toBe(false));
});

describe('coronación', () => {
  const pos = load('3r1k2/2P5/8/8/8/8/8/4K3 w - - 0 1');
  it('ofrece cuatro piezas al avanzar y al capturar', () => expect(legalMoves(pos).filter((u) => u.startsWith('c7')).sort()).toEqual(['c7c8b', 'c7c8n', 'c7c8q', 'c7c8r', 'c7d8b', 'c7d8n', 'c7d8q', 'c7d8r']));
  it('nunca deja un peón en la última fila', () => expect(() => play(pos, 'c7c8')).toThrow());
  it('pone la pieza elegida', () => expect(board(fenOf(pos), ['c7d8n'])).toBe('3N1k2/8/8/8/8/8/8/4K3'));
});

describe('fin de la partida', () => {
  it('mate', () => expect(finalDe(START, ['f2f3', 'e7e5', 'g2g4', 'd8h4'])).toBe('mate'));
  it('ahogado: sin jugadas y sin jaque', () => {
    expect(finalDe('7k/8/6K1/8/8/8/8/5Q2 w - - 0 1', ['f1f7'])).toBe('ahogado');
    expect(finalDe('7k/8/6K1/8/8/8/8/5Q2 w - - 0 1', ['f1f8'])).toBe('mate');
  });
  const dance = ['g1f3', 'g8f6', 'f3g1', 'f6g8'];
  it('repetición: a la tercera vez, no a la segunda', () => {
    expect(finalDe(START, dance)).toBe('sigue');
    expect(finalDe(START, [...dance, ...dance])).toBe('repeticion');
  });
  it('no es la misma posición si cambió el derecho a enrocar', () => {
    const fen = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
    const loop = ['h1g1', 'h8g8', 'g1h1', 'g8h8'];
    expect(finalDe(fen, [...loop, ...loop])).toBe('sigue');
    expect(finalDe(fen, [...loop, ...loop, ...loop])).toBe('repeticion');
  });
  it('material insuficiente', () => {
    expect(finalDe('7k/8/8/8/8/8/1r6/K1B5 w - - 0 1', ['c1b2'])).toBe('insuficiente');
    expect(finalDe('7k/8/8/8/8/8/8/K1R5 w - - 0 1', [])).toBe('sigue');
  });
  it('50 jugadas sin captura ni peón', () => {
    expect(finalDe('7k/8/8/8/8/8/8/K1R5 w - - 98 80', ['c1c2'])).toBe('sigue');
    expect(finalDe('7k/8/8/8/8/8/8/K1R5 w - - 98 80', ['c1c2', 'h8g8'])).toBe('cincuenta');
  });
});
