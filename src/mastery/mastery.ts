import { createEmptyCard, fsrs, Rating } from 'ts-fsrs';
import type { Attempt, Block, BlockKind, Progress, SkillState, Step } from './types.ts';

export const STEPS: Step[] = ['intento', 'concepto', 'ejemplo', 'contraste', 'guiada', 'propia', 'examen'];
export const EXAM = { total: 8, aciertos: 7, enganos: 2 };
export const REVIEW = { total: 4, aciertos: 3 };
export const PRACTICE = { total: 6, suficientes: 4 };
const REVIEWS_TO_CONSOLIDATE = 2;

/** Sin repasos dentro del mismo día: un repaso solo cuenta si pasó al menos una noche. */
const scheduler = fsrs({ enable_fuzz: false, enable_short_term: false });

export const emptyProgress = (): Progress => ({ repasos: [] });

/** Día del calendario local, no UTC: un repaso de la noche no debe contar como de mañana. */
export const dayOf = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

const counts = (a: Attempt) => a.nueva && !a.ayuda;
export const hits = (block: Block) => block.intentos.filter((a) => a.correcta && counts(a)).length;
export const isComplete = (block: Block) => block.intentos.length === block.ids.length;

/** Posición que toca responder dentro del bloque abierto. */
export const currentId = (block: Block) => block.ids[block.intentos.length];

export function passes(block: Block): boolean {
  if (!isComplete(block)) return false;
  if (block.tipo === 'repaso') return hits(block) >= REVIEW.aciertos;
  if (block.tipo === 'propia') return hits(block) >= PRACTICE.suficientes;
  return block.ids.length === EXAM.total
    && block.intentos.filter((a) => a.engano && counts(a)).length >= EXAM.enganos
    && hits(block) >= EXAM.aciertos;
}

export const startLesson = (p: Progress): Progress => ({ ...p, paso: 'intento' });

export function nextStep(p: Progress): Progress {
  const next = STEPS[STEPS.indexOf(p.paso!) + 1];
  return next ? { ...p, paso: next } : p;
}

export function openBlock(p: Progress, tipo: BlockKind, ids: string[], seen: ReadonlySet<string>): Progress {
  return { ...p, bloque: { tipo, ids, repetidas: ids.filter((id) => seen.has(id)), intentos: [] } };
}

/** Guarda el primer intento de la posición actual. Un segundo intento sobre la misma no cambia nada. */
export function record(p: Progress, attempt: Omit<Attempt, 'nueva'>): Progress {
  const block = p.bloque;
  if (!block || currentId(block) !== attempt.id) return p;
  return { ...p, bloque: { ...block, intentos: [...block.intentos, { ...attempt, nueva: !block.repetidas.includes(attempt.id) }] } };
}

export function dismissDiagnosis(p: Progress, id: string): Progress {
  if (!p.bloque) return p;
  const intentos = p.bloque.intentos.map((a) => (a.id === id ? { ...a, descartado: true as const } : a));
  return { ...p, bloque: { ...p.bloque, intentos } };
}

/** Cierra un bloque terminado y aplica sus consecuencias. */
export function closeBlock(p: Progress, now: Date): Progress {
  const block = p.bloque;
  if (!block || !isComplete(block)) return p;
  const { bloque: _closed, ...rest } = p;
  const base: Progress = { ...rest, ultimo: block };
  const ok = passes(block);

  if (block.tipo === 'propia') return !p.aprobadaEl && ok ? { ...base, paso: 'examen' } : base;
  if (block.tipo === 'examen') {
    if (!ok) return { ...base, paso: 'propia' };
    return { ...base, aprobadaEl: dayOf(now), tarjeta: scheduler.next(createEmptyCard(now), now, Rating.Good).card, repasos: [] };
  }
  if (!p.tarjeta) return base;
  return {
    ...base,
    tarjeta: scheduler.next(p.tarjeta, now, ok ? Rating.Good : Rating.Again).card,
    repasos: [...p.repasos, { dia: dayOf(now), bien: ok }],
  };
}

export const isReviewDue = (p: Progress, now: Date) => p.tarjeta !== undefined && dayOf(new Date(p.tarjeta.due)) <= dayOf(now);

export function stateOf(p: Progress): SkillState {
  if (!p.aprobadaEl) return p.paso ? 'en-progreso' : 'nueva';
  if (p.repasos.at(-1)?.bien === false) return 'necesita-repaso';
  const lastFailure = p.repasos.findLastIndex((r) => !r.bien);
  const days = new Set(p.repasos.slice(lastFailure + 1).map((r) => r.dia).filter((dia) => dia !== p.aprobadaEl));
  return days.size >= REVIEWS_TO_CONSOLIDATE ? 'consolidada' : 'aprobada';
}
