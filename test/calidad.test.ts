import { afterAll, describe, expect, it } from 'vitest';
import { analizaPartida, califica, costo, esAnalisis, parte, precision, ventaja, type Vistazo } from '../src/analysis/calidad.ts';
import { load, play } from '../src/rules/position.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';

const INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const engine = createNodeEngine('lite-single', 60_000);
afterAll(() => engine.close());
const v = (valor: number, mejor?: string, segunda?: [string, number]): Vistazo => ({ valor, ...(mejor ? { mejor } : {}), ...(segunda ? { segunda } : {}) });

describe('calificación de una jugada', () => {
  const start = load(INICIO);
  it.each([
    ['la mejor', 'e2e4', v(30, 'e2e4', ['d2d4', 25]), v(-10), 'mejor'],
    ['buena aunque no sea la mejor', 'd2d4', v(30, 'e2e4', ['d2d4', 25]), v(200), 'buena'],
    ['imprecisa', 'a2a3', v(30, 'e2e4'), v(50), 'imprecisa'],
    ['error', 'a2a3', v(30, 'e2e4'), v(120), 'error'],
    ['error grave', 'a2a3', v(30, 'e2e4'), v(400), 'grave'],
    ['gran jugada: la segunda es mucho peor', 'e2e4', v(30, 'e2e4', ['d2d4', -300]), v(-30), 'unica'],
  ])('%s', (_name, uci, before, after, expected) => expect(califica(start, uci, before, after)).toBe(expected));

  it('no cuenta como fallo lo que apenas cambia una partida ya ganada', () => {
    expect(califica(start, 'a2a3', v(1500, 'e2e4'), v(-1000))).toBe('buena');
    expect(costo(v(1500, 'e2e4'), v(-1000), 'a2a3')).toBeLessThan(3);
  });
  it('no llama elección a la única jugada permitida ni gran jugada a una recaptura', () => {
    expect(califica(load('7k/8/8/8/8/8/5q2/7K w - - 0 1'), 'h1h2', v(-900, 'h1h2'), v(900))).not.toBe('obligada');
    expect(califica(load('k7/8/8/8/8/8/6q1/7K w - - 0 1'), 'h1g2', v(0, 'h1g2'), v(0))).toBe('obligada');
    const recapture = load('4k3/8/2p5/3n4/4P3/8/8/4K3 w - - 0 1');
    expect(califica(recapture, 'e4d5', v(100, 'e4d5', ['e1d1', -300]), v(-100), 'f6d5')).toBe('mejor');
    expect(califica(recapture, 'e4d5', v(100, 'e4d5', ['e1d1', -300]), v(-100), 'a7a6')).toBe('unica');
  });
  it('reconoce una entrega que funciona y no confunde un cambio con ella', () => {
    // Regalo griego: el alfil se entrega en h7.
    const gift = load('rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1');
    expect(califica(gift, 'd3h7', v(150, 'd3h7', ['e1g1', 60]), v(-150))).toBe('brillante');
    const trade = load('3qk3/8/8/8/8/8/8/3QK3 w - - 0 1');
    expect(califica(trade, 'd1d8', v(0, 'd1d8', ['d1d2', 0]), v(0))).toBe('mejor');
  });
});

describe('análisis de una partida', () => {
  const moves = ['e2e4', 'e7e5', 'd1h5', 'b8c6', 'f1c4', 'g8f6', 'h5f7'];
  it('califica cada jugada y mide el valor desde las blancas', async () => {
    const steps: number[] = [];
    const a = await analizaPartida(INICIO, moves, (fen, lines) => engine.analyse(fen, lines), (x) => steps.push(x), (_pos, uci) => ['e2e4', 'e7e5'].includes(uci));
    expect(a.c.slice(0, 2)).toEqual(['apertura', 'apertura']);
    expect(a.c[5]).toBe('grave');
    expect(['mejor', 'unica']).toContain(a.c[6]);
    expect(a.v.at(-1)).toBe(100_000);
    expect(a.m.at(-1)).toBeNull();
    expect(steps.at(-1)).toBe(1);
    expect(steps).toEqual([...steps].sort((x, y) => x - y));
    expect(precision(a, 'white')!).toBeGreaterThan(precision(a, 'black')!);
    expect(esAnalisis(JSON.parse(JSON.stringify(a)), moves.length)).toBe(true);
    expect(esAnalisis(a, 3)).toBe(false);
    expect(play(load(INICIO), a.m[0]!)).toBeDefined();
  }, 60_000);
});

describe('barra', () => {
  it('dice con palabras quién va mejor', () => {
    expect([0, 100, 200, -400, 900, -100_000].map(ventaja)).toEqual([
      'La partida está igualada', 'Van un poco mejor las blancas', 'Van mejor las blancas', 'Van mucho mejor las negras', 'Van ganando las blancas', 'Van ganando las negras']);
  });
  it('solo se llena con el jaque mate', () => {
    expect([100_000, -100_000, 99_990, -5000, 0].map(parte)).toEqual([100, 0, 97, 3, 50]);
  });
});
