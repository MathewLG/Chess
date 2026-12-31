/** Qué problema toca y qué cambia al contestarlo. Sin interfaz ni descargas, para poder probarlo. */
import { dayOf } from '../mastery/mastery.ts';
import { ARCHIVO, NIVELES, nivelDe, type Problema } from './formato.ts';

export interface Fallado {
  /** Archivo donde está, por ejemplo `4-2`. */
  a: string;
  id: string;
  /** Veces seguidas que ya salió bien. */
  caja: number;
  /** Día en que toca otra vez. */
  toca: string;
}
export interface EstadoProblemas {
  /** Dificultad que se resuelve a la primera la mitad de las veces, en la escala de Lichess para sus problemas. */
  nivel: number;
  hechos: number;
  bien: number;
  /** Por día: hechos y resueltos al primer intento. */
  dias: Record<string, [number, number]>;
  temas: Record<string, [number, number]>;
  /** Por archivo, un bit por problema ya visto, en hexadecimal. */
  vistos: Record<string, string>;
  fallados: Fallado[];
  /** Mejor marca contra reloj. */
  marca?: number;
  exigencia?: Exigencia;
}

export const EXIGENCIAS = { comoda: -350, normal: -150, dura: 100 } as const;
export type Exigencia = keyof typeof EXIGENCIAS;
/** Días que se esperan después de cada acierto de un problema fallado. Al completarlos, sale de la lista. */
export const ESPERAS = [1, 3, 7, 21] as const;
const MINIMO = 400;
const MAXIMO = 3000;

/** Punto de partida según el curso aprobado. Los primeros diez problemas lo corrigen rápido. */
export const inicial = (aprobadas: number): EstadoProblemas => ({ nivel: Math.min(1500, 450 + aprobadas * 12), hechos: 0, bien: 0, dias: {}, temas: {}, vistos: {}, fallados: [] });

/** Nivel que se muestra: del 1 al 23. */
export const nivelVisible = (e: EstadoProblemas): number => nivelDe(e.nivel) + 1;

const suma = ([a, b]: [number, number] = [0, 0], ok: boolean): [number, number] => [a + 1, b + (ok ? 1 : 0)];
const tamano = Math.ceil(ARCHIVO / 4);
export function estaVisto(e: EstadoProblemas, archivo: string, indice: number): boolean {
  const digit = e.vistos[archivo]?.[indice >> 2];
  return digit !== undefined && (parseInt(digit, 16) & (1 << (indice & 3))) !== 0;
}
export function marcaVisto(e: EstadoProblemas, archivo: string, indice: number): EstadoProblemas {
  const digits = [...(e.vistos[archivo] ?? '0'.repeat(tamano))];
  digits[indice >> 2] = (parseInt(digits[indice >> 2]!, 16) | (1 << (indice & 3))).toString(16);
  return { ...e, vistos: { ...e.vistos, [archivo]: digits.join('') } };
}

const masDias = (now: Date, days: number) => { const d = new Date(now); d.setDate(d.getDate() + days); return dayOf(d); };

/** Peso de cada resultado: mucho al principio, poco después. */
const paso = (hechos: number) => (hechos < 10 ? 90 : hechos < 40 ? 45 : 20);

export interface Servido { archivo: string; indice: number; problema: Problema }

/** Un problema nuevo contestado. `ok`: a la primera y sin ayuda. */
export function registra(e: EstadoProblemas, { archivo, indice, problema }: Servido, ok: boolean, now: Date): EstadoProblemas {
  const expected = 1 / (1 + 10 ** ((problema.rating - e.nivel) / 400));
  const day = dayOf(now);
  const seen = marcaVisto(e, archivo, indice);
  return {
    ...seen,
    nivel: Math.max(MINIMO, Math.min(MAXIMO, e.nivel + paso(e.hechos) * ((ok ? 1 : 0) - expected))),
    hechos: e.hechos + 1,
    bien: e.bien + (ok ? 1 : 0),
    dias: { ...e.dias, [day]: suma(e.dias[day], ok) },
    temas: { ...e.temas, ...Object.fromEntries(problema.temas.map((t) => [t, suma(e.temas[t], ok)])) },
    fallados: ok ? e.fallados : [...e.fallados.filter((f) => f.id !== problema.id), { a: archivo, id: problema.id, caja: 0, toca: masDias(now, ESPERAS[0]) }],
  };
}

export const porRepetir = (e: EstadoProblemas, now: Date): Fallado[] => { const day = dayOf(now); return e.fallados.filter((f) => f.toca <= day); };

/** Un problema que ya se había fallado. No mueve el nivel: la solución ya se conoce. */
export function repite(e: EstadoProblemas, id: string, ok: boolean, now: Date): EstadoProblemas {
  const day = dayOf(now);
  const fallados = e.fallados.flatMap((f) => {
    if (f.id !== id) return [f];
    const caja = ok ? f.caja + 1 : 0;
    return caja >= ESPERAS.length ? [] : [{ ...f, caja, toca: masDias(now, ESPERAS[caja]!) }];
  });
  return { ...e, fallados, dias: { ...e.dias, [day]: suma(e.dias[day], ok) } };
}

export interface Pedido { tema?: string | undefined; /** Jugadas propias que debe tener la solución, como mínimo. */ largo?: number; /** Diferencia con el nivel propio. */ ajuste?: number; /** Dificultad fija, sin importar el nivel. */ fija?: number }

/** Archivos donde buscar, del más conveniente al menos: primero la dificultad pedida y luego las vecinas. */
export function archivosPara(e: EstadoProblemas, tamanos: readonly number[], pedido: Pedido, azar: () => number): string[] {
  const target = pedido.fija ?? e.nivel + (pedido.ajuste ?? EXIGENCIAS[e.exigencia ?? 'normal']) + (azar() - 0.5) * 160;
  const at = nivelDe(target);
  const order = NIVELES.map((_, n) => n).sort((a, b) => Math.abs(a - at) - Math.abs(b - at) || a - b);
  return order.flatMap((n) => Array.from({ length: tamanos[n] ?? 0 }, (_, k) => `${n + 1}-${k}`));
}

const sirve = (p: Problema, { tema, largo = 0 }: Pedido) => (!tema || p.temas.includes(tema)) && p.jugadas.length / 2 >= largo;

/** Elige uno sin ver. Descarga de un archivo a la vez y se detiene en el primero que sirve. */
export async function elige(e: EstadoProblemas, tamanos: readonly number[], pedido: Pedido, azar: () => number, carga: (archivo: string) => Promise<Problema[]>): Promise<Servido | undefined> {
  for (const archivo of archivosPara(e, tamanos, pedido, azar)) {
    // Un archivo terminado no se vuelve a pedir.
    if (e.vistos[archivo] && /^f+$/.test(e.vistos[archivo]!)) continue;
    const list = await carga(archivo);
    const free = list.flatMap((problema, indice) => (sirve(problema, pedido) && !estaVisto(e, archivo, indice) ? [{ archivo, indice, problema }] : []));
    if (free.length > 0) return free[Math.floor(azar() * free.length)];
  }
  return undefined;
}

const par = (v: unknown): boolean => Array.isArray(v) && v.length === 2 && v.every((x) => Number.isInteger(x) && x >= 0);
const objeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
/** Para las copias importadas. */
export const esEstadoProblemas = (v: unknown): v is EstadoProblemas =>
  objeto(v) && [v.nivel, v.hechos, v.bien].every(Number.isFinite)
  && objeto(v.dias) && Object.values(v.dias).every(par) && objeto(v.temas) && Object.values(v.temas).every(par)
  && objeto(v.vistos) && Object.values(v.vistos).every((x) => typeof x === 'string' && x.length === tamano && /^[0-9a-f]+$/.test(x))
  && Array.isArray(v.fallados) && v.fallados.every((f) => objeto(f) && [f.a, f.id, f.toca].every((x) => typeof x === 'string') && /^\d+-\d+$/.test(f.a as string) && Number.isInteger(f.caja) && (f.caja as number) >= 0 && (f.caja as number) < ESPERAS.length)
  && (v.marca === undefined || Number.isInteger(v.marca)) && (v.exigencia === undefined || (typeof v.exigencia === 'string' && v.exigencia in EXIGENCIAS));
