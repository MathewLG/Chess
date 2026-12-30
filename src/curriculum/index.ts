import { mapa } from './stages/mapa.ts';
import { mates } from './stages/03-mates.ts';
import { reglas } from './stages/01-reglas.ts';
import { seguridad } from './stages/02-seguridad.ts';
import type { Skill } from './types.ts';

export const etapas: Record<number, string> = {
  1: 'Reglas y movimiento',
  2: 'Seguridad de piezas',
  3: 'Mates básicos',
  4: 'Táctica',
  5: 'Cálculo',
  6: 'Finales',
  7: 'Principios de apertura',
  8: 'Estrategia',
  9: 'Planes y estructuras de peones',
  10: 'Análisis de partidas',
  11: 'Preparación avanzada',
};

export const curriculum: Skill[] = [...reglas, ...seguridad, ...mates, ...mapa];
