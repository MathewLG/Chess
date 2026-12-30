import { emptyProgress } from '../mastery/mastery.ts';
import type { Progress } from '../mastery/types.ts';
import type { Notation } from '../rules/names.ts';

export type Theme = 'sistema' | 'claro' | 'oscuro';

export interface AppState {
  version: 1;
  habilidades: Record<string, Progress>;
  /** Posiciones ya mostradas. No vuelven a contar para aprobar. */
  vistas: string[];
  ajustes: { notacion: Notation; tema: Theme };
  /** Solo para probar el repaso sin esperar: días que se suman al reloj. */
  diasAdelantados: number;
}

export const FORMAT = 'maestro-progreso';

export const initialState = (): AppState => ({
  version: 1,
  habilidades: {},
  vistas: [],
  ajustes: { notacion: 'palabras', tema: 'sistema' },
  diasAdelantados: 0,
});

export const progressOf = (state: AppState, skill: string): Progress => state.habilidades[skill] ?? emptyProgress();

export const exportState = (state: AppState, now: Date): string =>
  JSON.stringify({ formato: FORMAT, exportado: now.toISOString(), estado: state }, null, 2);

const STEPS = ['intento', 'concepto', 'ejemplo', 'contraste', 'guiada', 'propia', 'examen'];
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
  && (v.paso === undefined || STEPS.includes(v.paso as string))
  && (v.bloque === undefined || isBlock(v.bloque))
  && (v.ultimo === undefined || isBlock(v.ultimo))
  && (v.aprobadaEl === undefined || (isDay(v.aprobadaEl) && isCard(v.tarjeta)))
  && (v.tarjeta === undefined || isCard(v.tarjeta))
  && Array.isArray(v.repasos) && v.repasos.every((r) => isObject(r) && isDay(r.dia) && typeof r.bien === 'boolean');

/** Comprueba la forma completa: un archivo dañado no debe dejar la app inservible. */
export function isState(v: unknown): v is AppState {
  return isObject(v) && v.version === 1
    && isObject(v.habilidades) && Object.values(v.habilidades).every(isProgress)
    && isStrings(v.vistas)
    && isObject(v.ajustes) && ['palabras', 'es', 'en'].includes(v.ajustes.notacion as string) && ['sistema', 'claro', 'oscuro'].includes(v.ajustes.tema as string)
    && Number.isInteger(v.diasAdelantados) && (v.diasAdelantados as number) >= 0;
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
  if (isObject(data.estado) && typeof data.estado.version === 'number' && data.estado.version > 1) {
    throw new Error('La copia viene de una versión más nueva de Maestro.');
  }
  if (!isState(data.estado)) throw new Error('La copia está dañada: le faltan datos o tienen un formato inesperado.');
  return data.estado;
}
