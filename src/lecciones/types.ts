import type { BlockKind, SkillRules } from '../mastery/types.ts';
import type { Constructor, Ranura, Vista } from '../tareas/types.ts';

/** Una idea sobre el tablero. Siempre le sigue algo que hacer. */
export interface Idea {
  tipo: 'idea';
  rotulo: string;
  titulo: string;
  texto: string[];
  tablero: Vista;
}
/** Un ejercicio guiado: se puede repetir y no se califica. */
export interface Haz {
  tipo: 'haz';
  rotulo: string;
  tarea: string;
}
export type Paso = Idea | Haz;

export interface Leccion {
  id: string;
  pasos: Paso[];
  /** Una ranura por posición del bloque. */
  bloques: Record<BlockKind, Ranura[]>;
  reglas: SkillRules;
  /** Constructores de las tareas de esta lección, por el primer campo del identificador. */
  tareas: Record<string, Constructor>;
  /** Contenido que llega aparte porque pesa. */
  datos?: () => Promise<unknown>;
  /**
   * El conjunto completo es pequeño y dominarlo es la meta (64 casillas, por ejemplo).
   * Al agotarse, las que se vieron hace más tiempo vuelven a contar como nuevas.
   */
  finito?: true;
}
