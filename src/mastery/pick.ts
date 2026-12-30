import type { Pool, TrainingPosition } from '../content/types.ts';
import { EXAM, PRACTICE, REVIEW } from './mastery.ts';
import type { BlockKind } from './types.ts';

/** Grupo de posiciones que usa cada bloque. No se comparten. */
export const POOL: Record<BlockKind, Pool> = { propia: 'practica', examen: 'examen', repaso: 'repaso' };

type Slot = 'captura' | 'captura-con-engano' | 'nada';
const MIX: Record<BlockKind, Slot[]> = {
  propia: ['captura', 'captura', 'captura-con-engano', 'nada', 'captura', 'nada'],
  examen: ['captura', 'captura', 'captura', 'captura-con-engano', 'captura-con-engano', 'nada', 'nada', 'nada'],
  repaso: ['captura', 'captura-con-engano', 'nada', 'nada'],
};
export const SIZE: Record<BlockKind, number> = { propia: PRACTICE.total, examen: EXAM.total, repaso: REVIEW.total };

const slotOf = (p: TrainingPosition): Slot => (p.tipo === 'nada' ? 'nada' : p.trampas.length > 0 ? 'captura-con-engano' : 'captura');

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
}

/**
 * Elige posiciones sin repetir. La práctica reutiliza las ya vistas si se acaban;
 * el examen y el repaso no, y devuelven `undefined`.
 */
export function pick(kind: BlockKind, pool: readonly TrainingPosition[], seen: ReadonlySet<string>, random: () => number): string[] | undefined {
  const fresh = shuffle(pool.filter((p) => !seen.has(p.id)), random);
  const used = kind === 'propia' ? shuffle(pool.filter((p) => seen.has(p.id)), random) : [];
  const available = [...fresh, ...used];
  const chosen: string[] = [];
  for (const slot of MIX[kind]) {
    const index = available.findIndex((p) => slotOf(p) === slot);
    if (index < 0) return undefined;
    chosen.push(available.splice(index, 1)[0]!.id);
  }
  return kind === 'propia' ? chosen : shuffle(chosen, random);
}
