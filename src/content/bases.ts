import { reglas } from '../curriculum/stages/01-reglas.ts';
import { seguridad } from '../curriculum/stages/02-seguridad.ts';
import type { DetailedSkill } from '../curriculum/types.ts';

const all = [...reglas, ...seguridad] as DetailedSkill[];
const find = (id: string) => {
  const skill = all.find((s) => s.id === id);
  if (!skill) throw new Error(`Falta la habilidad ${id}`);
  return skill;
};

export interface Basic {
  id: string;
  titulo: string;
  parrafos: string[];
  /** Con `desde`, el tablero señala la pieza y marca con puntos todos sus destinos legales. */
  tablero?: { fen: string; desde?: string; texto: string };
}

const section = (id: string, tablero?: { ejemplo: number; desde?: string; texto: string }): Basic => {
  const skill = find(id);
  return {
    id,
    titulo: skill.titulo,
    parrafos: skill.explicacion,
    ...(tablero ? { tablero: { fen: skill.ejemplos[tablero.ejemplo]!.fen!, texto: tablero.texto, ...(tablero.desde ? { desde: tablero.desde } : {}) } } : {}),
  };
};

/** Resumen de las habilidades previas que usa «Capturar lo que está colgado». No sustituye sus lecciones. */
export const bases: Basic[] = [
  {
    id: 'tablero',
    titulo: 'El tablero',
    parrafos: [
      'Cada cuadro es una casilla. Hay 64, claras y oscuras.',
      'Una fila es una línea horizontal de ocho casillas. Una columna es una línea vertical de ocho.',
      'Una diagonal es una línea inclinada de casillas del mismo color que se tocan por las esquinas.',
    ],
  },
  section('bandos'),
  section('rey', { ejemplo: 0, desde: 'e3', texto: 'Los puntos marcan a dónde puede ir el rey blanco.' }),
  section('torre', { ejemplo: 0, desde: 'd4', texto: 'Los puntos marcan a dónde puede ir la torre.' }),
  section('alfil', { ejemplo: 0, desde: 'd4', texto: 'Los puntos marcan a dónde puede ir el alfil.' }),
  section('dama', { ejemplo: 0, desde: 'd4', texto: 'Los puntos marcan a dónde puede ir la dama.' }),
  section('caballo', { ejemplo: 0, desde: 'd4', texto: 'Los puntos marcan los ocho saltos del caballo.' }),
  section('captura', { ejemplo: 0, desde: 'd1', texto: 'La torre blanca puede capturar la torre negra. No puede pasar de largo.' }),
  section('peon', { ejemplo: 1, desde: 'e4', texto: 'Este peón tiene otro enfrente y no puede avanzar. Su única jugada es capturar la torre en diagonal.' }),
  section('coronacion'),
  section('jaque', { ejemplo: 0, texto: 'La torre blanca ataca al rey negro. Es jaque.' }),
  section('jaque-mate', { ejemplo: 0, texto: 'La torre da jaque y el rey negro no tiene salida. Es jaque mate.' }),
  section('valor'),
];
