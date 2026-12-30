import type { Notation } from '../rules/names.ts';
import type { Tarea } from '../tareas/types.ts';
import { tablero } from './tablero.ts';
import type { Leccion } from './types.ts';

const all: Leccion[] = [tablero];
export const lecciones = new Map(all.map((l) => [l.id, l]));

export function construye(leccion: Leccion, id: string, notacion: Notation): Tarea {
  const [kind, ...parts] = id.split('|');
  const make = leccion.tareas[kind!];
  if (!make) throw new Error(`No existe la tarea ${id}`);
  return make(parts, id, notacion);
}
