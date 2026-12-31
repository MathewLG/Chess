import { ancestors } from '../curriculum/graph.ts';
import { curriculum } from '../curriculum/index.ts';
import type { Block, BlockKind } from '../mastery/types.ts';
import { loadLoose, play, reyLimita } from '../rules/position.ts';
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

const byId = new Map(curriculum.map((s) => [s.id, s]));
/** La lección va antes de la del jaque: en ella, el rey no puede quitarle jugadas a nadie. */
export const antesDelJaque = (id: string): boolean => id !== 'jaque' && !ancestors(id, byId).has('jaque');

/** Una versión anterior dejó guardados ejercicios que dependían del jaque antes de enseñarlo. */
const injusta = (leccion: Leccion, id: string): boolean => {
  const { vista } = leccion.tareas[id.split('|')[0]!]!(id.split('|').slice(1), id, 'casillas');
  if (vista.ocultaJaque) return false;
  let pos = loadLoose(vista.fen);
  return reyLimita(pos) || (vista.previa ?? []).some((uci) => reyLimita(pos = play(pos, uci)));
};

/** Cambia por otros del mismo tipo los ejercicios injustos que falta contestar. `undefined` si no hay ninguno. */
export function sinInjustas(leccion: Leccion, block: Block, azar: Azar): string[] | undefined {
  if (!antesDelJaque(leccion.id)) return undefined;
  const ids = [...block.ids];
  let changed = false;
  for (let i = block.intentos.length; i < ids.length; i++) {
    if (!injusta(leccion, ids[i]!)) continue;
    const type = ids[i]!.split('|')[0];
    for (let n = 0; n < TRIES; n++) {
      const other = leccion.bloques[block.tipo][n % leccion.bloques[block.tipo].length]!(azar);
      if (!other || other.split('|')[0] !== type || ids.includes(other)) continue;
      ids[i] = other;
      changed = true;
      break;
    }
  }
  return changed ? ids : undefined;
}
