import { describe, expect, it } from 'vitest';
import { empieza, finDe, muestra, OPCIONES, sinTiempo, trasJugar } from '../src/partida/libre.ts';
import { load } from '../src/rules/position.ts';
import { exportState, importState, initialState, isState } from '../src/storage/state.ts';

const INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const conReloj = { ...OPCIONES, reloj: { minutos: 5, incremento: 3 } };

describe('reloj', () => {
  it('da el mismo tiempo a los dos', () => {
    expect(empieza(conReloj, 1).quedan).toEqual({ white: 300_000, black: 300_000 });
    expect(empieza(OPCIONES, 1).quedan).toBeUndefined();
  });
  it('no gasta en la primera jugada; después descuenta y suma los segundos extra', () => {
    const start = { white: 300_000, black: 300_000 };
    expect(trasJugar(start, 'white', 9000, 3, true)).toEqual(start);
    expect(trasJugar(start, 'black', 9000, 3, false)).toEqual({ white: 300_000, black: 294_000 });
    expect(trasJugar({ white: 500, black: 1 }, 'white', 9000, 0, false).white).toBe(0);
  });
  it.each([[300_000, '5:00'], [61_000, '1:01'], [3_725_000, '1:02:05'], [20_000, '0:20'], [7_430, '0:07.4'], [-5, '0:00.0']])('escribe %i como %s', (ms, text) => expect(muestra(ms)).toBe(text));
});

describe('final de la partida', () => {
  it('pierde quien se queda sin tiempo', () => expect(sinTiempo(load(INICIO), 'white')).toEqual({ gana: 'black', motivo: 'tiempo' }));
  it('son tablas si al otro bando solo le queda el rey', () => {
    expect(sinTiempo(load('3k4/8/8/8/8/8/4Q3/4K3 w - - 0 1'), 'white')).toEqual({ motivo: 'tiempo-tablas' });
    expect(sinTiempo(load('3k4/8/8/8/8/8/4Q3/4K3 b - - 0 1'), 'black')).toEqual({ gana: 'white', motivo: 'tiempo' });
  });
  it('reconoce el mate y respeta lo acordado', () => {
    expect(finDe(INICIO, {}, ['f2f3', 'e7e5', 'g2g4', 'd8h4'], 'white')).toEqual({ gana: 'black', motivo: 'mate' });
    expect(finDe(INICIO, {}, ['e2e4'], 'black')).toBeUndefined();
    expect(finDe(INICIO, { fin: { motivo: 'acuerdo' } }, ['e2e4'], 'black')).toEqual({ motivo: 'acuerdo' });
  });
});

describe('copia', () => {
  const state = { ...initialState(), opcionesLibre: conReloj, libre: { ...empieza(conReloj, 5), jugadas: ['e2e4'] } };
  it('conserva la partida libre', () => expect(importState(exportState(state, new Date())).libre).toEqual(state.libre));
  it('rechaza jugadas imposibles y relojes rotos', () => {
    expect(isState({ ...state, libre: { ...state.libre, jugadas: ['e2e5'] } })).toBe(false);
    expect(isState({ ...state, libre: { ...state.libre, quedan: undefined } })).toBe(false);
    expect(isState({ ...state, opcionesLibre: { ...conReloj, modo: 'red' } })).toBe(false);
  });
});
