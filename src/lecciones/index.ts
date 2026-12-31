import { publicadas } from '../curriculum/pendientes.ts';
import type { Notation } from '../rules/names.ts';
import type { Tarea } from '../tareas/types.ts';
import { bandos } from './bandos.ts';
import { captura } from './captura.ts';
import { coronacion } from './coronacion.ts';
import { alPaso, enroque } from './especiales.ts';
import { contar, intercambios } from './cuentas.ts';
import { ahogado, jaqueMate, otrasTablas } from './finales.ts';
import { escalera, mateDama, mateTorre } from './finales-basicos.ts';
import { jaque } from './jaque.ts';
import { notacion } from './notacion.ts';
import { defenderMate, mateApoyado, mateEnDos, mateEnUno, matePasillo, matesTempranos } from './mates.ts';
import { amenaza, evaluarBasico, rutina, salvarPieza } from './metodo.ts';
import { peon } from './peon.ts';
import { alfil, caballo, dama, rey, torre } from './piezas.ts';
import { posicionInicial } from './posicion-inicial.ts';
import { primeraPartida } from './primera-partida.ts';
import { casillaSegura, defendida, valorDePiezas } from './seguridad.ts';
import { tablero } from './tablero.ts';
import { etapaTactica } from './avanzado/tactica.ts';
import { etapaCalculo } from './avanzado/calculo.ts';
import { etapaFinales } from './avanzado/finales.ts';
import { etapaPosicional } from './avanzado/posicional.ts';
import { etapaPreparacion } from './avanzado/preparacion.ts';
import { masFinales, masPosicional, masTactica } from './avanzado/ampliacion.ts';
import type { Leccion } from './types.ts';

const all: Leccion[] = publicadas<Leccion>([tablero, bandos, rey, torre, alfil, dama, caballo, captura, peon, posicionInicial, coronacion, jaque, jaqueMate, ahogado, enroque, alPaso, otrasTablas, notacion, primeraPartida, valorDePiezas, defendida, casillaSegura, salvarPieza, intercambios, contar, amenaza, evaluarBasico, rutina, mateEnUno, mateApoyado, matePasillo, escalera, mateDama, mateTorre, mateEnDos, defenderMate, matesTempranos, ...etapaTactica, ...masTactica, ...etapaCalculo, ...etapaFinales, ...masFinales, ...masPosicional, ...etapaPosicional, ...etapaPreparacion]);
export const lecciones = new Map(all.map((l) => [l.id, l]));

export function construye(leccion: Leccion, id: string, notacion: Notation): Tarea {
  const [kind, ...parts] = id.split('|');
  const make = leccion.tareas[kind!];
  if (!make) throw new Error(`No existe la tarea ${id}`);
  return make(parts, id, notacion);
}
