import type { Arrow } from '../analysis/diagnosis.ts';
import type { ErrorClass } from '../curriculum/types.ts';
import type { Notation } from '../rules/names.ts';

/** Lo que se dibuja en el tablero además de las piezas. */
export interface Vista {
  fen: string;
  orientacion?: 'white' | 'black';
  /** Muestra u oculta letras y números. Sin valor, depende de lo que ya se enseñó. */
  coordenadas?: boolean;
  /** Jugadas que se ven antes de preguntar. `fen` es la posición anterior a ellas. */
  previa?: string[];
  foco?: string | undefined;
  destinos?: string[];
  flechas?: Arrow[];
  ultima?: string | undefined;
  /** No resalta al rey en jaque: es justo lo que se pregunta. */
  ocultaJaque?: boolean;
}

/** La respuesta es siempre una lista de textos: casillas, jugadas o el id de una opción. */
export type Respuesta = string[];

export type Accion =
  /** Tocar una casilla, o marcar varias y comprobar. */
  | { tipo: 'casillas'; varias: boolean; ninguna?: string }
  | { tipo: 'opcion'; opciones: { id: string; texto: string }[] }
  /** Decir el nombre de una casilla: letra y número. */
  | { tipo: 'nombre' }
  /** Hacer una jugada. `ninguna` es el texto del botón para decir que no hay. */
  | { tipo: 'jugada'; ninguna?: string }
  /** Varias jugadas seguidas de la misma pieza o bando, sin que el rival juegue. */
  | { tipo: 'ruta'; jugadas: number; llego: (hechas: string[]) => boolean; ninguna?: string }
  /** Encontrar todas las jugadas legales, una por una. */
  | { tipo: 'todas'; ninguna: string }
  /** Varias jugadas con respuesta del rival. `responde` devuelve su jugada o `null` si terminó. */
  | { tipo: 'linea'; responde: (hechas: string[]) => string | null }
  /** Partida o mini-partida contra Stockfish. */
  | { tipo: 'partida'; meta: Meta };

/** Condiciones de una mini-partida. La respuesta guardada es `['ganada']` o `['no-ganada']`. */
export interface Meta {
  bando: 'white' | 'black';
  /** Jugadas propias permitidas. */
  maximo?: number;
  gana: 'mate' | 'corona' | 'captura-peones' | 'ventaja-3' | 'terminar' | 'sin-mate';
  nivel: number;
}

/** Resultado de una respuesta. El texto no revela la solución: puede verse antes de otro intento. */
export interface Juicio {
  bien: boolean;
  /** Título propio, en lugar de «Bien» o «La solución». */
  titulo?: string;
  texto: string;
  vista?: Partial<Vista>;
  /** Casillas que se marcaron de más y casillas que faltaron. */
  sobran?: string[];
  clase?: ErrorClass;
  /** Habilidad anterior que explica el error. */
  repasar?: string;
}

export interface Razon {
  pregunta: string;
  opciones: { id: string; texto: string }[];
  correcta: string;
  explica: string;
}

/** Se pregunta después de la jugada: ¿qué contestará el rival? */
export interface Prevision {
  correctas: string[];
  explica: string;
}

export interface Tarea {
  id: string;
  titulo: string;
  texto: string;
  vista: Vista;
  accion: Accion;
  revisa: (r: Respuesta) => Juicio;
  /** Una respuesta correcta. Las pruebas comprueban que `revisa` la acepte. */
  correcta: Respuesta;
  solucion: { texto: string; vista?: Partial<Vista> };
  /** Ayuda opcional en la práctica. Usarla quita el acierto propio. */
  pista?: string;
  /** Había una opción que parecía buena y no lo era. */
  engano?: boolean;
  razon?: Razon;
  prevision?: (r: Respuesta) => Prevision | undefined;
}

export type Azar = () => number;
/** Crea el identificador de una tarea nueva. Devuelve `undefined` si esta vez no salió ninguna. */
export type Ranura = (azar: Azar) => string | undefined;
export type Constructor = (partes: string[], id: string, notacion: Notation) => Tarea;
