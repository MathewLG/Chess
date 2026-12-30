/** Diagnóstico inicial: pocas posiciones para saber dónde empezar. */
import { ancestors } from '../curriculum/graph.ts';
import type { Skill } from '../curriculum/types.ts';
import type { AppState } from '../storage/state.ts';
import { approve, emptyProgress } from './mastery.ts';

export interface Tramo {
  id: string;
  /** Lo que se comprueba, dicho para alguien que quizá no conoce los términos. */
  nombre: string;
  /** Una posición de examen de cada una, con el lugar que ocupa dentro del examen. Hay que acertar todas. */
  pregunta: [skill: string, lugar: number][];
  /** Habilidades que se dan por sabidas, junto con sus prerrequisitos. */
  acredita: string[];
  /** Tramos que tienen que estar aprobados para preguntar este. */
  requiere: string[];
}

export const TRAMOS: Tramo[] = [
  { id: 'piezas', nombre: 'Movimiento de las piezas', pregunta: [['caballo', 0], ['alfil', 0], ['peon', 0]], acredita: ['rey', 'torre', 'alfil', 'dama', 'caballo', 'captura', 'peon'], requiere: [] },
  { id: 'casillas', nombre: 'Nombres de las casillas', pregunta: [['tablero', 0], ['tablero', 3]], acredita: ['tablero'], requiere: ['piezas'] },
  { id: 'mate', nombre: 'Jaque, mate y rey ahogado', pregunta: [['jaque', 0], ['jaque-mate', 0], ['ahogado', 0]], acredita: ['posicion-inicial', 'coronacion', 'jaque', 'jaque-mate', 'ahogado'], requiere: ['piezas'] },
  { id: 'especiales', nombre: 'Reglas especiales y tablas', pregunta: [['enroque', 0], ['al-paso', 0], ['otras-tablas', 0]], acredita: ['enroque', 'al-paso', 'otras-tablas'], requiere: ['mate'] },
  { id: 'notacion', nombre: 'Leer jugadas escritas', pregunta: [['notacion', 0], ['notacion', 1]], acredita: ['notacion'], requiere: ['casillas', 'especiales'] },
  { id: 'seguridad', nombre: 'Piezas atacadas y defendidas', pregunta: [['valor', 0], ['defendida', 0], ['casilla-segura', 0]], acredita: ['primera-partida', 'valor', 'defendida', 'casilla-segura'], requiere: ['notacion'] },
  { id: 'cuentas', nombre: 'Intercambios y amenazas', pregunta: [['intercambios', 4], ['contar', 4], ['amenaza', 0]], acredita: ['capturar-gratis', 'salvar-pieza', 'intercambios', 'contar', 'amenaza'], requiere: ['seguridad'] },
  { id: 'mates', nombre: 'Jaque mate en una y en dos jugadas', pregunta: [['mate-en-uno', 0], ['mate-pasillo', 0], ['defender-mate', 0], ['mate-en-dos', 0]], acredita: ['rutina', 'mates-tempranos', 'mate-en-dos', 'mate-torre'], requiere: ['cuentas'] },
  { id: 'tactica', nombre: 'Combinaciones para ganar material', pregunta: [['horquilla', 0], ['clavada', 1], ['defensor', 1], ['combinacion', 0]], acredita: ['combinacion'], requiere: ['mates'] },
  { id: 'calculo', nombre: 'Calcular varias jugadas sin mover', pregunta: [['arbol', 0], ['mejor-respuesta', 0], ['comparar', 0]], acredita: ['comparar', 'jugada-intermedia'], requiere: ['tactica'] },
  { id: 'finales', nombre: 'Finales de peones y de torre', pregunta: [['final-rey-peon', 0], ['regla-cuadrado', 0], ['finales-torre', 3]], acredita: ['convertir'], requiere: ['calculo'] },
];

/** Resultado de los tramos preguntados. */
export type Resultados = Record<string, boolean>;

/** El siguiente tramo que vale la pena preguntar. */
export const siguienteTramo = (done: Resultados): Tramo | undefined =>
  TRAMOS.find((t) => done[t.id] === undefined && t.requiere.every((r) => done[r]));

/** Habilidades que se dan por sabidas. Un prerrequisito solo se acredita si su propio tramo no se falló. */
export function acreditadas(done: Resultados, skills: Map<string, Skill>): string[] {
  const failed = new Set(TRAMOS.filter((t) => done[t.id] === false).flatMap((t) => t.acredita));
  const ids = new Set(TRAMOS.filter((t) => done[t.id]).flatMap((t) => t.acredita.flatMap((s) => [...ancestors(s, skills), s])));
  // Los nombres de las casillas se comprueban aparte: se puede saber mover sin conocerlos.
  if (!done.casillas) failed.add('tablero');
  return [...skills.keys()].filter((id) => ids.has(id) && !failed.has(id));
}

/** Aprueba lo acreditado y agenda su primer repaso, que confirma o corrige el diagnóstico. */
export function aplica(state: AppState, ids: readonly string[], now: Date): AppState {
  const habilidades = { ...state.habilidades };
  for (const id of ids) if (!habilidades[id]?.aprobadaEl) habilidades[id] = approve(habilidades[id] ?? emptyProgress(), now);
  return { ...state, habilidades };
}
