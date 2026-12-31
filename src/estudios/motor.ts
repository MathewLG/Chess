/** Qué estudio toca y qué cambia al terminar un capítulo. */
import { SMALL_LOSS, winChance, winLoss } from '../analysis/score.ts';
import { dayOf } from '../mastery/mastery.ts';
import type { Ficha, Paso } from './formato.ts';

export interface EstadoEstudio {
  /** Capítulos terminados en esta vuelta: encontradas a la primera y pedidas. */
  ronda: Record<string, [number, number]>;
  vueltas: number;
  /** Día en que se terminó la última vuelta. */
  hechoEl?: string;
  /** Resultado de la última vuelta. */
  ultima?: [number, number];
}
export type EstadoEstudios = Record<string, EstadoEstudio>;

/** Días antes de repetirlo, después de la primera y de la segunda vuelta. */
export const ESPERAS = [14, 60] as const;
const nuevo = (): EstadoEstudio => ({ ronda: {}, vueltas: 0 });
const dias = (from: string, to: string) => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);

export function terminaCapitulo(all: EstadoEstudios, { id, capitulos }: Pick<Ficha, 'id' | 'capitulos'>, capitulo: number, resultado: [number, number], now: Date): EstadoEstudios {
  const e = all[id] ?? nuevo();
  const ronda = { ...e.ronda, [capitulo]: resultado };
  if (Object.keys(ronda).length < capitulos) return { ...all, [id]: { ...e, ronda } };
  const ultima = Object.values<[number, number]>(ronda).reduce<[number, number]>(([a, b], [x, y]) => [a + x, b + y], [0, 0]);
  return { ...all, [id]: { ronda: {}, vueltas: e.vueltas + 1, hechoEl: dayOf(now), ultima } };
}

export const tocaRepetir = (e: EstadoEstudio | undefined, now: Date): boolean => {
  const wait = e?.hechoEl === undefined ? undefined : ESPERAS[e.vueltas - 1];
  return wait !== undefined && dias(e!.hechoEl!, dayOf(now)) >= wait;
};
/** Primer capítulo que falta en esta vuelta. */
export const capituloPendiente = (e: EstadoEstudio | undefined, capitulos: number): number => {
  for (let i = 0; i < capitulos; i++) if (!e?.ronda[i]) return i;
  return 0;
};
export const empezado = (e: EstadoEstudio | undefined) => e !== undefined && Object.keys(e.ronda).length > 0;

/** El que sigue: uno a medias, uno que toca repetir o el primero sin hacer. */
export function siguienteEstudio(fichas: readonly Ficha[], all: EstadoEstudios, abierto: (habilidad: string) => boolean, now: Date): Ficha | undefined {
  const open = fichas.filter((f) => abierto(f.antes));
  return open.find((f) => empezado(all[f.id])) ?? open.find((f) => tocaRepetir(all[f.id], now)) ?? open.find((f) => !all[f.id]?.hechoEl);
}
/** Días desde que se terminó un capítulo por última vez. */
export const diasSinEstudio = (ultimo: string | undefined, now: Date): number => (ultimo ? dias(ultimo, dayOf(now)) : Infinity);

export type Veredicto = { bien: true; igual: boolean } | { bien: false; valor: number; mejor: number; respuesta: string | null };
/** Compara una jugada con la del estudio. También vale otra que conserve lo mismo, salvo donde solo hay una. */
export function juzga(p: Paso, uci: string): Veredicto {
  if (uci === p.u) return { bien: true, igual: true };
  const best = Math.max(...Object.values(p.j!).map(([v]) => v));
  const [valor, respuesta] = p.j![uci] ?? [-9999, null];
  return winLoss(best, valor) < SMALL_LOSS ? { bien: true, igual: false } : { bien: false, valor, mejor: best, respuesta };
}
/** Cómo queda la posición para quien mueve, con palabras. */
export function conPalabras(cp: number): string {
  const w = winChance(cp);
  return w >= 90 ? 'ganas' : w >= 65 ? 'tienes ventaja' : w > 35 ? 'la posición queda igualada' : w > 10 ? 'el rival tiene ventaja' : 'el rival gana';
}

const objeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const par = (v: unknown) => Array.isArray(v) && v.length === 2 && v.every((x) => Number.isInteger(x) && x >= 0);
export const sonEstudios = (v: unknown): v is EstadoEstudios => objeto(v) && Object.values(v).every((e) => objeto(e)
  && objeto(e.ronda) && Object.entries(e.ronda).every(([k, x]) => /^\d+$/.test(k) && par(x)) && Number.isInteger(e.vueltas)
  && (e.hechoEl === undefined || (typeof e.hechoEl === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.hechoEl))) && (e.ultima === undefined || par(e.ultima)));
