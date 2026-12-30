import { createEmptyCard, fsrs, Rating } from 'ts-fsrs';
import type { Attempt, Block, BlockKind, Progress, SkillRules, SkillState } from './types.ts';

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

export function passes(block: Block, rules: SkillRules): boolean {
  if (!isComplete(block)) return false;
  const rule = rules[block.tipo];
  const valid = block.intentos.filter(counts);
  return block.ids.length === rule.total
    && hits(block) >= rule.aciertos
    && valid.filter((a) => a.engano).length >= (rule.enganos ?? 0)
    && valid.filter((a) => a.prevista).length >= (rule.previstas ?? 0);
}

export const startLesson = (p: Progress): Progress => ({ ...p, paso: 0 });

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

/** Marca la habilidad como aprobada y agenda su primer repaso. */
export const approve = (p: Progress, now: Date): Progress =>
  ({ ...p, paso: 'examen', aprobadaEl: dayOf(now), tarjeta: scheduler.next(createEmptyCard(now), now, Rating.Good).card, repasos: [] });

/** Cierra un bloque terminado y aplica sus consecuencias. */
export function closeBlock(p: Progress, now: Date, rules: SkillRules): Progress {
  const block = p.bloque;
  if (!block || !isComplete(block)) return p;
  const { bloque: _closed, ...rest } = p;
  const base: Progress = { ...rest, ultimo: block };
  const ok = passes(block, rules);

  if (block.tipo === 'propia') return !p.aprobadaEl && ok ? { ...base, paso: 'examen' } : base;
  if (block.tipo === 'examen') {
    if (!ok) return { ...base, paso: 'propia' };
    return approve(base, now);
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
  if (!p.aprobadaEl) return p.paso !== undefined ? 'en-progreso' : 'nueva';
  if (p.repasos.at(-1)?.bien === false) return 'necesita-repaso';
  const lastFailure = p.repasos.findLastIndex((r) => !r.bien);
  const days = new Set(p.repasos.slice(lastFailure + 1).map((r) => r.dia).filter((dia) => dia !== p.aprobadaEl));
  return days.size >= REVIEWS_TO_CONSOLIDATE ? 'consolidada' : 'aprobada';
}
