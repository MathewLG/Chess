import type { BlockKind } from '../mastery/types.ts';
import { revuelve } from '../tareas/azar.ts';
import type { Azar } from '../tareas/types.ts';
import type { Leccion } from './types.ts';

const TRIES = 200;

/**
 * Elige las tareas de un bloque sin repetir ninguna ya vista. La práctica acepta repetidas si no queda otra.
 * En una lección finita, cuando no salen nuevas, se reutiliza la mitad vista hace más tiempo
 * (`vistas` va de la más antigua a la más reciente).
 */
export function eligeTareas(leccion: Leccion, kind: BlockKind, vistas: readonly string[], azar: Azar): string[] | undefined {
  const mine = vistas.filter((id) => leccion.tareas[id.split('|')[0]!]);
  const known = new Set(mine);
  const recent = new Set(mine.slice(Math.floor(mine.length / 2)));
  const chosen: string[] = [];
  for (const slot of leccion.bloques[kind]) {
    let id: string | undefined;
    let repeated: string | undefined;
    for (let i = 0; i < TRIES && !id; i++) {
      const candidate = slot(azar);
      if (candidate === undefined || chosen.includes(candidate)) continue;
      if (!known.has(candidate)) id = candidate;
      else if (!leccion.finito || !recent.has(candidate) || (kind === 'propia' && !repeated)) repeated = candidate;
    }
    id ??= kind === 'propia' || leccion.finito ? repeated : undefined;
    if (!id) return undefined;
    chosen.push(id);
  }
  return kind === 'propia' ? chosen : revuelve(azar, chosen);
}
