import type { Notation } from '../rules/names.ts';
import type { Tarea } from '../tareas/types.ts';
import { bandos } from './bandos.ts';
import { captura } from './captura.ts';
import { coronacion } from './coronacion.ts';
import { alPaso, enroque } from './especiales.ts';
import { ahogado, jaqueMate, otrasTablas } from './finales.ts';
import { jaque } from './jaque.ts';
import { notacion } from './notacion.ts';
import { peon } from './peon.ts';
import { alfil, caballo, dama, rey, torre } from './piezas.ts';
import { posicionInicial } from './posicion-inicial.ts';
import { primeraPartida } from './primera-partida.ts';
import { tablero } from './tablero.ts';
import type { Leccion } from './types.ts';

const all: Leccion[] = [tablero, bandos, rey, torre, alfil, dama, caballo, captura, peon, posicionInicial, coronacion, jaque, jaqueMate, ahogado, enroque, alPaso, otrasTablas, notacion, primeraPartida];
export const lecciones = new Map(all.map((l) => [l.id, l]));

export function construye(leccion: Leccion, id: string, notacion: Notation): Tarea {
  const [kind, ...parts] = id.split('|');
  const make = leccion.tareas[kind!];
  if (!make) throw new Error(`No existe la tarea ${id}`);
  return make(parts, id, notacion);
}
