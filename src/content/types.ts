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

export type Lote = 'salvar' | 'amenaza' | 'responde' | 'evaluar' | 'rutina' | 'mate1' | 'apoyo' | 'pasillo' | 'mate2' | 'defender' | 'temprano' | Avanzado | Final | Posicional | 'repertorio';
/** Etapas 4 a 11. Los genera `scripts/importa-avanzadas.ts`. */
export type Avanzado =
  | 'horquilla' | 'clavada' | 'enfilada' | 'descubierto' | 'defensor' | 'atrapada' | 'sacrificio' | 'combinacion'
  | 'refuta' | 'quieta' | 'intermedia' | 'compara' | 'ramas' | 'largo' | 'tranquila' | 'reyactivo' | 'simplifica' | 'castiga' | 'ataque' | 'defensa' | Ampliado;
/** Lecciones que amplían las etapas 4, 6, 7 y 9. */
export type Ampliado =
  | 'atraccion' | 'interferencia' | 'despeje' | 'rayosx' | 'corona'
  | 'coz' | 'torrealfil' | 'torrecaballo' | 'alfiles' | 'damasola' | 'septima'
  | 'peondebil' | 'reycentro' | 'enroquecorto' | 'enroquelargo'
  | 'finpeones' | 'fintorres' | 'finalfiles' | 'fincaballos' | 'findamas';
/** Finales con resultado exacto. Los genera `scripts/genera-tablas.ts`. */
export type Final = 'finalpeon' | 'carrera' | 'zugzwang' | 'torre' | 'menores';
/** Repertorio propio comprobado con Stockfish. Lo genera `scripts/genera-repertorio.ts`. */

/** Posiciones de partidas de torneo (CC BY-SA 4.0). Los genera `scripts/importa-partidas.ts`. */
export type Posicional =
  | 'desarrollo' | 'centro' | 'reyseguro' | 'factores' | 'peorpieza' | 'columnas' | 'debiles' | 'menor' | 'cambios' | 'prevenir' | 'estructura' | 'rupturas' | 'tipicas' | 'criticos' | 'compensa' | 'reloj' | 'incierto' | 'transforma' | 'modelo';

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
  /** Solución completa: jugadas propias y respuestas del rival, alternadas. */
  l?: string[];
  /** De qué partida sale: blancas, negras, torneo y dirección. Sin nombres cuando la posición enseña un error. */
  f?: [blancas: string, negras: string, torneo: string, url: string];
  /** Datos propios de una lección, explicados junto a su constructor. */
  q?: string[];
}
