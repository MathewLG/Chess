import { describe, expect, it } from 'vitest';
import { curriculum } from '../src/curriculum/index.ts';
import { lecciones } from '../src/lecciones/index.ts';
import { acreditadas, aplica, siguienteTramo, TRAMOS, type Resultados } from '../src/mastery/diagnostico.ts';
import { dayOf } from '../src/mastery/mastery.ts';
import { isOpen, logActivity, nextActivity } from '../src/mastery/plan.ts';
import { initialState, isState } from '../src/storage/state.ts';
import { course } from '../src/ui/skills.ts';

const skills = new Map(curriculum.map((s) => [s.id, s]));
const now = new Date(2027, 0, 1, 12);
const run = (know: string[]) => {
  const done: Resultados = {};
  for (let t = siguienteTramo(done); t; t = siguienteTramo(done)) done[t.id] = know.includes(t.id);
  return done;
};
const all = TRAMOS.map((t) => t.id);

describe('diagnóstico inicial', () => {
  it('pregunta posiciones que existen en exámenes', () => {
    for (const t of TRAMOS) for (const [skill, place] of t.pregunta) expect(lecciones.get(skill)?.bloques.examen[place], `${skill} ${place}`).toBeTypeOf('function');
    for (const t of TRAMOS) for (const s of t.acredita) expect(skills.has(s), s).toBe(true);
  });

  it('quien no sabe nada empieza desde el tablero al primer fallo, sin ver letras ni números', () => {
    const done = run([]);
    expect(Object.keys(done)).toEqual(['piezas']);
    expect(acreditadas(done, skills)).toEqual([]);
  });

  it('saber mover sin conocer las casillas deja pendiente solo el tablero', () => {
    const ids = acreditadas(run(['piezas']), skills);
    expect(ids).toContain('caballo');
    expect(ids).not.toContain('tablero');
    const state = aplica(initialState(), ids, now);
    expect(nextActivity(state, course, now)).toEqual({ tipo: 'leccion', skill: 'tablero' });
  });

  const order = ['piezas', ...all.filter((id) => id !== 'piezas')];
  it.each(order.map((_, i) => [order.slice(0, i + 1)]))('con %j siempre hay una lección abierta y nada queda sin prerrequisitos', (know) => {
    const ids = acreditadas(run(know), skills);
    const state = aplica(initialState(), ids, now);
    expect(isState(JSON.parse(JSON.stringify(state)))).toBe(true);
    const missing = ids.filter((id) => !isOpen(state, skills.get(id)!) && !skills.get(id)!.prerequisitos.includes('tablero'));
    expect(missing).toEqual([]);
    // Con el mate en una aprobado, la sesión abre con problemas; después sigue la lección.
    const first = nextActivity(state, course, now);
    if (first.tipo !== 'problemas') return expect(first.tipo).toBe('leccion');
    const warm = { ...logActivity(state, 'problemas', 'hoy', now), ultimoEstudio: dayOf(now) };
    expect(nextActivity(warm, course, now).tipo).toBe('leccion');
  });

  it('no cambia lo que ya estaba aprobado', () => {
    const first = aplica(initialState(), ['tablero'], now);
    expect(aplica(first, ['tablero'], new Date(2027, 5, 1)).habilidades.tablero).toBe(first.habilidades.tablero);
  });
});

describe('después del curso', () => {
  const finished = aplica(initialState(), course.map((s) => s.id), now);
  const played = { ...finished, partidas: [{ dia: dayOf(now) }], ultimoEstudio: dayOf(now) } as unknown as typeof finished;
  it('mezcla todo el curso y luego refuerza una habilidad; al terminar no queda nada', () => {
    expect(nextActivity(played, course, now)).toEqual({ tipo: 'problemas', que: 'hoy' });
    const warm = logActivity(played, 'problemas', 'hoy', now);
    expect(nextActivity(warm, course, now)).toEqual({ tipo: 'practica', skill: 'plan-entrenamiento' });
    const once = logActivity(warm, 'propia', 'plan-entrenamiento', now);
    const second = nextActivity(once, course, now);
    expect(second.tipo).toBe('practica');
    expect(second).not.toEqual({ tipo: 'practica', skill: 'plan-entrenamiento' });
  });
});
