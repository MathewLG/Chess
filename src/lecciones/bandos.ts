import { parseSquare } from 'chessops/util';
import { colorName } from '../rules/names.ts';
import { legalMoves, load, play, reyLimita } from '../rules/position.ts';
import { arma, elige, entre, intenta, reparte } from '../tareas/azar.ts';
import type { Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import type { Leccion } from './types.ts';

const nombre = (turn: string) => (turn === 'white' ? 'blancas' : 'negras');

const mueve: Constructor = ([fen], id) => {
  const pos = load(fen!);
  const own = [...pos.board[pos.turn]];
  return {
    id,
    titulo: `Les toca a las ${nombre(pos.turn)}`,
    texto: 'Toca una pieza que se pueda mover en este turno.',
    vista: { fen: fen! },
    accion: { tipo: 'casillas', varias: false },
    revisa: ([s]) => {
      const piece = pos.board.get(parseSquare(s!)!);
      if (!piece) return { bien: false, clase: 'regla', texto: 'Esa casilla está vacía. Toca una pieza.' };
      return piece.color === pos.turn
        ? { bien: true, texto: `Esa pieza es ${colorName(piece.color, 'king')} y es el turno de las ${nombre(pos.turn)}.` }
        : { bien: false, clase: 'regla', texto: `Esa pieza es del rival. Ahora solo mueven las ${nombre(pos.turn)}.` };
    },
    correcta: [String.fromCharCode(97 + (own[0]! % 8)) + (Math.floor(own[0]! / 8) + 1)],
    solucion: { texto: `Sirve cualquiera de las piezas con círculo: son las ${nombre(pos.turn)}.`, vista: { destinos: own.map((s) => String.fromCharCode(97 + (s % 8)) + (Math.floor(s / 8) + 1)) } },
    pista: `Busca las piezas ${nombre(pos.turn)}.`,
  };
};

const sigue: Constructor = ([fen, moves], id) => {
  const previa = moves!.split(' ');
  const end = previa.reduce(play, load(fen!));
  const last = end.turn === 'white' ? 'negras' : 'blancas';
  return {
    id,
    titulo: '¿A quién le toca ahora?',
    texto: 'Mira las jugadas. La última queda marcada en el tablero.',
    vista: { fen: fen!, previa },
    accion: { tipo: 'opcion', opciones: [{ id: 'white', texto: 'A las blancas' }, { id: 'black', texto: 'A las negras' }] },
    revisa: ([r]) => (r === end.turn
      ? { bien: true, texto: `La última jugada fue de las ${last}, así que siguen las ${nombre(end.turn)}.` }
      : { bien: false, clase: 'regla', texto: `La última jugada fue de las ${last}. Nadie juega dos veces seguidas.` }),
    correcta: [end.turn],
    solucion: { texto: `Les toca a las ${nombre(end.turn)}, porque acaban de jugar las ${last}.` },
    pista: 'Fíjate de qué color es la pieza que se movió al final.',
  };
};

const LETTERS = ['Q', 'R', 'B', 'N', 'q', 'r', 'b', 'n'];
/** Posición tranquila: nadie se ataca y todas las piezas de quien juega pueden moverse. */
const tranquila = (azar: () => number, turn: 'w' | 'b', n: number) => {
  const extra = Array.from({ length: n }, (_, i) => (i % 2 ? elige(azar, LETTERS.slice(0, 4)) : elige(azar, LETTERS.slice(4))));
  const fen = arma(reparte(azar, ['K', 'k', ...extra]), turn);
  if (!fen) return undefined;
  const pos = load(fen);
  if (reyLimita(pos) || [...pos.board[pos.turn]].some((s) => pos.dests(s).isEmpty())) return undefined;
  return fen;
};
const nuevaMueve = (turn: 'w' | 'b'): Ranura => intenta((azar) => {
  const fen = tranquila(azar, turn, entre(azar, 4, 6));
  return fen && `mueve|${fen}`;
});
const nuevaSigue = (moves: () => number[] = () => [2, 3, 4]): Ranura => intenta((azar) => {
  const fen = tranquila(azar, elige(azar, ['w', 'b']), 4);
  if (!fen) return undefined;
  let pos = load(fen);
  const list: string[] = [];
  for (let i = elige(azar, moves()); i > 0; i--) {
    const legal = legalMoves(pos).filter((uci) => !pos.board.get(parseSquare(uci.slice(2, 4))!) && !reyLimita(play(pos, uci)));
    if (legal.length === 0) return undefined;
    const uci = elige(azar, legal);
    list.push(uci);
    pos = play(pos, uci);
  }
  return `sigue|${fen}|${list.join(' ')}`;
});

const UNA = '8/8/2k5/8/8/4K3/8/8 w - - 0 1';
const VARIAS = '3k4/2n3r1/8/8/8/2B5/5R2/4K3 w - - 0 1';
export const bandos: Leccion = {
  id: 'bandos',
  tareas: { mueve, sigue },
  pasos: [
    idea('Concepto', 'Dos equipos: blancas y negras', ['Las figuras del tablero se llaman piezas. Las claras son de las blancas y las oscuras, de las negras. Cada equipo es un bando, y el otro jugador es tu rival.', 'En cada casilla cabe una sola pieza. Aquí hay una blanca en e3 y una negra en c6.'], { fen: UNA }),
    haz(`mueve|${VARIAS}`),
    idea('Concepto', 'Una jugada cada quien', ['Mover una pieza es hacer una jugada. Los turnos se alternan: primero las blancas, luego las negras, y así hasta el final.', 'En tu turno siempre mueves una pieza tuya. No se puede pasar ni jugar dos veces seguidas.'], { fen: UNA, previa: ['e3e4', 'c6b6', 'e4f4'] }),
    haz(`sigue|${UNA}|e3f3 c6c5`),
    idea('Ejemplo', 'Piezas y turno forman una posición', ['Una posición es dónde está cada pieza y a quién le toca. Las mismas piezas con otro turno son otra posición.', `Aquí les toca a las negras. Solo ellas pueden mover.`], { fen: VARIAS.replace(' w ', ' b ') }),
    haz(`mueve|${VARIAS.replace(' w ', ' b ')}`),
  ],
  bloques: {
    propia: [nuevaMueve('w'), nuevaSigue(), nuevaMueve('b'), nuevaSigue(), nuevaMueve('b')],
    examen: [nuevaMueve('b'), nuevaSigue(), nuevaMueve('w'), nuevaSigue(), nuevaSigue()],
    repaso: [nuevaMueve('b'), nuevaSigue(), nuevaSigue()],
  },
  reglas: reglas([5, 4], [5, 5], [3, 3]),
};
