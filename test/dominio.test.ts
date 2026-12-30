import { describe, expect, it } from 'vitest';
import { closeBlock, dayOf, emptyProgress, isReviewDue, nextStep, openBlock, passes, record, startLesson, stateOf } from '../src/mastery/mastery.ts';
import { pick, SIZE } from '../src/mastery/pick.ts';
import type { Attempt, BlockKind, Progress } from '../src/mastery/types.ts';
import type { TrainingPosition } from '../src/content/types.ts';

const at = (day: number, hour = 12) => new Date(2027, 0, day, hour);
const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);

/** Abre un bloque y lo responde completo. `wrong` son los índices que se fallan. */
function answer(p: Progress, tipo: BlockKind, wrong: number[], options: { seen?: string[]; helped?: number[]; traps?: number } = {}) {
  let result = openBlock(p, tipo, ids(SIZE[tipo]), new Set(options.seen));
  for (const [i, id] of ids(SIZE[tipo]).entries()) {
    result = record(result, { id, correcta: !wrong.includes(i), ayuda: options.helped?.includes(i) ?? false, engano: i < (options.traps ?? 3) });
  }
  return result;
}
const exam = (wrong: number[], options = {}) => answer({ ...emptyProgress(), paso: 'examen' }, 'examen', wrong, options);
const approved = () => closeBlock(exam([]), at(1));
const review = (p: Progress, day: number, wrong: number[] = []) => closeBlock(answer(p, 'repaso', wrong), at(day));

describe('criterio de dominio', () => {
  it('aprueba con 7 de 8 y no con 6', () => {
    expect(passes(exam([0]).bloque!)).toBe(true);
    expect(passes(exam([0, 1]).bloque!)).toBe(false);
  });

  it('exige al menos dos posiciones con captura engañosa', () => {
    expect(passes(exam([], { traps: 2 }).bloque!)).toBe(true);
    expect(passes(exam([], { traps: 1 }).bloque!)).toBe(false);
  });

  it('no cuenta posiciones vistas ni respondidas con ayuda', () => {
    expect(passes(exam([0], { seen: ['p1'] }).bloque!)).toBe(false);
    expect(passes(exam([0], { helped: [1] }).bloque!)).toBe(false);
  });

  it('no aprueba un examen a medias', () => {
    const half = record(openBlock(emptyProgress(), 'examen', ids(8), new Set()), { id: 'p0', correcta: true, ayuda: false, engano: true });
    expect(passes(half.bloque!)).toBe(false);
    expect(closeBlock(half, at(1))).toBe(half);
  });

  it('solo cuenta el primer intento', () => {
    let p = openBlock(emptyProgress(), 'propia', ids(6), new Set());
    p = record(p, { id: 'p0', correcta: false, ayuda: false, engano: false });
    p = record(p, { id: 'p0', correcta: true, ayuda: false, engano: false });
    expect(p.bloque!.intentos.map((a: Attempt) => a.correcta)).toEqual([false]);
  });
});

describe('avance', () => {
  it('recorre los pasos en orden y se queda en el examen', () => {
    let p = startLesson(emptyProgress());
    const steps = [p.paso];
    for (let i = 0; i < 7; i++) steps.push((p = nextStep(p)).paso);
    expect(steps).toEqual(['intento', 'concepto', 'ejemplo', 'contraste', 'guiada', 'propia', 'examen', 'examen']);
  });

  it('la práctica floja no abre el examen y el examen fallado regresa a practicar', () => {
    const base: Progress = { ...emptyProgress(), paso: 'propia' };
    expect(closeBlock(answer(base, 'propia', [0, 1, 2]), at(1)).paso).toBe('propia');
    expect(closeBlock(answer(base, 'propia', [0, 1]), at(1)).paso).toBe('examen');
    expect(closeBlock(exam([0, 1]), at(1)).paso).toBe('propia');
  });

  it('pasa de nueva a en progreso y a aprobada', () => {
    expect(stateOf(emptyProgress())).toBe('nueva');
    expect(stateOf(startLesson(emptyProgress()))).toBe('en-progreso');
    expect(stateOf(approved())).toBe('aprobada');
  });
});

describe('repaso espaciado', () => {
  it('no toca el mismo día y sí en un día posterior', () => {
    const p = approved();
    const due = new Date(p.tarjeta!.due);
    expect(isReviewDue(p, at(1, 23))).toBe(false);
    expect(dayOf(due) > '2027-01-01').toBe(true);
    expect(isReviewDue(p, new Date(due.getFullYear(), due.getMonth(), due.getDate(), 0, 1))).toBe(true);
  });

  it('se consolida con dos repasos correctos en días distintos', () => {
    const once = review(approved(), 4);
    expect(stateOf(once)).toBe('aprobada');
    expect(stateOf(review(once, 4))).toBe('aprobada');
    expect(stateOf(review(once, 14))).toBe('consolidada');
  });

  it('alarga el intervalo al acertar', () => {
    const first = approved();
    const gap = (p: Progress, day: number) => new Date(p.tarjeta!.due).getTime() - at(day).getTime();
    expect(gap(review(first, 4), 4)).toBeGreaterThan(gap(first, 1));
  });

  it('un repaso fallado pide repaso y reinicia la consolidación', () => {
    const failed = review(review(approved(), 4), 14, [0, 1]);
    expect(stateOf(failed)).toBe('necesita-repaso');
    expect(isReviewDue(failed, at(14, 23))).toBe(false);
    const recovered = review(failed, 16);
    expect(stateOf(recovered)).toBe('aprobada');
    expect(stateOf(review(recovered, 20))).toBe('consolidada');
  });

  it('practicar después de aprobar no cambia el estado', () => {
    const p = closeBlock(answer(approved(), 'propia', [0, 1, 2, 3]), at(2));
    expect(stateOf(p)).toBe('aprobada');
  });

  it('usa el día local', () => {
    expect(dayOf(new Date(2027, 0, 1, 23, 59))).toBe('2027-01-01');
  });
});

describe('selección de posiciones', () => {
  const position = (id: string, tipo: 'captura' | 'nada', trap: boolean) => ({ id, tipo, trampas: trap ? ['a1a2'] : [] }) as unknown as TrainingPosition;
  const pool = [
    ...Array.from({ length: 6 }, (_, i) => position(`c${i}`, 'captura', false)),
    ...Array.from({ length: 4 }, (_, i) => position(`t${i}`, 'captura', true)),
    ...Array.from({ length: 6 }, (_, i) => position(`n${i}`, 'nada', true)),
  ];

  it('no repite posiciones entre exámenes y se niega cuando no quedan nuevas', () => {
    const first = pick('examen', pool, new Set(), Math.random)!;
    const second = pick('examen', pool, new Set(first), Math.random)!;
    expect(new Set([...first, ...second]).size).toBe(16);
    expect(pick('examen', pool, new Set([...first, ...second]), Math.random)).toBeUndefined();
  });

  it('la práctica reutiliza posiciones cuando se acaban las nuevas', () => {
    expect(pick('propia', pool, new Set(pool.map((p) => p.id)), Math.random)).toHaveLength(6);
  });
});
