import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import { load, loadLoose } from '../rules/position.ts';
import { arma, distancia, elige, entre, FILES, intenta, reparte } from '../tareas/azar.ts';
import { destinos, destinosDe } from '../tareas/generadores/mover.ts';
import type { Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import type { Leccion } from './types.ts';

const conCaptura = (pos: Chess) => [...pos.board.pieces(pos.turn, 'pawn')].filter((s) => pos.dests(s).intersects(pos.board.occupied)).map(makeSquare);

/** `captor|fen`: tocar el único peón que puede capturar. */
const captor: Constructor = ([fen], id) => {
  const pos = load(fen!);
  const [right] = conCaptura(pos) as [string];
  const target = destinosDe(pos, right).filter((s) => pos.board.get(parseSquare(s)!));
  return {
    id,
    titulo: '¿Qué peón puede capturar?',
    texto: `Juegan las ${pos.turn === 'white' ? 'blancas, que avanzan hacia arriba' : 'negras, que avanzan hacia abajo'}. Toca el único peón que puede capturar algo.`,
    vista: { fen: fen! },
    accion: { tipo: 'casillas', varias: false },
    revisa: ([s]) => {
      const piece = pos.board.get(parseSquare(s!)!);
      if (s === right) return { bien: true, texto: `Ese peón captura en ${target.join(' o en ')}: una casilla en diagonal hacia adelante.`, vista: { flechas: target.map((t) => ({ desde: right, hasta: t, papel: 'ataca' as const })) } };
      return { bien: false, clase: 'regla', texto: piece?.role !== 'pawn' || piece.color !== pos.turn ? 'Toca uno de tus peones.' : 'Ese no puede. Mira solo las dos casillas en diagonal hacia adelante; lo que está enfrente no se captura.' };
    },
    correcta: [right],
    solucion: { texto: `El peón de ${right} puede capturar en ${target.join(' o en ')}.`, vista: { flechas: target.map((t) => ({ desde: right, hasta: t, papel: 'ataca' as const })) } },
    pista: 'Descarta los peones que solo tienen una pieza justo enfrente.',
  };
};

type Caso = 'salida' | 'frenado' | 'captura' | 'bloqueado';
/** Un peón y su alrededor, armados según el caso. Las negras van en espejo. */
const nuevoPeon = (caso: Caso, turn: 'w' | 'b'): Ranura => intenta((azar) => {
  const [mine, theirs] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const up = turn === 'w' ? 1 : -1;
  const f = entre(azar, 0, 7);
  const r = caso === 'salida' ? (turn === 'w' ? 2 : 7) : turn === 'w' ? entre(azar, 3, 6) : entre(azar, 3, 6);
  const at = (df: number, dr: number) => (FILES[f + df] ? `${FILES[f + df]}${r + dr * up}` : undefined);
  const square = `${FILES[f]}${r}`;
  const pieces: Record<string, string> = { [square]: mine('p') };
  const put = (s: string | undefined, letter: string) => { if (s && !/[18]/.test(s)) pieces[s] = letter; };
  const any = () => elige(azar, ['n', 'b', 'r', 'p']);
  if (caso === 'frenado' || caso === 'bloqueado') put(at(0, 1), azar() < 0.6 ? theirs(any()) : mine(elige(azar, ['n', 'b'])));
  if (caso === 'captura' || caso === 'frenado') put(at(azar() < 0.5 ? 1 : -1, 1), theirs(any()));
  if (caso === 'captura' && azar() < 0.5) put(at(azar() < 0.5 ? 1 : -1, 1), theirs(any()));
  if (caso === 'salida' && azar() < 0.5) put(at(0, 2), theirs(any()));
  if (azar() < 0.5) put(at(azar() < 0.5 ? 1 : -1, 0), theirs('n'));
  const full = reparte(azar, [mine('k'), theirs('k')], pieces);
  const kings = Object.keys(full).filter((s) => full[s]!.toLowerCase() === 'k');
  if (distancia(kings[0]!, kings[1]!) < 3 || kings.some((k) => distancia(k, square) < 3)) return undefined;
  const fen = arma(full, turn);
  if (!fen || load(fen).isCheck()) return undefined;
  const pos = load(fen);
  const alone = loadLoose(fen).clone();
  alone.board.take(parseSquare(square)!);
  const n = destinosDe(pos, square).length;
  if (alone.isCheck() || (caso === 'bloqueado') !== (n === 0)) return undefined;
  return `destinos|${fen}|${square}`;
}, 3000);

const nuevoCaptor = (turn: 'w' | 'b'): Ranura => intenta((azar) => {
  const [mine, theirs] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const pieces: Record<string, string> = {};
  for (let i = 0; i < 4; i++) {
    const s = `${elige(azar, [...FILES])}${entre(azar, 3, 6)}`;
    pieces[s] = mine('p');
    const front = `${s[0]}${Number(s[1]) + (turn === 'w' ? 1 : -1)}`;
    if (azar() < 0.6 && !pieces[front]) pieces[front] = theirs(elige(azar, ['p', 'n', 'b', 'p']));
  }
  for (const s of Object.keys(pieces)) if (/[18]/.test(s)) return undefined;
  const fen = arma(reparte(azar, [mine('k'), theirs('k')], pieces), turn);
  if (!fen) return undefined;
  const pos = load(fen);
  const kings = [...pos.board.king].map(makeSquare);
  if (pos.isCheck() || distancia(kings[0]!, kings[1]!) < 3 || pos.board.pieces(pos.turn, 'pawn').size() < 3) return undefined;
  return conCaptura(pos).length === 1 ? `captor|${fen}` : undefined;
}, 4000);

export const peon: Leccion = {
  id: 'peon',
  tareas: { destinos, captor },
  pasos: [
    idea('Concepto', 'El peón avanza de frente', ['El peón es la pieza más pequeña y la más numerosa. Avanza una casilla hacia el lado del rival y nunca retrocede.', 'Solo desde su casilla de salida puede avanzar una o dos. La de los peones blancos es la fila 2.'], { fen: '7k/8/8/8/8/8/4P3/K7 w - - 0 1', foco: 'e2', destinos: ['e3', 'e4'] }),
    haz('destinos|7k/8/8/8/2P5/8/8/K7 w - - 0 1|c4'),
    idea('Contraste', 'Las negras avanzan al revés', ['Cada bando avanza hacia el otro. En este tablero, los peones negros bajan y su fila de salida es la 7.', 'Este peón negro puede ir a d6 o a d5.'], { fen: '7k/3p4/8/8/8/8/8/K7 b - - 0 1', foco: 'd7', destinos: ['d6', 'd5'] }),
    haz('destinos|7k/6p1/8/8/8/8/8/K7 b - - 0 1|g7'),
    idea('Concepto', 'Captura en diagonal', ['El peón es la única pieza que captura distinto de como se mueve: una casilla en diagonal hacia adelante, y solo si ahí hay una pieza rival.', 'Lo que tiene enfrente lo frena. El peón de e4 no puede avanzar ni capturar en e5; su única jugada es capturar la torre de d5.'], { fen: '7k/8/8/3rp3/4P3/8/8/K7 w - - 0 1', foco: 'e4', destinos: ['d5'] }),
    haz('destinos|7k/8/8/2n1b3/3P4/8/8/K7 w - - 0 1|d4'),
    haz('captor|7k/8/8/1p2n3/1P3P2/7r/7P/K7 w - - 0 1'),
  ],
  bloques: {
    propia: [nuevoPeon('salida', 'w'), nuevoPeon('captura', 'b'), nuevoPeon('frenado', 'w'), nuevoCaptor('w'), nuevoPeon('salida', 'b'), nuevoPeon('bloqueado', 'b'), nuevoCaptor('b')],
    examen: [nuevoPeon('captura', 'w'), nuevoPeon('bloqueado', 'b'), nuevoPeon('salida', 'b'), nuevoCaptor('b'), nuevoPeon('frenado', 'w'), nuevoPeon('salida', 'w'), nuevoPeon('frenado', 'b'), nuevoCaptor('w')],
    repaso: [nuevoPeon('salida', 'b'), nuevoPeon('frenado', 'w'), nuevoCaptor('b')],
  },
  reglas: reglas([7, 5], [8, 7], [3, 2]),
};
