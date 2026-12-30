import type { Vista } from '../tareas/types.ts';
import type { Haz, Idea } from './types.ts';

export const idea = (rotulo: string, titulo: string, texto: string[], tablero: Vista): Idea => ({ tipo: 'idea', rotulo, titulo, texto, tablero });
export const haz = (tarea: string, rotulo = 'Práctica guiada'): Haz => ({ tipo: 'haz', rotulo, tarea });
export const reglas = (propia: [number, number], examen: [number, number], repaso: [number, number]) => ({
  propia: { total: propia[0], aciertos: propia[1] },
  examen: { total: examen[0], aciertos: examen[1] },
  repaso: { total: repaso[0], aciertos: repaso[1] },
});
