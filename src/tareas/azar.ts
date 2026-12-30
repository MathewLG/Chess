import { makeBoardFen } from 'chessops/fen';
import { Board } from 'chessops/board';
import type { Role } from 'chessops/types';
import { makeSquare, parseSquare } from 'chessops/util';
import { load } from '../rules/position.ts';
import type { Azar, Ranura } from './types.ts';

export const SQUARES: string[] = Array.from({ length: 64 }, (_, i) => makeSquare(i));
export const FILES = 'abcdefgh';

export const elige = <T>(azar: Azar, list: readonly T[]): T => list[Math.floor(azar() * list.length)]!;
export const entre = (azar: Azar, min: number, max: number) => min + Math.floor(azar() * (max - min + 1));
export const revuelve = <T>(azar: Azar, items: readonly T[]): T[] => {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
};

/** Generador con semilla (mulberry32), para pruebas que se repiten igual. */
export const semilla = (seed: number): Azar => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Repite un intento hasta que dé resultado. */
export const intenta = (make: Ranura, tries = 400): Ranura => (azar) => {
  for (let i = 0; i < tries; i++) {
    const id = make(azar);
    if (id !== undefined) return id;
  }
  return undefined;
};

/** Pieza escrita como en FEN: mayúscula blanca, minúscula negra. */
export type Letra = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P' | 'k' | 'q' | 'r' | 'b' | 'n' | 'p';
const ROLE: Record<string, Role> = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
export const role = (letter: string): Role => ROLE[letter.toLowerCase()]!;
export const esBlanca = (letter: string) => letter === letter.toUpperCase();
/** Misma pieza, del bando indicado. */
export const de = (letter: string, turn: 'w' | 'b') => (turn === 'w' ? letter.toUpperCase() : letter.toLowerCase()) as Letra;

/** Arma la posición. `undefined` si las reglas no la permiten. */
export function arma(pieces: Record<string, string>, turn: 'w' | 'b', castles = '-'): string | undefined {
  const board = Board.empty();
  for (const [square, letter] of Object.entries(pieces)) {
    if (letter.toLowerCase() === 'p' && /[18]/.test(square)) return undefined;
    board.set(parseSquare(square)!, { role: role(letter), color: esBlanca(letter) ? 'white' : 'black' });
  }
  const fen = `${makeBoardFen(board)} ${turn} ${castles} - 0 1`;
  try {
    load(fen);
    return fen;
  } catch {
    return undefined;
  }
}

/** Coloca cada letra en una casilla distinta al azar, respetando las que ya están puestas. */
export function reparte(azar: Azar, letters: string[], fixed: Record<string, string> = {}): Record<string, string> {
  const free = revuelve(azar, SQUARES.filter((s) => !fixed[s]));
  const pieces = { ...fixed };
  for (const letter of letters) {
    const i = free.findIndex((s) => letter.toLowerCase() !== 'p' || !/[18]/.test(s));
    pieces[free.splice(i, 1)[0]!] = letter;
  }
  return pieces;
}

/** Distancia en jugadas de rey. */
export const distancia = (a: string, b: string) =>
  Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(Number(a[1]) - Number(b[1])));
export const esOrilla = (s: string) => /[ah]|[18]/.test(s);
export const esEsquina = (s: string) => /^[ah][18]$/.test(s);
export const esClara = (s: string) => (s.charCodeAt(0) - 97 + Number(s[1])) % 2 === 0;
