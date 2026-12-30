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
