/** Lo que se sabe de cada posición de la apertura: su nombre y qué jugaron los maestros. */
import type { Chess } from 'chessops/chess';
import { makeFen } from 'chessops/fen';

/** Jugada, y partidas ganadas por las blancas, empatadas y ganadas por las negras. */
export type Seguida = [uci: string, blancas: number, tablas: number, negras: number];
/** Sin nombre propio, el primer valor es 0. Si no, uno más que su lugar en `nombres`. */
export type Nodo = [nombre: number, ...jugadas: Seguida[]];
export interface Arbol { partidas: number; nombres: string[]; nodos: Record<string, Nodo> }

/** Mismas piezas, turno y derechos: a una posición se llega por varios caminos. */
export const clave = (pos: Chess): string => makeFen(pos.toSetup()).split(' ').slice(0, 4).join(' ').replace(/ -$/, '').replace(/ -$/, '');

let job: Promise<Arbol> | undefined;
export function cargaArbol(): Promise<Arbol> {
  job ??= fetch('/estudios/aperturas.json').then(async (r) => {
    if (!r.ok || !r.headers.get('content-type')?.includes('json')) throw new Error('Falta el explorador');
    return r.json() as Promise<Arbol>;
  });
  job.catch(() => { job = undefined; });
  return job;
}
