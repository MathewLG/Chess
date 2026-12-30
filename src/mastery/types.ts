import type { Card } from 'ts-fsrs';
import type { ErrorClass } from '../curriculum/types.ts';

/** Lugar dentro de la habilidad: número de pantalla de la lección, práctica o examen. */
export type Step = number | 'propia' | 'examen';
export type BlockKind = 'propia' | 'examen' | 'repaso';
export type SkillState = 'nueva' | 'en-progreso' | 'aprobada' | 'consolidada' | 'necesita-repaso';

/** Cuántas posiciones trae un bloque y cuántas hay que acertar. */
export interface BlockRule {
  total: number;
  aciertos: number;
  /** Mínimo de posiciones con una opción que parece buena y no lo es. */
  enganos?: number;
  /** Mínimo de posiciones en las que se anticipó la respuesta del rival. */
  previstas?: number;
}
export type SkillRules = Record<BlockKind, BlockRule>;

/** Primer intento de una posición. Los siguientes sirven para aprender y no se guardan aquí. */
export interface Attempt {
  id: string;
  correcta: boolean;
  /** Falso si la posición ya se había mostrado antes. */
  nueva: boolean;
  ayuda: boolean;
  /** Había una captura que parecía buena y no lo era. */
  engano: boolean;
  /** Se preguntó qué respondería el rival y la respuesta fue correcta. */
  prevista?: true;
  clase?: ErrorClass | 'sin-clasificar';
  /** El usuario indicó que el diagnóstico no describe lo que pensó. */
  descartado?: true;
}

export interface Block {
  tipo: BlockKind;
  ids: string[];
  /** Posiciones del bloque que ya se conocían al abrirlo. */
  repetidas: string[];
  intentos: Attempt[];
}

export interface Review {
  dia: string;
  bien: boolean;
}

export interface Progress {
  /** Sin paso, la lección no ha empezado. */
  paso?: Step;
  bloque?: Block;
  /** Último bloque terminado, para mostrar su resultado. */
  ultimo?: Block;
  aprobadaEl?: string;
  tarjeta?: Card;
  repasos: Review[];
}
