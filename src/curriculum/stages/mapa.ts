import type { MapSkill, ThinkingStep } from '../types.ts';

type Term = [id: string, termino: string, patron: string];

const s = (
  etapa: number, id: string, titulo: string, objetivo: string,
  prerequisitos: string[], terminos: Term[] = [], piensa?: ThinkingStep[],
): MapSkill => ({
  nivel: 'mapa', etapa, id, titulo, objetivo, prerequisitos,
  ensena: terminos.map(([tid, termino, patron]) => ({ id: tid, termino, patron })),
  ...(piensa ? { piensa } : {}),
});

/** Etapas sin contenido todavía. */
export const mapa: MapSkill[] = [






];
