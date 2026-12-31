/** Cómo se escriben los estudios y cómo llegan a la app después de comprobarlos. */
import type { Notation } from '../rules/names.ts';

export type Area = 'Finales' | 'Ataque y cálculo' | 'Estrategia' | 'Estructuras de peones' | 'Aperturas' | 'Partidas comentadas' | 'Composiciones' | 'Adivina la jugada';
/** Lo que se afirma de una posición. Se comprueba con tablas exactas o con Stockfish antes de publicar. */
export type Valor = 'gana-blancas' | 'gana-negras' | 'mejor-blancas' | 'mejor-negras' | 'tablas' | 'igual' | 'mate';

export interface Partida { blancas: string; negras: string; lugar: string }

/** Lo que se escribe a mano. */
export interface Capitulo {
  titulo: string;
  /** Sin valor, la posición inicial. */
  fen?: string;
  /** Quien estudia: ve sus piezas abajo y encuentra las jugadas marcadas. */
  bando?: 'white' | 'black';
  texto: string[];
  /**
   * Jugadas en español. `>` antes: hay que encontrarla. `!` después: es la única buena. `?` después: es un error.
   * `{texto}` comenta la jugada anterior, `{?texto}` es la pregunta de la siguiente y `( )` es una variante en lugar de la anterior.
   * Dentro de los textos, las jugadas van entre corchetes: `[Cf3]`.
   */
  linea: string;
  cierre?: string[];
  vale?: Valor;
  acaba?: Valor;
}
export interface Estudio {
  id: string;
  area: Area;
  titulo: string;
  /** Qué se aprende, en una oración. */
  resumen: string;
  /** Habilidad del curso con la que ya se entiende. */
  antes: string;
  capitulos: Capitulo[];
  partida?: Partida;
}

/** Una jugada ya comprobada. */
export interface Paso {
  u: string;
  /** Comentario después de la jugada. */
  t?: string;
  /** Pregunta antes de encontrarla. */
  q?: string;
  /** La encuentra quien estudia. */
  b?: 1;
  n?: '!' | '?';
  /** Variantes que empiezan en lugar de esta jugada. */
  v?: Paso[][];
  /** Por cada jugada legal: valor para quien mueve, en centipeones, y mejor respuesta. Solo donde se pregunta. */
  j?: Record<string, [valor: number, respuesta: string | null]>;
}
export interface CapituloListo { titulo: string; fen: string; bando: 'white' | 'black'; texto: string[]; pasos: Paso[]; cierre?: string[] }
export interface EstudioListo { id: string; partida?: Partida; capitulos: CapituloListo[] }
/** Lo que la app sabe de un estudio antes de descargarlo. */
export interface Ficha { id: string; area: Area; titulo: string; resumen: string; antes: string; capitulos: number; jugadas: number }

const LETRAS: Record<string, string> = { R: 'K', D: 'Q', T: 'R', A: 'B', C: 'N' };
export const aIngles = (san: string) => san.replace(/[RDTAC]/g, (x) => LETRAS[x]!);
/** Las jugadas entre corchetes, en la notación elegida. */
export const conNotacion = (texto: string, notacion: Notation) => texto.replace(/\[([^\]]+)\]/g, (_, san: string) => (notacion === 'en' ? aIngles(san) : san));
