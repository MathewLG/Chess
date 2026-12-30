import { parseSquare } from 'chessops/util';
import { load } from '../rules/position.ts';
import { arma, distancia, elige, esEsquina, esOrilla, intenta, reparte, SQUARES, type Letra } from '../tareas/azar.ts';
import { camino, destinos, destinosDe, ruta, sinContacto } from '../tareas/generadores/mover.ts';
import type { Azar, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import type { Leccion } from './types.ts';

const tareas = { destinos, ruta };
type Turno = 'w' | 'b';
const lado = (azar: Azar): Turno => elige(azar, ['w', 'b']);
const con = (letter: string, turn: Turno) => (turn === 'w' ? letter.toUpperCase() : letter.toLowerCase());
type Zona = 'centro' | 'orilla' | 'esquina' | 'cualquiera';
const zona: Record<Zona, (s: string) => boolean> = {
  centro: (s) => !esOrilla(s),
  orilla: (s) => esOrilla(s) && !esEsquina(s),
  esquina: esEsquina,
  cualquiera: () => true,
};

/**
 * Una pieza con piezas propias que pueden estorbarle. El rey rival queda fuera de su alcance: capturar
 * y dar jaque todavía no se enseñan.
 */
const coloca = (azar: Azar, letter: Letra, where: Zona, mates: string[]): { fen: string; square: string } | undefined => {
  const turn = lado(azar);
  const square = elige(azar, SQUARES.filter(zona[where]));
  const rest = letter === 'K' ? [con('k', turn === 'w' ? 'b' : 'w')] : [con('K', turn), con('k', turn === 'w' ? 'b' : 'w'), ...mates.map((m) => con(m, turn))];
  const pieces = reparte(azar, rest, { [square]: con(letter, turn) });
  const kings = Object.entries(pieces).filter(([, l]) => l.toLowerCase() === 'k').map(([s]) => s);
  if (distancia(kings[0]!, kings[1]!) < 3) return undefined;
  const fen = arma(pieces, turn);
  return fen && sinContacto(fen) ? { fen, square } : undefined;
};

interface Opciones { mates?: string[]; estorbo?: boolean }
const nuevoDestinos = (letter: Letra, where: Zona, { mates = [], estorbo }: Opciones = {}): Ranura => intenta((azar) => {
  const made = coloca(azar, letter, where, mates);
  if (!made) return undefined;
  const pos = load(made.fen);
  const found = destinosDe(pos, made.square);
  // Sin las piezas propias que estorban, ¿tendría más destinos?
  const own = [...pos.board[pos.turn]].filter((s) => s !== parseSquare(made.square) && !pos.board.king.has(s));
  const king = [...pos.board[pos.turn].intersect(pos.board.king)][0]!;
  const alone = pos.clone();
  for (const s of own) alone.board.take(s);
  const blocked = letter !== 'K' && (found.length < destinosDe(alone, made.square).length || lineaCon(made.square, king, letter));
  if (estorbo !== undefined && blocked !== estorbo) return undefined;
  return found.length > 0 ? `destinos|${made.fen}|${made.square}` : undefined;
}, 3000);

/** El rey propio está en una línea de la pieza, y por eso le cierra el paso. */
const lineaCon = (from: string, king: number, letter: Letra) => {
  const [df, dr] = [Math.abs(from.charCodeAt(0) - 97 - (king % 8)), Math.abs(Number(from[1]) - 1 - Math.floor(king / 8))];
  return (letter !== 'B' && (df === 0 || dr === 0)) || (letter !== 'R' && df === dr);
};

const nuevaRuta = (letter: Letra, n: number, mates: string[] = []): Ranura => intenta((azar) => {
  const made = coloca(azar, letter, 'cualquiera', mates);
  if (!made) return undefined;
  const pos = load(made.fen);
  const goal = elige(azar, SQUARES.filter((s) => !pos.board.get(parseSquare(s)!)));
  const path = camino(pos, made.square, (s) => s === goal, n);
  if (path?.length !== n) return undefined;
  // El camino no pasa junto al rey rival, para que ninguna casilla esté prohibida sin explicación.
  const rival = [...pos.board.king.diff(pos.board[pos.turn])][0]!;
  const far = String.fromCharCode(97 + (rival % 8)) + (Math.floor(rival / 8) + 1);
  if (letter === 'K' && distancia(made.square, far) < n + 2) return undefined;
  return `ruta|${made.fen}|${made.square}|${goal}`;
}, 3000);

const imposible: Ranura = intenta((azar) => {
  const made = coloca(azar, 'B', 'cualquiera', ['R']);
  if (!made) return undefined;
  const pos = load(made.fen);
  const goal = elige(azar, SQUARES.filter((s) => !pos.board.get(parseSquare(s)!)));
  const other = (s: string) => (s.charCodeAt(0) + Number(s[1])) % 2;
  return other(goal) !== other(made.square) ? `ruta|${made.fen}|${made.square}|${goal}` : undefined;
}, 3000);

const REY = '8/8/2k5/8/8/4K3/8/8 w - - 0 1';
export const rey: Leccion = {
  id: 'rey',
  tareas,
  pasos: [
    idea('Concepto', 'El rey avanza una casilla', ['El rey es la pieza que lleva una cruz arriba. Se mueve una sola casilla: hacia adelante, hacia atrás, a los lados o en diagonal.', 'Desde el centro tiene ocho casillas para elegir. Son las que tienen círculo.'], { fen: REY, foco: 'e3', destinos: ['d2', 'e2', 'f2', 'd3', 'f3', 'd4', 'e4', 'f4'] }),
    haz('destinos|8/1k6/8/8/3K4/8/8/8 w - - 0 1|d4'),
    idea('Contraste', 'En la orilla tiene menos', ['El tablero se acaba, así que el rey pierde opciones. En una esquina le quedan tres casillas.', 'Cada bando tiene un rey y siempre está en el tablero. Toda la partida gira alrededor de él; pronto verás por qué.'], { fen: '8/8/2k5/8/8/8/8/7K w - - 0 1', foco: 'h1', destinos: ['g1', 'g2', 'h2'] }),
    haz('destinos|k7/8/8/8/7K/8/8/8 w - - 0 1|h4'),
    idea('Ejemplo', 'La diagonal también acorta camino', ['Para ir de b2 a d4, el rey tarda dos jugadas si avanza en diagonal. Si fuera recto, tardaría cuatro.', 'Las flechas muestran el camino corto.'], { fen: '7k/8/8/8/8/8/1K6/8 w - - 0 1', destinos: ['d4'], flechas: [{ desde: 'b2', hasta: 'c3', papel: 'ataca', numero: 1 }, { desde: 'c3', hasta: 'd4', papel: 'ataca', numero: 2 }] }),
    haz('ruta|7k/8/8/8/8/8/8/2K5 w - - 0 1|c1|f3'),
  ],
  bloques: {
    propia: [nuevoDestinos('K', 'centro'), nuevoDestinos('K', 'orilla'), nuevaRuta('K', 2), nuevoDestinos('K', 'esquina'), nuevaRuta('K', 3), nuevoDestinos('K', 'orilla')],
    examen: [nuevoDestinos('K', 'orilla'), nuevoDestinos('K', 'centro'), nuevoDestinos('K', 'esquina'), nuevaRuta('K', 3), nuevoDestinos('K', 'orilla'), nuevoDestinos('K', 'centro')],
    repaso: [nuevoDestinos('K', 'orilla'), nuevaRuta('K', 3), nuevoDestinos('K', 'esquina')],
  },
  reglas: reglas([6, 5], [6, 5], [3, 2]),
};

export const torre: Leccion = {
  id: 'torre',
  tareas,
  pasos: [
    idea('Concepto', 'La torre va recto', ['La torre se mueve por su fila o por su columna, tantas casillas como quiera. Nunca va en diagonal.', 'Con el camino libre siempre tiene 14 destinos, esté donde esté.'], { fen: '7k/8/8/8/3R4/8/8/K7 w - - 0 1', foco: 'd4', destinos: ['a4', 'b4', 'c4', 'e4', 'f4', 'g4', 'h4', 'd1', 'd2', 'd3', 'd5', 'd6', 'd7', 'd8'] }),
    haz('destinos|8/7k/8/8/8/2R5/8/K7 w - - 0 1|c3'),
    idea('Contraste', 'No salta', ['Si una pieza de su bando está en el camino, la torre se detiene en la casilla anterior.', 'Aquí el rey de d2 le cierra el paso: hacia abajo solo llega a d3. Hacia los otros lados sigue libre.'], { fen: '7k/8/8/8/3R4/8/3K4/8 w - - 0 1', foco: 'd4', destinos: ['a4', 'b4', 'c4', 'e4', 'f4', 'g4', 'h4', 'd3', 'd5', 'd6', 'd7', 'd8'] }),
    haz('destinos|7k/8/8/1K2R3/8/8/8/8 w - - 0 1|e5'),
    idea('Ejemplo', 'Rodear un obstáculo', ['El rey de b4 le cierra la columna, pero la fila 1 está libre. Para ir a f5 bastan dos jugadas rectas.', 'Primero hasta la columna de la meta y después hasta su fila. Si un camino está cerrado, prueba el otro orden.'], { fen: '7k/8/8/8/1K6/8/8/1R6 w - - 0 1', foco: 'b1', destinos: ['f5'], flechas: [{ desde: 'b1', hasta: 'f1', papel: 'ataca', numero: 1 }, { desde: 'f1', hasta: 'f5', papel: 'ataca', numero: 2 }] }),
    haz('ruta|7k/8/8/8/8/K7/8/R7 w - - 0 1|a1|d6'),
  ],
  bloques: {
    propia: [nuevoDestinos('R', 'centro', { mates: ['R'], estorbo: false }), nuevoDestinos('R', 'cualquiera', { mates: ['R'], estorbo: true }), nuevaRuta('R', 2, ['R', 'R']), nuevoDestinos('R', 'centro', { mates: ['R', 'R'], estorbo: true }), nuevaRuta('R', 2, ['R', 'R']), nuevoDestinos('R', 'orilla', { mates: ['R'], estorbo: true })],
    examen: [nuevoDestinos('R', 'cualquiera', { mates: ['R', 'R'], estorbo: true }), nuevoDestinos('R', 'orilla', { mates: ['R'], estorbo: false }), nuevoDestinos('R', 'centro', { mates: ['R', 'R'], estorbo: true }), nuevaRuta('R', 2, ['R', 'R']), nuevoDestinos('R', 'esquina', { mates: ['R'], estorbo: true }), nuevaRuta('R', 2, ['R', 'R'])],
    repaso: [nuevoDestinos('R', 'centro', { mates: ['R', 'R'], estorbo: true }), nuevaRuta('R', 2, ['R', 'R']), nuevoDestinos('R', 'orilla', { mates: ['R'], estorbo: true })],
  },
  reglas: reglas([6, 5], [6, 5], [3, 2]),
};

export const alfil: Leccion = {
  id: 'alfil',
  tareas,
  pasos: [
    idea('Concepto', 'El alfil va en diagonal', ['El alfil es la pieza de punta redonda con una ranura. Recorre las diagonales tantas casillas como quiera, y nunca va recto.', 'Desde d4 tiene 13 destinos.'], { fen: '8/7k/8/8/3B4/8/8/7K w - - 0 1', foco: 'd4', destinos: ['a1', 'b2', 'c3', 'e5', 'f6', 'g7', 'h8', 'a7', 'b6', 'c5', 'e3', 'f2', 'g1'] }),
    haz('destinos|7k/8/8/2B5/8/8/8/7K w - - 0 1|c5'),
    idea('Contraste', 'Tampoco salta', ['Igual que la torre, se detiene antes de una pieza de su bando.', 'La torre de f6 le cierra esa diagonal: el alfil solo llega a e5.'], { fen: '8/7k/5R2/8/3B4/8/8/7K w - - 0 1', foco: 'd4', destinos: ['a1', 'b2', 'c3', 'e5', 'a7', 'b6', 'c5', 'e3', 'f2', 'g1'] }),
    haz('destinos|7k/8/8/8/2R5/3B4/8/7K w - - 0 1|d3'),
    idea('Concepto', 'Nunca cambia de color', ['Todas las casillas de una diagonal son del mismo color. Por eso un alfil que empieza en casilla oscura solo pisa casillas oscuras en toda la partida.', 'Este no puede llegar jamás a d5, la casilla marcada, aunque la tiene enfrente.'], { fen: '8/7k/8/8/3B4/8/8/7K w - - 0 1', foco: 'd5' }),
    haz('ruta|7k/8/8/8/8/8/3B4/7K w - - 0 1|d2|e6'),
    haz('ruta|k7/8/8/8/8/8/3B4/7K w - - 0 1|d2|f8'),
  ],
  bloques: {
    propia: [nuevoDestinos('B', 'centro', { mates: ['R'], estorbo: false }), nuevoDestinos('B', 'centro', { mates: ['R', 'R'], estorbo: true }), imposible, nuevaRuta('B', 2, ['R']), nuevoDestinos('B', 'orilla', { mates: ['R', 'R'], estorbo: true }), nuevaRuta('B', 2, ['R'])],
    examen: [nuevoDestinos('B', 'cualquiera', { mates: ['R', 'R'], estorbo: true }), imposible, nuevaRuta('B', 2, ['R']), nuevoDestinos('B', 'centro', { mates: ['R'], estorbo: true }), nuevaRuta('B', 2, ['R']), imposible],
    repaso: [nuevoDestinos('B', 'centro', { mates: ['R', 'R'], estorbo: true }), imposible, nuevaRuta('B', 2, ['R'])],
  },
  reglas: reglas([6, 5], [6, 5], [3, 2]),
};

export const dama: Leccion = {
  id: 'dama',
  tareas,
  pasos: [
    idea('Concepto', 'La dama: torre y alfil a la vez', ['La dama es la pieza de las cinco puntas. Se mueve recto como torre o en diagonal como alfil, tantas casillas como quiera.', 'Desde d4 alcanza 27 casillas. También la oirás llamar reina; aquí usamos dama.'], { fen: '8/7k/8/8/3Q4/8/8/7K w - - 0 1', foco: 'd4', destinos: ['a4', 'b4', 'c4', 'e4', 'f4', 'g4', 'h4', 'd1', 'd2', 'd3', 'd5', 'd6', 'd7', 'd8', 'a1', 'b2', 'c3', 'e5', 'f6', 'g7', 'h8', 'a7', 'b6', 'c5', 'e3', 'f2', 'g1'] }),
    haz('destinos|8/2k5/8/8/8/8/8/K6Q w - - 0 1|h1'),
    idea('Contraste', 'Una dirección por jugada', ['La dama no dobla. En cada jugada elige una de las ocho direcciones y sigue derecho hasta donde quiera, sin saltar.', 'Para llegar a una casilla que no está en ninguna de sus líneas necesita dos jugadas.'], { fen: '7k/8/8/8/8/8/3Q4/K7 w - - 0 1', foco: 'd2', destinos: ['e4'], flechas: [{ desde: 'd2', hasta: 'e2', papel: 'ataca', numero: 1 }, { desde: 'e2', hasta: 'e4', papel: 'ataca', numero: 2 }] }),
    haz('ruta|7k/8/8/8/8/8/8/KQ6 w - - 0 1|b1|c4'),
  ],
  bloques: {
    propia: [nuevoDestinos('Q', 'esquina', { mates: ['R'] }), nuevoDestinos('Q', 'orilla', { mates: ['R', 'B'], estorbo: true }), nuevaRuta('Q', 2, ['R', 'B']), nuevoDestinos('Q', 'centro', { mates: ['R', 'B', 'R'], estorbo: true }), nuevaRuta('Q', 2, ['R', 'B'])],
    examen: [nuevoDestinos('Q', 'orilla', { mates: ['R', 'B'], estorbo: true }), nuevaRuta('Q', 2, ['R', 'B']), nuevoDestinos('Q', 'centro', { mates: ['R', 'B', 'R'], estorbo: true }), nuevoDestinos('Q', 'esquina', { mates: ['R'] }), nuevaRuta('Q', 2, ['R', 'B']), nuevoDestinos('Q', 'cualquiera', { mates: ['R', 'B', 'B'], estorbo: true })],
    repaso: [nuevoDestinos('Q', 'centro', { mates: ['R', 'B', 'R'], estorbo: true }), nuevaRuta('Q', 2, ['R', 'B']), nuevoDestinos('Q', 'orilla', { mates: ['R', 'B'], estorbo: true })],
  },
  reglas: reglas([5, 4], [6, 5], [3, 2]),
};

export const caballo: Leccion = {
  id: 'caballo',
  tareas,
  pasos: [
    idea('Concepto', 'El caballo salta en L', ['El caballo avanza dos casillas en línea recta y una hacia un lado, todo en una sola jugada. El dibujo de ese camino parece una L.', 'Desde d4 tiene ocho saltos. Fíjate: d4 es oscura y todas las de llegada son claras. Cada salto cambia de color.'], { fen: '7k/8/8/8/3N4/8/8/K7 w - - 0 1', foco: 'd4', destinos: ['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5'] }),
    haz('destinos|7k/8/8/4N3/8/8/8/K7 w - - 0 1|e5'),
    idea('Contraste', 'Es la única pieza que salta', ['Las piezas del camino no le importan. Solo cuenta la casilla donde cae, que no puede tener una pieza de su bando.', 'Este caballo está encerrado en la esquina y aun así puede ir a b3 y a c2.'], { fen: '7k/8/8/8/8/8/RR6/NK6 w - - 0 1', foco: 'a1', destinos: ['b3', 'c2'] }),
    haz('destinos|7k/8/8/8/8/2R5/3R4/K3N3 w - - 0 1|e1'),
    idea('Ejemplo', 'Llegar en dos saltos', ['Para llegar a una casilla lejana, empieza por el final: ¿desde qué casillas se salta a la meta? Luego busca cuál de ellas alcanzas en un salto.', 'De b1 a e4 no se llega en uno. Pasando por d2 o por c3 bastan dos.'], { fen: '7k/8/8/8/8/8/8/KN6 w - - 0 1', foco: 'b1', destinos: ['e4'], flechas: [{ desde: 'b1', hasta: 'c3', papel: 'ataca', numero: 1 }, { desde: 'c3', hasta: 'e4', papel: 'ataca', numero: 2 }] }),
    haz('ruta|7k/8/8/8/8/8/8/K5N1 w - - 0 1|g1|e5'),
  ],
  bloques: {
    propia: [nuevoDestinos('N', 'centro', { mates: ['R'] }), nuevoDestinos('N', 'orilla', { mates: ['R', 'R'] }), nuevaRuta('N', 2), nuevoDestinos('N', 'esquina', { mates: ['R', 'R'] }), nuevaRuta('N', 2, ['R']), nuevoDestinos('N', 'centro', { mates: ['R', 'R', 'R'] })],
    examen: [nuevoDestinos('N', 'orilla', { mates: ['R', 'R'] }), nuevaRuta('N', 2, ['R']), nuevoDestinos('N', 'centro', { mates: ['R', 'R', 'R'] }), nuevoDestinos('N', 'esquina', { mates: ['R', 'R'] }), nuevaRuta('N', 2, ['R']), nuevoDestinos('N', 'orilla', { mates: ['R', 'R', 'R'] }), nuevoDestinos('N', 'centro', { mates: ['R', 'R'] })],
    repaso: [nuevoDestinos('N', 'centro', { mates: ['R', 'R'] }), nuevaRuta('N', 2, ['R']), nuevoDestinos('N', 'orilla', { mates: ['R'] })],
  },
  reglas: reglas([6, 5], [7, 6], [3, 2]),
};
