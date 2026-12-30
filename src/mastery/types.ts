import type { Card } from 'ts-fsrs';
import type { ErrorClass } from '../curriculum/types.ts';

export type Step = 'intento' | 'concepto' | 'ejemplo' | 'contraste' | 'guiada' | 'propia' | 'examen';
export type BlockKind = 'propia' | 'examen' | 'repaso';
export type SkillState = 'nueva' | 'en-progreso' | 'aprobada' | 'consolidada' | 'necesita-repaso';

/** Primer intento de una posición. Los siguientes sirven para aprender y no se guardan aquí. */
export interface Attempt {
  id: string;
  correcta: boolean;
  /** Falso si la posición ya se había mostrado antes. */
  nueva: boolean;
  ayuda: boolean;
  /** Había una captura que parecía buena y no lo era. */
  engano: boolean;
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
