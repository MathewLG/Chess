/** Posición publicada. `scripts/import-lichess.ts` la genera y `src/validator/positions.ts` la revisa. */
export interface TrainingPosition {
  /** Identificador del ejercicio en Lichess. */
  id: string;
  fen: string;
  /** `nada`: no hay piezas colgadas y toda captura pierde material o ventaja. */
  tipo: 'captura' | 'nada';
  mejor: string;
  /** Capturas de piezas defendidas que parecen buenas y no lo son. */
  trampas: string[];
  /** Por cada jugada legal: valor para quien mueve, en centipeones, y mejor respuesta. */
  jugadas: Record<string, [valor: number, respuesta: string | null]>;
  /** Lo mejor que haría el rival si le tocara otra vez, y su valor para él. */
  amenaza: [jugada: string, valor: number];
}

export type Pool = 'practica' | 'examen' | 'repaso';
export type PositionSet = Record<Pool, TrainingPosition[]>;

/** Posición de la práctica guiada: tres piezas rivales que se clasifican y una captura gratis. */
export interface GuidedPosition {
  fen: string;
  mejor: string;
}

export type Lote = 'salvar' | 'amenaza' | 'responde' | 'evaluar' | 'rutina' | 'mate1' | 'apoyo' | 'pasillo' | 'mate2' | 'defender' | 'temprano';

/** Posición real de Lichess para las lecciones de seguridad y de mates. La genera `scripts/importa-reales.ts`. */
export interface Real {
  id: string;
  /** Posición antes de `previa`, si existe; si no, la que se pregunta. */
  fen: string;
  previa?: string;
  /** Grupo dentro de la lección: tipo de respuesta, pieza que da mate, etcétera. */
  t: string;
  /** Pieza o casilla de la que habla la pregunta. */
  s?: string;
  /** Por cada jugada legal: valor para quien mueve, en centipeones, y mejor respuesta. */
  j?: Record<string, [valor: number, respuesta: string | null]>;
  /** Respuestas del rival casi igual de buenas que la mejor, solo para las jugadas aceptadas. */
  r?: Record<string, string[]>;
  /** Lo que haría el rival si le tocara otra vez: jugadas casi iguales, y su valor para él. */
  a?: [jugadas: string[], valor: number];
}
