import type { Chess } from 'chessops/chess';
import type { Analisis } from '../analysis/calidad.ts';
import { finalDe } from '../analysis/meta.ts';

export type Bando = 'white' | 'black';
export const otro = (b: Bando): Bando => (b === 'white' ? 'black' : 'white');

/** Cómo se ve el tablero cuando juegan dos personas en el mismo dispositivo. */
export type Asiento = 'gira' | 'frente' | 'fijo';

export interface Opciones {
  /** `pc`: contra la computadora. `dos`: dos personas en este dispositivo. */
  modo: 'pc' | 'dos';
  nivel: number;
  bando: Bando;
  asiento: Asiento;
  /** Sin valor, la partida no tiene límite de tiempo. */
  reloj?: { minutos: number; incremento: number };
  /** Muestra quién va mejor y califica cada jugada mientras se juega. */
  evalua?: boolean;
}

export interface Fin {
  /** Sin valor, son tablas. */
  gana?: Bando;
  motivo: 'mate' | 'ahogado' | 'repeticion' | 'insuficiente' | 'cincuenta' | 'tiempo' | 'tiempo-tablas' | 'rendicion' | 'acuerdo';
}

export interface PartidaLibre extends Opciones {
  /** Momento en que empezó: distingue una partida de la siguiente. */
  id: number;
  jugadas: string[];
  /** Milisegundos que le quedan a cada bando. */
  quedan?: Record<Bando, number>;
  /** Solo cuando no lo deciden las piezas: tiempo, rendición o acuerdo. */
  fin?: Fin;
  /** Se calcula al terminar, si se pide. */
  analisis?: Analisis;
}

export const OPCIONES: Opciones = { modo: 'pc', nivel: 1, bando: 'white', asiento: 'frente' };

export function empieza(o: Opciones, id: number): PartidaLibre {
  const total = o.reloj && o.reloj.minutos * 60_000;
  return { id, modo: o.modo, nivel: o.nivel, bando: o.bando, asiento: o.asiento, ...(o.evalua === undefined ? {} : { evalua: o.evalua }), jugadas: [], ...(o.reloj && total ? { reloj: o.reloj, quedan: { white: total, black: total } } : {}) };
}

/** Descuenta el tiempo de quien acaba de jugar y le suma el incremento. La primera jugada de la partida no gasta. */
export function trasJugar(quedan: Record<Bando, number>, quien: Bando, gastado: number, incremento: number, primera: boolean): Record<Bando, number> {
  if (primera) return quedan;
  return { ...quedan, [quien]: Math.max(0, quedan[quien] - gastado) + incremento * 1000 };
}

/** A quien se le acaba el tiempo pierde, salvo que al otro bando no le alcancen las piezas para dar mate. */
export const sinTiempo = (pos: Chess, quien: Bando): Fin =>
  (pos.hasInsufficientMaterial(otro(quien)) ? { motivo: 'tiempo-tablas' } : { gana: otro(quien), motivo: 'tiempo' });

export function finDe(inicio: string, p: Pick<PartidaLibre, 'fin'>, jugadas: string[], turno: Bando): Fin | undefined {
  if (p.fin) return p.fin;
  const final = finalDe(inicio, jugadas);
  if (final === 'sigue') return undefined;
  return final === 'mate' ? { gana: otro(turno), motivo: 'mate' } : { motivo: final };
}

/** «9:05»; en los últimos 20 segundos, con décimas: «0:07.4». */
export function muestra(ms: number): string {
  const left = Math.max(0, ms);
  if (left < 20_000) return `0:${(Math.floor(left / 100) / 10).toFixed(1).padStart(4, '0')}`;
  const total = Math.ceil(left / 1000);
  const [h, m, s] = [Math.floor(total / 3600), Math.floor(total / 60) % 60, String(total % 60).padStart(2, '0')];
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const esBando = (v: unknown) => v === 'white' || v === 'black';
const MOTIVOS = ['mate', 'ahogado', 'repeticion', 'insuficiente', 'cincuenta', 'tiempo', 'tiempo-tablas', 'rendicion', 'acuerdo'];

export const sonOpciones = (v: unknown): boolean =>
  isObject(v) && (v.modo === 'pc' || v.modo === 'dos') && Number.isInteger(v.nivel) && esBando(v.bando) && ['gira', 'frente', 'fijo'].includes(v.asiento as string) && (v.evalua === undefined || typeof v.evalua === 'boolean')
  && (v.reloj === undefined || (isObject(v.reloj) && Number(v.reloj.minutos) > 0 && Number(v.reloj.incremento) >= 0));

/** La forma, sin las jugadas: esas las revisa quien conoce las reglas. */
export const esPartidaLibre = (v: unknown): boolean =>
  sonOpciones(v) && isObject(v) && Number.isFinite(v.id) && (v.reloj === undefined) === (v.quedan === undefined)
  && (v.quedan === undefined || (isObject(v.quedan) && Number.isFinite(v.quedan.white) && Number.isFinite(v.quedan.black)))
  && (v.fin === undefined || (isObject(v.fin) && MOTIVOS.includes(v.fin.motivo as string) && (v.fin.gana === undefined || esBando(v.fin.gana))));
