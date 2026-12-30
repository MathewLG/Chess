/** Piezas comunes de las lecciones de las etapas 4 a 11: elegir una jugada, seguir una línea, marcar casillas y contestar. */
import type { Chess } from 'chessops/chess';
import type { Role } from 'chessops/types';
import { makeSquare, parseSquare } from 'chessops/util';
import type { ErrorClass } from '../../curriculum/types.ts';
import { buenas, deReales, posicionDe, primera, real } from '../../content/reales.ts';
import type { Lote, Real } from '../../content/types.ts';
import { capitalize, list, pieceAt, quoted, san, type Notation } from '../../rules/names.ts';
import { fenOf, load, play } from '../../rules/position.ts';
import type { Constructor, Juicio, Ranura, Razon, Tarea, Vista } from '../../tareas/types.ts';
import { consecuencia, loQueHace, mejor, turnoDe, vistaDe } from '../metodo.ts';

export const flecha = (uci: string, papel: 'ataca' | 'defiende' = 'ataca') => ({ desde: uci.slice(0, 2), hasta: uci.slice(2, 4), papel });
export const roleAt = (pos: Chess, s: string): Role | undefined => pos.board.getRole(parseSquare(s)!);
export const bandoDe = (color: 'white' | 'black') => (color === 'white' ? 'blancas' : 'negras');
export const rivalDe = (pos: Chess) => (pos.turn === 'white' ? 'black' as const : 'white' as const);
export const UNA: Record<Role, string> = { queen: 'una dama', rook: 'una torre', bishop: 'un alfil', knight: 'un caballo', pawn: 'un peón', king: 'el rey' };
export const AL: Record<Role, string> = { queen: 'la dama', rook: 'una torre', bishop: 'un alfil', knight: 'un caballo', pawn: 'un peón', king: 'el rey' };

/** `lote:id` toma una posición guardada; `=fen` o `=fen=jugada jugada` trae la suya, con su línea. El cuarto campo son los datos propios; `_` hace de espacio. `lote:@tipo` toma la primera de ese tipo, que nunca cae en un examen. */
export function trae(key: string): Real {
  if (key.startsWith('=')) {
    const [, fen, line, extra] = key.split('=');
    return { id: '', fen: fen!, t: '', ...(line ? { l: line.split(' ') } : {}), ...(extra ? { q: extra.split(' ').map((x) => x.replaceAll('_', ' ')) } : {}) };
  }
  // `!` al final: la jugada guardada no era la buena, solo sirve el análisis.
  if (key.endsWith('!')) { const { l: _, ...r } = trae(key.slice(0, -1)); return r; }
  const [lote, id] = key.split(':') as [Lote, string];
  const [, tipo, n] = /^@([\w-]+?)(?:\+(\d+))?$/.exec(id) ?? [];
  return tipo ? primera(lote, tipo, Number(n ?? 0)) : real(lote, id);
}
/** Ranura para una tarea con clave `lote:id`. */
export const de = (kind: string, lote: Lote, tipos: string[], parte: [number, number] = [0, 1], sufijo: (r: Real) => string = () => '', filtra: (r: Real) => boolean = () => true): Ranura =>
  deReales(lote, `${kind}|${lote}:`, tipos, parte, sufijo, filtra);

/** «Cf7, Txf7 y Dg8»: la línea completa, jugada por jugada. */
export function lineaEscrita(pos: Chess, line: string[], notacion: Notation): string {
  let here = pos;
  const said: string[] = [];
  for (const u of line) { said.push(san(here, u, notacion)); here = play(here, u); }
  return list(said);
}
export const aceptadas = (r: Real): string[] => (r.j ? buenas(r.j) : [r.l![0]!]);
export const laMejor = (r: Real): string => r.l?.[0] ?? mejor(r.j!);

export interface Encuentra {
  titulo: string;
  texto?: string;
  pista?: (pos: Chess, r: Real, n: Notation) => string;
  /** Qué consigue la mejor jugada. Se muestra al acertar y en la solución. */
  explica: (pos: Chess, r: Real, n: Notation) => string;
  razon?: (pos: Chess, r: Real, n: Notation, uci: string) => Razon | undefined;
  repasar?: string;
  extra?: Partial<Tarea>;
}
/** `kind|clave`: hacer la mejor jugada y decir por qué. */
export const encuentra = (o: Encuentra): Constructor => ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const ok = aceptadas(r);
  const best = laMejor(r);
  const line = r.l && r.l.length > 1 ? ` La línea: ${lineaEscrita(pos, r.l, notacion)}.` : '';
  return {
    id,
    titulo: o.titulo,
    texto: `${turnoDe(pos)} ${o.texto ?? 'Encuentra la mejor jugada.'}`,
    vista: vistaDe(r),
    accion: { tipo: 'jugada' },
    revisa: ([x]) => {
      if (x === best) return { bien: true, texto: `${o.explica(pos, r, notacion)}${line}` };
      if (ok.includes(x!)) return { bien: true, texto: `También funciona. La otra era ${quoted(pos, best, notacion)}.` };
      if (play(pos, x!).isCheckmate()) return { bien: true, texto: 'Es jaque mate.' };
      return { bien: false, clase: 'candidata-omitida', ...(o.repasar ? { repasar: o.repasar } : {}), texto: r.j?.[x!] ? consecuencia(pos, r, x!, notacion) : 'Hay algo mejor. Revisa jaques, capturas y amenazas.' };
    },
    correcta: [best],
    solucion: { texto: `Era ${quoted(pos, best, notacion)}. ${o.explica(pos, r, notacion)}${line}`, vista: { flechas: [flecha(best)] } },
    ...(o.pista ? { pista: o.pista(pos, r, notacion) } : {}),
    razon: ([x]) => (x === best ? o.razon?.(pos, r, notacion, x) : undefined),
    ...o.extra,
  };
};

export interface Completa { titulo: string; texto?: string; pista?: Encuentra['pista']; explica: Encuentra['explica']; razon?: Encuentra['razon']; prevision?: boolean }
/** `kind|clave`: jugar la línea entera contra las mejores respuestas. */
export const completa = (o: Completa): Constructor => ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const line = r.l!.length % 2 ? r.l! : r.l!.slice(0, -1);
  const total = Math.ceil(line.length / 2);
  const follows = (done: string[]) => done.every((u, i) => u === line[i]);
  const said = lineaEscrita(pos, line, notacion);
  return {
    id,
    titulo: o.titulo,
    texto: `${turnoDe(pos)} ${o.texto ?? `Son ${total} jugadas tuyas. Calcula la línea completa antes de mover.`}`,
    vista: vistaDe(r),
    accion: { tipo: 'linea', responde: (done) => (!follows(done) || done.length >= line.length ? null : line[done.length]!) },
    revisa: (x): Juicio => {
      const end = x.reduce(play, pos);
      if (end.isCheckmate() && end.turn !== pos.turn) return { bien: true, texto: `Jaque mate. ${o.explica(pos, r, notacion)}` };
      if (follows(x) && x.length === line.length) return { bien: true, texto: `${o.explica(pos, r, notacion)} La línea: ${said}.` };
      const i = x.findIndex((u, n) => u !== line[n]);
      const before = x.slice(0, i).reduce(play, pos);
      return { bien: false, clase: i === 0 ? 'candidata-omitida' : 'calculo-incompleto', texto: i === 0 ? (r.j?.[x[0]!] ? consecuencia(pos, r, x[0]!, notacion) : 'La primera jugada no era esa.') : `Ibas bien hasta la jugada ${Math.floor(i / 2) + 1}. Con ${quoted(before, x[i]!, notacion)} se pierde lo ganado o hay algo bastante mejor.` };
    },
    correcta: line,
    solucion: { texto: `${o.explica(pos, r, notacion)} La línea: ${said}.`, vista: { flechas: line.filter((_, i) => i % 2 === 0).slice(0, 3).map((u, i) => ({ ...flecha(u), numero: i + 1 })) } },
    ...(o.pista ? { pista: o.pista(pos, r, notacion) } : {}),
    ...(o.razon ? { razon: (x) => (follows(x.slice(0, 1)) ? o.razon!(pos, r, notacion, x[0]!) : undefined) } : {}),
    ...(o.prevision ? { prevision: ([u]) => (u === line[0] && line[1] ? { correctas: r.r?.[u!] ?? [line[1]], explica: `Lo más resistente era ${quoted(play(pos, u!), line[1], notacion)}.` } : undefined) } : {}),
  };
};

export interface Marca {
  titulo: string;
  texto: (pos: Chess, r: Real, n: Notation) => string;
  casillas: (pos: Chess, r: Real) => string[];
  explica: Encuentra['explica'];
  /** Posición que se muestra, si no es la de la pregunta. */
  vista?: (pos: Chess, r: Real) => Partial<Vista>;
  varias?: boolean;
  pista: string;
  clase?: ErrorClass;
  repasar?: string;
  razon?: (pos: Chess, r: Real, n: Notation) => Razon;
}
/** `kind|clave`: tocar una casilla, o todas las que cumplen algo. */
export const marca = (o: Marca): Constructor => ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const right = o.casillas(pos, r);
  const said = o.explica(pos, r, notacion);
  return {
    id,
    titulo: o.titulo,
    texto: o.texto(pos, r, notacion),
    vista: { ...vistaDe(r), ...o.vista?.(pos, r) },
    accion: { tipo: 'casillas', varias: o.varias ?? false },
    revisa: (x) => {
      const extra = x.filter((s) => !right.includes(s));
      const missing = right.filter((s) => !x.includes(s));
      if (extra.length === 0 && (missing.length === 0 || (!o.varias && x.length === 1))) return { bien: true, texto: said };
      return { bien: false, clase: o.clase ?? 'concepto-faltante', ...(o.repasar ? { repasar: o.repasar } : {}), sobran: extra, texto: !o.varias ? 'Esa no es. Mira las líneas y vuelve a intentarlo.' : `${extra.length > 0 ? 'Marcaste alguna de más. ' : ''}${missing.length > 0 ? `Te falta${missing.length > 1 ? 'n' : ''} ${missing.length}.` : ''}` };
    },
    correcta: o.varias ? right : [right[0]!],
    solucion: { texto: said, vista: { destinos: right } },
    pista: o.pista,
    ...(o.razon ? { razon: o.razon(pos, r, notacion) } : {}),
  };
};

export interface Opcion { id: string; texto: string }
export interface Pregunta { titulo: string; texto: string; opciones: Opcion[]; correcta: string; explica: string; vista: Vista; pista?: string; falla?: string; clase?: ErrorClass; repasar?: string; solucion?: Partial<Vista>; razon?: Razon }
/** Pregunta de opciones ya resuelta por quien la construye. */
export const pregunta = (id: string, p: Pregunta): Tarea => ({
  id,
  titulo: p.titulo,
  texto: p.texto,
  vista: p.vista,
  accion: { tipo: 'opcion', opciones: p.opciones },
  revisa: ([x]) => (x === p.correcta ? { bien: true, texto: p.explica } : { bien: false, clase: p.clase ?? 'mala-evaluacion', ...(p.repasar ? { repasar: p.repasar } : {}), texto: p.falla ?? 'No es eso. Vuelve a mirar el tablero.' }),
  correcta: [p.correcta],
  solucion: { texto: `${p.opciones.find((o) => o.id === p.correcta)!.texto}. ${p.explica}`, ...(p.solucion ? { vista: p.solucion } : {}) },
  ...(p.pista ? { pista: p.pista } : {}),
  ...(p.razon ? { razon: p.razon } : {}),
});

/** Orden fijo pero distinto por posición: el lugar de la correcta no la delata. */
export function mezcla<T>(items: T[], key: string): T[] {
  let n = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { n = (n * 1103515245 + 12345) >>> 0; const j = n % (i + 1); [out[i], out[j]] = [out[j]!, out[i]!]; }
  return out;
}
export const despues = (pos: Chess, uci: string): Partial<Vista> => ({ fen: fenOf(play(pos, uci)), ultima: uci });
export { capitalize, list, loQueHace, load, makeSquare, pieceAt, quoted, turnoDe, vistaDe };
