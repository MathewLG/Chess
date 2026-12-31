import { emptyProgress } from '../mastery/mastery.ts';
import { esAnalisis, type Analisis } from '../analysis/calidad.ts';
import type { Momento } from '../analysis/revision.ts';
import { isLegal, load, play } from '../rules/position.ts';
import { esPartidaLibre, sonOpciones, type Opciones, type PartidaLibre } from '../partida/libre.ts';
import { esEstadoProblemas, type EstadoProblemas } from '../problemas/motor.ts';
import { sonEstudios, type EstadoEstudios } from '../estudios/motor.ts';
import type { Progress } from '../mastery/types.ts';

export type Theme = 'sistema' | 'claro' | 'oscuro';

/** `curso`: se usa solo lo que ya se enseñó. `es` y `en` muestran notación aunque falte la lección. */
export type NotationSetting = 'curso' | 'es' | 'en';

/** Minutos al día que se pueden proponer. */
export const METAS = [15, 30, 60, 90, 120] as const;
export const META_BASE = 15;

export interface Session {
  dia: string;
  /** Minutos estimados de lo que ya se hizo ese día. */
  minutos: number;
  hechas: string[];
}

export interface OpenGame {
  nivel: number;
  bando: 'white' | 'black';
  jugadas: string[];
  /** Respuestas del rival que se anticiparon en las pausas: lugar de la jugada y lo que se esperaba. */
  previstas?: Record<string, string>;
}
export interface SavedGame extends OpenGame {
  dia: string;
  resultado: 'ganada' | 'perdida' | 'tablas';
  /** Momentos importantes que encontró la revisión. Sin valor: falta revisarla. */
  momentos?: Momento[];
  /** Valor de cada posición y calificación de cada jugada. */
  analisis?: Analisis;
}

export interface AppState {
  version: 2;
  habilidades: Record<string, Progress>;
  /** Posiciones ya mostradas. No vuelven a contar para aprobar. */
  vistas: string[];
  ajustes: { notacion: NotationSetting; tema: Theme; /** Minutos por día. Sin valor, 15. */ meta?: number };
  /** Partidas completas terminadas, de la más antigua a la más reciente. */
  partidas?: SavedGame[];
  partidaAbierta?: OpenGame;
  /** Partida sin lecciones: contra la computadora o entre dos personas. */
  libre?: PartidaLibre;
  /** Lo último que se eligió para jugar libremente. */
  opcionesLibre?: Opciones;
  /** Mini-partida o partida de una lección a medias, para no perderla al cerrar la app. */
  enCurso?: { clave: string; jugadas: string[] };
  sesion?: Session;
  /** Problemas sueltos: nivel, los ya vistos y los que hay que repetir. */
  problemas?: EstadoProblemas;
  estudios?: EstadoEstudios;
  /** Día en que se terminó un capítulo por última vez. */
  ultimoEstudio?: string;
  /** Día de la última copia exportada o importada. */
  ultimaCopia?: string;
}

const COPIA_CADA = 14;
/** Safari puede borrar lo guardado: cada dos semanas conviene tener una copia fuera del navegador. */
export const faltaCopia = (state: AppState, today: string): boolean => {
  if (Object.values(state.habilidades).filter((p) => p.aprobadaEl).length < 3) return false;
  return state.ultimaCopia === undefined || (Date.parse(today) - Date.parse(state.ultimaCopia)) / 86_400_000 >= COPIA_CADA;
};

export const FORMAT = 'maestro-progreso';

export const initialState = (): AppState => ({
  version: 2,
  habilidades: {},
  vistas: [],
  ajustes: { notacion: 'curso', tema: 'sistema' },
});

export const progressOf = (state: AppState, skill: string): Progress => state.habilidades[skill] ?? emptyProgress();

export const exportState = (state: AppState, now: Date): string =>
  JSON.stringify({ formato: FORMAT, exportado: now.toISOString(), estado: state }, null, 2);

/** Nombres de los pasos en la versión 1. Los primeros cinco eran las pantallas de la única lección. */
const OLD_STEPS = ['intento', 'concepto', 'ejemplo', 'contraste', 'guiada'];
const BLOCKS = ['propia', 'examen', 'repaso'];

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const isDate = (v: unknown) => (typeof v === 'string' || v instanceof Date) && !Number.isNaN(new Date(v).getTime());
const isDay = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isAttempt = (v: unknown) =>
  isObject(v) && typeof v.id === 'string' && [v.correcta, v.nueva, v.ayuda, v.engano].every((x) => typeof x === 'boolean');
const isBlock = (v: unknown) =>
  isObject(v) && BLOCKS.includes(v.tipo as string) && isStrings(v.ids) && isStrings(v.repetidas)
  && Array.isArray(v.intentos) && v.intentos.length <= v.ids.length && v.intentos.every(isAttempt);
const isCard = (v: unknown) =>
  isObject(v) && isDate(v.due) && ['stability', 'difficulty', 'reps', 'lapses', 'state'].every((k) => Number.isFinite(v[k]))
  && (v.last_review === undefined || isDate(v.last_review));
const isProgress = (v: unknown) =>
  isObject(v)
  && (v.paso === undefined || (Number.isInteger(v.paso) && (v.paso as number) >= 0) || v.paso === 'propia' || v.paso === 'examen')
  && (v.bloque === undefined || isBlock(v.bloque))
  && (v.ultimo === undefined || isBlock(v.ultimo))
  && (v.aprobadaEl === undefined || (isDay(v.aprobadaEl) && isCard(v.tarjeta)))
  && (v.tarjeta === undefined || isCard(v.tarjeta))
  && Array.isArray(v.repasos) && v.repasos.every((r) => isObject(r) && isDay(r.dia) && typeof r.bien === 'boolean');

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
/** Todas las jugadas se pueden hacer, en orden, desde el inicio. */
const isPlayable = (moves: string[]) => {
  let pos = load(START);
  return moves.every((uci) => isLegal(pos, uci) && (pos = play(pos, uci)));
};
const isGame = (v: unknown): v is Record<string, unknown> =>
  isObject(v) && Number.isInteger(v.nivel) && (v.bando === 'white' || v.bando === 'black') && isStrings(v.jugadas) && isPlayable(v.jugadas)
  && (v.previstas === undefined || (isObject(v.previstas) && isStrings(Object.values(v.previstas))));
const isMoment = (v: unknown) =>
  isObject(v) && Number.isInteger(v.indice) && [v.fen, v.jugada, v.clase, v.practicar].every((x) => typeof x === 'string')
  && (v.respuesta === undefined || typeof v.respuesta === 'string')
  && isObject(v.j) && Object.values(v.j).every((x) => Array.isArray(x) && Number.isFinite(x[0]) && (x[1] === null || typeof x[1] === 'string'));

/** Comprueba la forma completa: un archivo dañado no debe dejar la app inservible. */
export function isState(v: unknown): v is AppState {
  return isObject(v) && v.version === 2
    && isObject(v.habilidades) && Object.values(v.habilidades).every(isProgress)
    && isStrings(v.vistas)
    && isObject(v.ajustes) && ['curso', 'es', 'en'].includes(v.ajustes.notacion as string) && ['sistema', 'claro', 'oscuro'].includes(v.ajustes.tema as string)
    && (v.ajustes.meta === undefined || (METAS as readonly unknown[]).includes(v.ajustes.meta))
    && (v.partidas === undefined || (Array.isArray(v.partidas) && v.partidas.every((g) => isGame(g) && isDay(g.dia) && ['ganada', 'perdida', 'tablas'].includes(g.resultado as string)
      && (g.momentos === undefined || (Array.isArray(g.momentos) && g.momentos.every(isMoment)))
      && (g.analisis === undefined || esAnalisis(g.analisis, (g.jugadas as string[]).length)))))
    && (v.partidaAbierta === undefined || isGame(v.partidaAbierta))
    && (v.libre === undefined || (esPartidaLibre(v.libre) && isObject(v.libre) && isStrings(v.libre.jugadas) && isPlayable(v.libre.jugadas)
      && (v.libre.analisis === undefined || esAnalisis(v.libre.analisis, v.libre.jugadas.length))))
    && (v.opcionesLibre === undefined || sonOpciones(v.opcionesLibre))
    && (v.enCurso === undefined || (isObject(v.enCurso) && typeof v.enCurso.clave === 'string' && isStrings(v.enCurso.jugadas)))
    && (v.problemas === undefined || esEstadoProblemas(v.problemas))
    && (v.estudios === undefined || sonEstudios(v.estudios)) && (v.ultimoEstudio === undefined || isDay(v.ultimoEstudio))
    && (v.ultimaCopia === undefined || isDay(v.ultimaCopia))
    && (v.sesion === undefined || (isObject(v.sesion) && isDay(v.sesion.dia) && Number.isFinite(v.sesion.minutos) && isStrings(v.sesion.hechas)));
}

/** Convierte un estado de versiones anteriores. Lo que no reconoce lo devuelve igual, para que `isState` lo rechace. */
export function upgrade(v: unknown): unknown {
  if (!isObject(v) || v.version !== 1 || !isObject(v.habilidades) || !isObject(v.ajustes)) return v;
  const skills = Object.entries(v.habilidades).map(([id, p]) => {
    if (!isObject(p) || typeof p.paso !== 'string') return [id, p];
    const screen = OLD_STEPS.indexOf(p.paso);
    return [id, screen < 0 ? p : { ...p, paso: screen }];
  });
  const notacion = v.ajustes.notacion === 'palabras' ? 'curso' : v.ajustes.notacion;
  const { diasAdelantados: _clock, ...rest } = v;
  return { ...rest, version: 2, habilidades: Object.fromEntries(skills), ajustes: { ...v.ajustes, notacion } };
}

/** Lee un archivo exportado. Lanza un error con un mensaje que se puede mostrar. */
export function importState(text: string): AppState {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es JSON o está incompleto.');
  }
  if (!isObject(data) || data.formato !== FORMAT) throw new Error('El archivo no es una copia de Maestro.');
  if (isObject(data.estado) && typeof data.estado.version === 'number' && data.estado.version > 2) {
    throw new Error('La copia viene de una versión más nueva de Maestro.');
  }
  const estado = upgrade(data.estado);
  if (!isState(estado)) throw new Error('La copia está dañada: le faltan datos o tienen un formato inesperado.');
  return estado;
}
