import { CODIGO, TEMAS } from './temas.ts';

/** Problemas por archivo. Cada archivo se descarga completo la primera vez que hace falta. */
export const ARCHIVO = 400;

/** Dificultad mínima de cada nivel, en la escala con que Lichess califica sus problemas. */
export const NIVELES: readonly number[] = [0, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2100, 2200, 2300, 2400, 2500, 2600, 2700];

/** Índice del nivel al que pertenece una dificultad. */
export const nivelDe = (rating: number): number => Math.max(0, NIVELES.findLastIndex((min) => rating >= min));

export interface Problema {
  id: string;
  /** Posición antes de la jugada del rival. */
  fen: string;
  /** Primero la del rival; después las tuyas y sus respuestas, alternadas. */
  jugadas: string[];
  rating: number;
  temas: string[];
}

export function lee(texto: string): Problema[] {
  return texto.split('\n').map((line) => {
    const [id, fen, moves, rating, codes] = line.split(',') as [string, string, string, string, string];
    return { id, fen: `${fen} 0 1`, jugadas: moves.split(' '), rating: Number(rating), temas: [...codes].map((c) => TEMAS[CODIGO.indexOf(c)]!.id) };
  });
}
