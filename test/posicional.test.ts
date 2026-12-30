import { describe, expect, it } from 'vitest';
import { estadoDe } from '../src/analysis/meta.ts';
import { casillasClave, corre, cuadrado, oposicion } from '../src/rules/finales.ts';
import { aislados, asedio, columnaAbierta, doblados, esDebil, esPuesto, estructuraDe, factores, movilidad, pasados, peorPieza, retrasados, semiabierta } from '../src/rules/posicional.ts';
import { load } from '../src/rules/position.ts';

describe('peones', () => {
  it('aislados, doblados, pasados y retrasados', () => {
    const p = load('6k1/pp3ppp/8/3p4/8/8/PP2PPPP/6K1 w - - 0 1');
    expect(aislados(p, 'black')).toEqual(['d5']);
    expect(aislados(p, 'white')).toEqual([]);
    const d = load('6k1/p4ppp/3p4/2p1p3/2P1P3/2P5/P4PPP/6K1 w - - 0 1');
    expect(doblados(d, 'white').sort()).toEqual(['c3', 'c4']);
    expect(retrasados(d, 'black')).toEqual(['d6']);
    expect(pasados(load('6k1/5ppp/8/2P5/8/8/5PPP/6K1 w - - 0 1'), 'white')).toEqual(['c5']);
  });
  it('estructuras típicas, y ninguna si no hay', () => {
    expect(estructuraDe(load('6k1/pp3ppp/2p5/3p4/3P4/4P3/PP3PPP/6K1 w - - 0 1'))?.tipo).toBe('carlsbad');
    expect(estructuraDe(load('6k1/pp3ppp/4p3/8/3P4/8/PP3PPP/6K1 w - - 0 1'))).toMatchObject({ tipo: 'aislado', de: 'white' });
    expect(estructuraDe(load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'))).toBeUndefined();
  });
});
describe('casillas y piezas', () => {
  it('casilla débil y puesto', () => {
    const p = load('6k1/5ppp/p2p4/4p3/4P3/2N5/PP3PPP/6K1 w - - 0 1');
    expect(esDebil(p, 'd5', 'black')).toBe(true);
    expect(esPuesto(p, 'd5', 'white')).toBe(true);
    expect(esDebil(load('6k1/2p2ppp/p2p4/4p3/4P3/2N5/PP3PPP/6K1 w - - 0 1'), 'd5', 'black')).toBe(false);
  });
  it('columnas y peor pieza', () => {
    const p = load('6k1/pp3ppp/4p3/8/8/8/PP3PPP/2R3K1 w - - 0 1');
    expect(columnaAbierta(p, 'c1')).toBe(true);
    expect(semiabierta(p, 'e1', 'white')).toBe(true);
    expect(semiabierta(p, 'e1', 'black')).toBe(false);
    const n = load('6k1/5ppp/8/8/3Q4/1P2B3/5PPP/N2R2K1 w - - 0 1');
    expect(peorPieza(n, 'white')).toBe('a1');
    expect(movilidad(n, 'a1')).toBe(1);
  });
  it('factores: positivo favorece a las blancas', () => {
    const p = load('6k1/5ppp/8/8/3N4/8/5PPP/6K1 w - - 0 1');
    expect(factores(p).material).toBeGreaterThan(0);
    expect(asedio(load('6k1/5ppp/8/6N1/8/3B4/5PPP/3Q2K1 w - - 0 1'), 'black')).toBeGreaterThanOrEqual(2);
  });
});
describe('finales', () => {
  it('casillas clave, oposición y cuadrado', () => {
    expect(casillasClave('e4').sort()).toEqual(['d6', 'e6', 'f6']);
    expect(casillasClave('e5').sort()).toEqual(['d6', 'd7', 'e6', 'e7', 'f6', 'f7']);
    expect(casillasClave('a4')).toEqual(['b7', 'b8']);
    expect(oposicion(load('4k3/8/4K3/8/8/8/4P3/8 w - - 0 1'))).toBe(true);
    expect(oposicion(load('4k3/8/3K4/8/8/8/4P3/8 w - - 0 1'))).toBe(false);
    expect(cuadrado('b5', 1)).toContain('e8');
    expect(cuadrado('b5', 1)).not.toContain('f8');
    expect(corre(load('8/8/8/1P3k2/8/8/8/6K1 b - - 0 1')).alcanza).toBe(true);
    expect(corre(load('8/8/8/1P3k2/8/8/8/6K1 w - - 0 1')).alcanza).toBe(false);
  });
});
describe('metas de los finales', () => {
  it('resistir: cumplir las jugadas gana y perder ante una coronación no', () => {
    const start = '4k3/8/4K3/4P3/8/8/8/8 b - - 0 1';
    const resiste = { bando: 'black' as const, gana: 'resiste' as const, maximo: 2, nivel: 6 as const };
    expect(estadoDe(start, resiste, ['e8d8']).resultado).toBe('sigue');
    expect(estadoDe('8/4P1k1/4K3/8/8/8/8/8 b - - 0 1', resiste, ['g7g6', 'e7e8q', 'g6g5']).resultado).toBe('perdida');
  });
  it('decisiva: cinco puntos de más después de la respuesta rival', () => {
    const goal = { bando: 'white' as const, gana: 'decisiva' as const, maximo: 20, nivel: 6 as const };
    expect(estadoDe('6k1/8/8/8/8/8/4R3/4K3 w - - 0 1', goal, ['e2e3']).resultado).toBe('sigue');
    expect(estadoDe('6k1/8/8/8/8/8/4R3/4K3 w - - 0 1', goal, ['e2e3', 'g8f7']).resultado).toBe('ganada');
  });
});
