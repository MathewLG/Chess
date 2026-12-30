import type { Chess } from 'chessops/chess';
import { SMALL_LOSS, winLoss } from '../analysis/score.ts';
import { load, play } from '../rules/position.ts';
import { elige } from '../tareas/azar.ts';
import type { Ranura } from '../tareas/types.ts';
import type { Lote, Real } from './types.ts';

const FILES: Record<Lote, () => Promise<{ default: unknown }>> = {
  salvar: () => import('./reales/salvar.json', { with: { type: 'json' } }),
  amenaza: () => import('./reales/amenaza.json', { with: { type: 'json' } }),
  responde: () => import('./reales/responde.json', { with: { type: 'json' } }),
  evaluar: () => import('./reales/evaluar.json', { with: { type: 'json' } }),
  rutina: () => import('./reales/rutina.json', { with: { type: 'json' } }),
  mate1: () => import('./reales/mate1.json', { with: { type: 'json' } }),
  apoyo: () => import('./reales/apoyo.json', { with: { type: 'json' } }),
  pasillo: () => import('./reales/pasillo.json', { with: { type: 'json' } }),
  mate2: () => import('./reales/mate2.json', { with: { type: 'json' } }),
  defender: () => import('./reales/defender.json', { with: { type: 'json' } }),
  temprano: () => import('./reales/temprano.json', { with: { type: 'json' } }),
};
const loaded = new Map<Lote, Map<string, Real>>();

/** Trae los archivos de una lección. Si uno falla, se puede volver a pedir. */
export const carga = (...lotes: Lote[]) => () => Promise.all(lotes.filter((l) => !loaded.has(l)).map(async (l) => {
  const list = (await FILES[l]()).default as Real[];
  loaded.set(l, new Map(list.map((r) => [r.id, r])));
}));

export function real(lote: Lote, id: string): Real {
  const found = loaded.get(lote)?.get(id);
  if (!found) throw new Error(`No existe la posición ${id} de ${lote}`);
  return found;
}
export const posicionDe = (r: Real): Chess => (r.previa ? play(load(r.fen), r.previa) : load(r.fen));

/** Jugadas casi iguales a la mejor: pierden menos de 5 puntos de probabilidad de ganar. */
export const buenas = (j: NonNullable<Real['j']>): string[] => {
  const best = Math.max(...Object.values(j).map(([v]) => v));
  return Object.keys(j).filter((u) => winLoss(best, j[u]![0]) < SMALL_LOSS);
};

/** Ranura que toma una posición real de los grupos pedidos. `parte` evita que dos ejercicios compartan posición. */
export const deReales = (lote: Lote, kind: string, tipos: string[], parte: [resto: number, de: number] = [0, 1], sufijo: (r: Real) => string = () => '', filtra: (r: Real) => boolean = () => true): Ranura => (azar) => {
  const list = tipos.flatMap((t) => [...loaded.get(lote)!.values()].filter((r) => r.t === t).filter((_, i) => i % parte[1] === parte[0])).filter(filtra);
  if (list.length === 0) return undefined;
  const r = elige(azar, list);
  return `${kind}${kind.includes('|') ? '' : '|'}${r.id}${sufijo(r)}`;
};
