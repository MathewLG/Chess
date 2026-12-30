export type Color = 'blancas' | 'negras';

/** Afirmación verificable sobre un ejemplo. Ninguna se escribe solo como prosa. */
export type Claim =
  | { tipo: 'color-casilla'; casilla: string; color: 'clara' | 'oscura' }
  | { tipo: 'turno'; de: Color }
  | { tipo: 'destinos'; desde: string; a: string[] }
  | { tipo: 'num-destinos'; desde: string; n: number }
  | { tipo: 'legal'; jugadas: string[] }
  | { tipo: 'ilegal'; jugadas: string[] }
  | { tipo: 'estado'; es: 'jaque' | 'mate' | 'ahogado' | 'insuficiente' }
  | { tipo: 'san'; jugada: string; es: string }
  | { tipo: 'atacantes'; casilla: string; de: Color; n: number }
  | { tipo: 'linea'; jugadas: string[]; termina?: 'mate' | 'ahogado' | 'sigue'; balance?: number; repeticiones?: number }
  | { tipo: 'mates-en-1'; jugadas: string[] }
  | { tipo: 'amenaza-mate'; jugadas: string[] }
  | { tipo: 'evita-mate'; jugada: string }
  | { tipo: 'mejor-unica'; jugada: string }
  | { tipo: 'favorece'; a: Color | 'nadie' }
  | { tipo: 'mate-forzado'; maximo: number };

export interface Concept {
  id: string;
  termino: string;
  /** Expresión regular que reconoce el término en los textos. */
  patron: string;
  definicion: string;
}

export interface Example {
  /** Sin FEN: el ejemplo usa el tablero vacío. */
  fen?: string;
  texto: string;
  afirma: Claim[];
}

export type ErrorClass =
  | 'regla'
  | 'amenaza-no-vista'
  | 'candidata-omitida'
  | 'calculo-incompleto'
  | 'mala-evaluacion'
  | 'concepto-faltante';

export interface TypicalError {
  texto: string;
  clase: ErrorClass;
  repasar?: string;
}

export interface Exercise {
  texto: string;
  /** `torneo`: posiciones tomadas de partidas de torneo. `mini-partida`: pocas piezas y una meta concreta. `partida`: ajedrez completo. */
  fuente: 'generador' | 'lichess' | 'torneo' | 'propio' | 'mini-partida' | 'partida';
  porque?: true;
}

/** Pasos del método de pensamiento. Atraviesan todas las etapas y se miden por separado. */
export type ThinkingStep = 'observar' | 'evaluar' | 'candidatas' | 'calcular' | 'decidir' | 'revisar';

interface Base {
  id: string;
  etapa: number;
  titulo: string;
  objetivo: string;
  prerequisitos: string[];
  /** Pasos del método que esta habilidad entrena de forma explícita. */
  piensa?: ThinkingStep[];
}

export interface DetailedSkill extends Base {
  nivel: 'detalle';
  ensena: Concept[];
  explicacion: string[];
  ejemplos: Example[];
  errores: TypicalError[];
  ejercicios: Exercise[];
  dominio: string;
}

export interface MapSkill extends Base {
  nivel: 'mapa';
  ensena: Omit<Concept, 'definicion'>[];
}

export type Skill = DetailedSkill | MapSkill;
