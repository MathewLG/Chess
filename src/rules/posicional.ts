/** Hechos posicionales que las reglas pueden comprobar: peones débiles, casillas débiles, columnas, movilidad y estructuras. */
import { attacks } from 'chessops/attacks';
import type { Chess } from 'chessops/chess';
import type { Color, Role } from 'chessops/types';
import { makeSquare, opposite, parseSquare } from 'chessops/util';
import { material } from './position.ts';

const FILES = 'abcdefgh';
const fileOf = (s: string) => FILES.indexOf(s[0]!);
const rankOf = (s: string) => Number(s[1]);
/** Fila vista desde el bando: 1 es la suya y 8 la del rival. */
export const filaDe = (s: string, color: Color) => (color === 'white' ? rankOf(s) : 9 - rankOf(s));
export const peones = (pos: Chess, color: Color): string[] => [...pos.board.pieces(color, 'pawn')].map(makeSquare);
const onFile = (list: string[], f: number) => list.filter((s) => fileOf(s) === f);

/** Sin peones propios en las columnas vecinas. */
export const aislados = (pos: Chess, color: Color): string[] => { const own = peones(pos, color); return own.filter((s) => onFile(own, fileOf(s) - 1).length + onFile(own, fileOf(s) + 1).length === 0); };
export const doblados = (pos: Chess, color: Color): string[] => { const own = peones(pos, color); return own.filter((s) => onFile(own, fileOf(s)).length > 1); };
export const pasados = (pos: Chess, color: Color): string[] => {
  const them = peones(pos, opposite(color));
  return peones(pos, color).filter((s) => ![-1, 0, 1].some((d) => onFile(them, fileOf(s) + d).some((t) => filaDe(t, color) > filaDe(s, color))) && !onFile(peones(pos, color), fileOf(s)).some((t) => filaDe(t, color) > filaDe(s, color)));
};
/** Se quedó atrás: ningún peón vecino puede apoyarlo y un peón rival controla la casilla de enfrente. */
export const retrasados = (pos: Chess, color: Color): string[] => {
  const own = peones(pos, color);
  const them = peones(pos, opposite(color));
  return own.filter((s) => {
    const sides = [...onFile(own, fileOf(s) - 1), ...onFile(own, fileOf(s) + 1)];
    if (sides.length === 0 || sides.some((t) => filaDe(t, color) <= filaDe(s, color))) return false;
    const next = filaDe(s, color) + 1;
    return !onFile(them, fileOf(s)).some((t) => filaDe(t, color) === next) && [-1, 1].some((d) => onFile(them, fileOf(s) + d).some((t) => filaDe(t, color) === next + 1));
  });
};

/** Ningún peón de `color` puede llegar a defender la casilla. */
export const esDebil = (pos: Chess, square: string, color: Color): boolean =>
  ![-1, 1].some((d) => onFile(peones(pos, color), fileOf(square) + d).some((t) => filaDe(t, color) < filaDe(square, color)));
/** Casilla débil del rival, en su mitad del tablero y apoyada por un peón propio: un puesto para una pieza. */
export const esPuesto = (pos: Chess, square: string, color: Color): boolean => {
  const r = filaDe(square, color);
  return r >= 4 && r <= 6 && esDebil(pos, square, opposite(color)) && [-1, 1].some((d) => onFile(peones(pos, color), fileOf(square) + d).some((t) => filaDe(t, color) === r - 1));
};
export const columnaAbierta = (pos: Chess, square: string): boolean => onFile([...peones(pos, 'white'), ...peones(pos, 'black')], fileOf(square)).length === 0;
export const semiabierta = (pos: Chess, square: string, color: Color): boolean => onFile(peones(pos, color), fileOf(square)).length === 0 && !columnaAbierta(pos, square);

/** Casillas que alcanza una pieza sin que un peón rival la capture ahí. */
export function movilidad(pos: Chess, square: string): number {
  const piece = pos.board.get(parseSquare(square)!)!;
  const guarded = new Set([...pos.board.pieces(opposite(piece.color), 'pawn')].flatMap((p) => [...attacks({ role: 'pawn', color: opposite(piece.color) }, p, pos.board.occupied)]));
  return [...attacks(piece, parseSquare(square)!, pos.board.occupied).diff(pos.board[piece.color])].filter((s) => !guarded.has(s)).length;
}
const PIEZAS: Role[] = ['knight', 'bishop', 'rook', 'queen'];
export const piezas = (pos: Chess, color: Color): string[] => PIEZAS.flatMap((r) => [...pos.board.pieces(color, r)].map(makeSquare));
/** La pieza que menos hace, si hay una sola claramente peor. Se compara con lo que suele alcanzar cada tipo. */
const NORMAL: Partial<Record<Role, number>> = { knight: 5, bishop: 6, rook: 6, queen: 10 };
export function peorPieza(pos: Chess, color: Color): string | undefined {
  const rated = piezas(pos, color).map((s) => ({ s, v: movilidad(pos, s) / NORMAL[pos.board.getRole(parseSquare(s)!)!]! })).sort((a, b) => a.v - b.v);
  return rated.length >= 4 && rated[0]!.v <= 0.35 && rated[1]!.v - rated[0]!.v >= 0.25 ? rated[0]!.s : undefined;
}

/** Piezas y peones de `color` que atacan una casilla, esté ocupada o no. */
export const atacan = (pos: Chess, square: string, color: Color): string[] => { const to = parseSquare(square)!; return [...pos.board[color]].filter((f) => f !== to && attacks(pos.board.get(f)!, f, pos.board.occupied).has(to)).map(makeSquare); };

export type Factor = 'rey' | 'material' | 'actividad' | 'peones' | 'espacio';
const escudo = (pos: Chess, color: Color) => {
  const k = makeSquare(pos.board.kingOf(color)!);
  return peones(pos, color).filter((s) => Math.abs(fileOf(s) - fileOf(k)) <= 1 && filaDe(s, color) > filaDe(k, color) && filaDe(s, color) - filaDe(k, color) <= 2).length;
};
/** Piezas rivales que tocan la zona del rey. */
export const asedio = (pos: Chess, color: Color): number => {
  const k = pos.board.kingOf(color)!;
  const zone = attacks({ role: 'king', color }, k, pos.board.occupied).with(k);
  return piezas(pos, opposite(color)).filter((s) => attacks(pos.board.get(parseSquare(s)!)!, parseSquare(s)!, pos.board.occupied).intersect(zone).nonEmpty()).length;
};
const espacioDe = (pos: Chess, color: Color) => peones(pos, color).filter((s) => fileOf(s) >= 2 && fileOf(s) <= 5).reduce((n, s) => n + Math.max(0, filaDe(s, color) - 3), 0);
const actividadDe = (pos: Chess, color: Color) => piezas(pos, color).reduce((n, s) => n + movilidad(pos, s), 0);
const debilesDe = (pos: Chess, color: Color) => new Set([...aislados(pos, color), ...doblados(pos, color), ...retrasados(pos, color)]).size - 2 * pasados(pos, color).filter((s) => filaDe(s, color) >= 5).length;
/** Ventaja de las blancas en cada factor, en unidades donde 1 ya es notable. */
export function factores(pos: Chess): Record<Factor, number> {
  const d = (f: (p: Chess, c: Color) => number) => f(pos, 'white') - f(pos, 'black');
  return {
    rey: pos.board.queen.size() >= 1 ? (d(escudo) * 0.5 - (asedio(pos, 'white') - asedio(pos, 'black')) * 0.5) : 0,
    material: material(pos, 'white') - material(pos, 'black'),
    actividad: d(actividadDe) / 9,
    peones: -d(debilesDe) / 2,
    espacio: d(espacioDe) / 2,
  };
}

export type Estructura = 'aislado' | 'carlsbad' | 'colgantes' | 'cerrada' | 'erizo' | 'simetrica';
/** Reconoce estructuras frecuentes. `de`: el bando que tiene la característica. */
export function estructuraDe(pos: Chess): { tipo: Estructura; de: Color } | undefined {
  const has = (c: Color, ...sqs: string[]) => sqs.every((s) => peones(pos, c).includes(c === 'white' ? s : `${s[0]}${9 - rankOf(s)}`));
  const none = (c: Color, files: string) => peones(pos, c).every((s) => !files.includes(s[0]!));
  for (const c of ['white', 'black'] as const) {
    const o = opposite(c);
    if (has(c, 'd4') && none(c, 'ce') && peones(pos, o).some((s) => 'ce'.includes(s[0]!)) && none(o, 'd')) return { tipo: 'aislado', de: c };
    if (has(c, 'c4', 'd4') && none(c, 'be') && none(o, 'cd')) return { tipo: 'colgantes', de: c };
    if (has(c, 'd4', 'e3') && none(c, 'c') && has(o, 'c3', 'd4') && none(o, 'e')) return { tipo: 'carlsbad', de: c };
    if (has(c, 'd5', 'e4') && has(o, 'd3', 'e4')) return { tipo: 'cerrada', de: c };
    if (has(c, 'c4', 'e4') && none(c, 'd') && none(o, 'c') && peones(pos, o).some((s) => s === (o === 'white' ? 'd3' : 'd6'))) return { tipo: 'erizo', de: c };
  }
  const files = (c: Color) => peones(pos, c).map((s) => s[0]).sort().join('');
  if (files('white') === files('black') && peones(pos, 'white').length <= 7 && none('white', 'd') ) return { tipo: 'simetrica', de: 'white' };
  return undefined;
}
