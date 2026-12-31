import adivina from './adivina.json' with { type: 'json' };
import type { EstudioListo, Ficha } from './formato.ts';
import indice from './indice.json' with { type: 'json' };

/** Estudios escritos para el curso, en el orden en que conviene hacerlos. */
export const ESTUDIOS = indice as Ficha[];
/** Partidas completas para adivinar la jugada. */
export const PARTIDAS = adivina as Ficha[];
const POR_ID = new Map([...ESTUDIOS, ...PARTIDAS].map((f) => [f.id, f]));
export const fichaDe = (id: string) => POR_ID.get(id);

export async function cargaEstudio(id: string): Promise<EstudioListo> {
  const r = await fetch(`/estudios/${id}.json`);
  if (!r.ok || !r.headers.get('content-type')?.includes('json')) throw new Error(`Falta ${id}`);
  return r.json() as Promise<EstudioListo>;
}
