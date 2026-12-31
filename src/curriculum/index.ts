import { mates } from './stages/03-mates.ts';
import { reglas } from './stages/01-reglas.ts';
import { seguridad } from './stages/02-seguridad.ts';
import { tactica } from './stages/04-tactica.ts';
import { calculo } from './stages/05-calculo.ts';
import { finales } from './stages/06-finales.ts';
import { apertura } from './stages/07-apertura.ts';
import { estrategia } from './stages/08-estrategia.ts';
import { planes } from './stages/09-planes.ts';
import { analisis } from './stages/10-analisis.ts';
import { avanzado } from './stages/11-avanzado.ts';
import { aperturaAmpliada, finalesAmpliados, planesAmpliados, tacticaAmpliada } from './stages/ampliacion.ts';
import { publicadas } from './pendientes.ts';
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

export const curriculum: Skill[] = publicadas<Skill>([...reglas, ...seguridad, ...mates, ...tactica, ...tacticaAmpliada, ...calculo, ...finales, ...finalesAmpliados, ...apertura, ...aperturaAmpliada, ...estrategia, ...planes, ...planesAmpliados, ...analisis, ...avanzado]);
