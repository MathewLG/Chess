import type { BlockKind } from '../mastery/types.ts';
import { revuelve } from '../tareas/azar.ts';
import type { Azar } from '../tareas/types.ts';
import type { Leccion } from './types.ts';

const TRIES = 60;

/**
 * Elige las tareas de un bloque sin repetir ninguna ya vista. La práctica acepta repetidas si no queda otra.
 * En una lección finita, `vistas` va de la más antigua a la más reciente: se reutiliza la mitad más antigua.
 */
export function eligeTareas(leccion: Leccion, kind: BlockKind, vistas: readonly string[], azar: Azar): string[] | undefined {
  const mine = vistas.filter((id) => leccion.tareas[id.split('|')[0]!]);
  const known = new Set(leccion.finito ? mine.slice(Math.floor(mine.length / 2)) : mine);
  const chosen: string[] = [];
  for (const slot of leccion.bloques[kind]) {
    let id: string | undefined;
    let repeated: string | undefined;
    for (let i = 0; i < TRIES && !id; i++) {
      const candidate = slot(azar);
      if (candidate === undefined || chosen.includes(candidate)) continue;
      if (known.has(candidate)) repeated = candidate;
      else id = candidate;
    }
    id ??= kind === 'propia' || leccion.finito ? repeated : undefined;
    if (!id) return undefined;
    chosen.push(id);
  }
  return kind === 'propia' ? chosen : revuelve(azar, chosen);
}
