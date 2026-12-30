import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { closeBlock, emptyProgress, isReviewDue, openBlock, record } from '../src/mastery/mastery.ts';
import { RULES } from '../src/mastery/pick.ts';
import { exportState, importState, faltaCopia, initialState, isState, upgrade, type AppState } from '../src/storage/state.ts';
import { loadState, saveState } from '../src/storage/db.ts';

function approvedState(): AppState {
  const ids = Array.from({ length: 8 }, (_, i) => `p${i}`);
  let p = openBlock({ ...emptyProgress(), paso: 'examen' }, 'examen', ids, new Set());
  for (const id of ids) p = record(p, { id, correcta: true, ayuda: false, engano: true });
  return { ...initialState(), habilidades: { 'capturar-gratis': closeBlock(p, new Date(2027, 0, 1), RULES) }, vistas: ids };
}

describe('copia en JSON', () => {
  it('conserva el progreso y el repaso programado', () => {
    const state = approvedState();
    const copy = importState(exportState(state, new Date(2027, 0, 1)));
    expect(JSON.parse(JSON.stringify(state))).toEqual(copy);
    expect(isReviewDue(copy.habilidades['capturar-gratis']!, new Date(2027, 1, 1))).toBe(true);
  });

  it.each([
    ['texto suelto', 'hola', 'no es JSON'],
    ['otro archivo', '{"a":1}', 'no es una copia de Maestro'],
    ['versión nueva', '{"formato":"maestro-progreso","estado":{"version":3}}', 'versión más nueva'],
    ['copia sin datos', '{"formato":"maestro-progreso","estado":{"version":2}}', 'dañada'],
  ])('rechaza %s', (_name, text, message) => {
    expect(() => importState(text)).toThrow(message);
  });

  it('rechaza un progreso con fechas o pasos inválidos', () => {
    const state = JSON.parse(JSON.stringify(approvedState()));
    state.habilidades['capturar-gratis'].tarjeta.due = 'ayer';
    expect(isState(state)).toBe(false);
    expect(isState({ ...initialState(), habilidades: { x: { paso: 'intento', repasos: [] } } })).toBe(false);
  });
});

describe('recordatorio de copia', () => {
  it('aparece con avance que perder y cada dos semanas', () => {
    const one = approvedState().habilidades['capturar-gratis']!;
    const state = { ...initialState(), habilidades: { a: one, b: one, c: one } };
    expect(faltaCopia(initialState(), '2026-01-20')).toBe(false);
    expect(faltaCopia(state, '2026-01-20')).toBe(true);
    expect(faltaCopia({ ...state, ultimaCopia: '2026-01-10' }, '2026-01-20')).toBe(false);
    expect(faltaCopia({ ...state, ultimaCopia: '2026-01-06' }, '2026-01-20')).toBe(true);
    expect(isState({ ...state, ultimaCopia: 'ayer' })).toBe(false);
  });
});

describe('versión 1', () => {
  const old = { version: 1, habilidades: { 'capturar-gratis': { paso: 'contraste', repasos: [] } }, vistas: ['x'], ajustes: { notacion: 'palabras', tema: 'claro' }, diasAdelantados: 3 };
  it('conserva el avance y lo pasa al formato nuevo', () => {
    const state = importState(JSON.stringify({ formato: 'maestro-progreso', estado: old }));
    expect(state).toEqual({ version: 2, habilidades: { 'capturar-gratis': { paso: 3, repasos: [] } }, vistas: ['x'], ajustes: { notacion: 'curso', tema: 'claro' } });
  });
  it('no toca un estado que no reconoce', () => {
    expect(upgrade('nada')).toBe('nada');
    expect(isState(upgrade({ ...old, habilidades: { x: { paso: 'raro', repasos: [] } } }))).toBe(false);
  });
});

describe('IndexedDB', () => {
  it('empieza vacío y guarda en orden', async () => {
    expect(await loadState()).toEqual(initialState());
    const state = approvedState();
    void saveState(initialState());
    await saveState(state);
    expect(await loadState()).toEqual(state);
  });
});
