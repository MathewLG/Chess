import type { Chess } from 'chessops/chess';
import { parseSquare } from 'chessops/util';
import { san } from '../rules/names.ts';
import { fenOf, legalMoves, load, play } from '../rules/position.ts';
import { arma, distancia, elige, entre, intenta, reparte, revuelve } from '../tareas/azar.ts';
import type { Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import type { Leccion } from './types.ts';

const INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
/** Antes de aprobar esta lección el curso habla con palabras; aquí ya se usa la escritura. */
const escrita = (notacion: string) => (notacion === 'en' ? 'en' as const : 'es' as const);
const LETRAS = { es: 'R rey, D dama, T torre, A alfil, C caballo', en: 'K rey, Q dama, R torre, B alfil, N caballo' };

/** El rey que va dos casillas y el rey que «captura» su torre son el mismo enroque. */
const igual = (pos: Chess, a: string, b: string) => {
  try {
    return fenOf(play(pos, a)) === fenOf(play(pos, b));
  } catch {
    return false;
  }
};

/** `lee|fen|jugada`: hacer en el tablero la jugada escrita. */
const lee: Constructor = ([fen, uci], id, notacion) => {
  const pos = load(fen!);
  const level = escrita(notacion);
  const text = san(pos, uci!, level);
  return {
    id,
    titulo: `Haz la jugada ${text}`,
    texto: `Juegan las ${pos.turn === 'white' ? 'blancas' : 'negras'}.`,
    vista: { fen: fen! },
    accion: { tipo: 'jugada' },
    revisa: ([r]) => {
      if (igual(pos, r!, uci!)) return { bien: true, texto: `${text} es «${san(pos, uci!, 'casillas')}».` };
      const mine = pos.board.get(parseSquare(r!.slice(0, 2))!)!.role;
      const right = pos.board.get(parseSquare(uci!.slice(0, 2))!)!.role;
      return { bien: false, clase: 'regla', texto: mine !== right ? `Tú hiciste ${san(pos, r!, level)}. Mira la primera letra: ${LETRAS[level]}; sin letra, es un peón.` : r!.slice(2, 4) !== uci!.slice(2, 4) ? `Tú hiciste ${san(pos, r!, level)}. La casilla escrita es la de llegada.` : `Tú hiciste ${san(pos, r!, level)}. Revisa el resto de los signos: dicen cuál de las piezas iguales va, o en qué se corona.` };
    },
    correcta: [uci!],
    solucion: { texto: `${text} es «${san(pos, uci!, 'casillas')}».`, vista: { flechas: [{ desde: uci!.slice(0, 2), hasta: uci!.slice(2, 4), papel: 'ataca' }] } },
    pista: `Letras: ${LETRAS[level]}. Después viene la casilla de llegada.`,
  };
};

/** Escrituras parecidas y equivocadas de la misma jugada. */
function parecidas(pos: Chess, uci: string, level: 'es' | 'en'): string[] {
  const right = san(pos, uci, level);
  const letters = level === 'es' ? 'RDTAC' : 'KQRBN';
  const [from, to] = [uci.slice(0, 2), uci.slice(2, 4)];
  const tail = right.replace(/[+#]$/, '');
  const end = right.slice(tail.length);
  const list: string[] = [];
  if (right.startsWith('O-O')) list.push(right.startsWith('O-O-O') ? right.replace('O-O-O', 'O-O') : right.replace('O-O', 'O-O-O'), `${letters[0]}${uci[0]! < uci[2]! ? 'g' : 'c'}${uci[1]}${end}`, `${letters[2]}${uci[0]! < uci[2]! ? 'f' : 'd'}${uci[1]}${end}`);
  else {
    const own = letters.includes(right[0]!) ? right[0]! : '';
    const other = [...letters].find((l) => l !== own && l !== letters[0])!;
    list.push(right.includes('x') ? right.replace('x', '') : own ? `${own}x${to}${end}` : `${letters[4]}${to}${end}`);
    list.push(own ? right.replace(own, other) : `${other}${right.includes('x') ? 'x' : ''}${to}${end}`);
    if (own) list.push(right.replace(own, ''));
    list.push(`${own}${from}${end}`);
    if (end === '+') list.push(`${tail}#`, tail);
    if (end === '#') list.push(`${tail}+`, tail);
    if (tail.includes('=')) list.unshift(`${tail.split('=')[0]}${end}`, `${tail.split('=')[0]}=${letters[2]}${end}`);
  }
  return [...new Set(list)].filter((t) => t !== right).slice(0, 3);
}

/** `escribe|fen|jugada`: elegir cómo se escribe la jugada mostrada. */
const escribe: Constructor = ([fen, uci], id, notacion) => {
  const pos = load(fen!);
  const level = escrita(notacion);
  const right = san(pos, uci!, level);
  // El orden depende solo de la posición, para que sea el mismo al recargar.
  const options = [right, ...parecidas(pos, uci!, level)].sort((a, b) => hash(a + fen) - hash(b + fen));
  return {
    id,
    titulo: '¿Cómo se escribe esta jugada?',
    texto: `La flecha muestra la jugada: «${san(pos, uci!, 'casillas')}».`,
    vista: { fen: fen!, flechas: [{ desde: uci!.slice(0, 2), hasta: uci!.slice(2, 4), papel: 'ataca' }] },
    accion: { tipo: 'opcion', opciones: options.map((o) => ({ id: o, texto: o })) },
    revisa: ([r]) => {
      if (r === right) return { bien: true, texto: `Se escribe ${right}.` };
      const checks = r!.replace(/[+#]$/, '') === right.replace(/[+#]$/, '');
      return { bien: false, clase: 'regla', texto: checks ? 'Las letras están bien. Fíjate en el final: + es jaque y # es jaque mate.' : r!.replace('x', '') === right.replace('x', '') ? 'Fíjate si la jugada captura algo: la captura lleva una x.' : `Primero la letra de la pieza (${LETRAS[level]}; el peón no lleva), después la casilla de llegada.` };
    },
    correcta: [right],
    solucion: { texto: `Se escribe ${right}.` },
    pista: 'Letra de la pieza, x si captura, casilla de llegada y al final el signo de jaque.',
  };
};
const hash = (text: string) => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

type Clase = 'simple' | 'captura' | 'jaque' | 'enroque' | 'corona' | 'ambigua';
const esDe = (pos: Chess, uci: string): Clase => {
  const text = san(pos, uci, 'en');
  if (text.includes('=')) return 'corona';
  if (text.startsWith('O')) return 'enroque';
  if (/^[QRBN][a-h1-8]x?[a-h][1-8]/.test(text)) return 'ambigua';
  if (/[+#]$/.test(text)) return 'jaque';
  return text.includes('x') ? 'captura' : 'simple';
};
/** Jugada de la clase pedida, tomada de una partida al azar desde la posición inicial. */
const nueva = (kind: 'lee' | 'escribe', want: Clase): Ranura => intenta((azar) => {
  let pos = load(INICIAL);
  if (want === 'corona') {
    const turn = elige(azar, ['w', 'b'] as const);
    const [mine, theirs] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
    const pieces = reparte(azar, [mine('k'), theirs('k'), theirs(elige(azar, ['r', 'n', 'b']))], { [`${elige(azar, [...'abcdefgh'])}${turn === 'w' ? 7 : 2}`]: mine('p') });
    const kings = Object.keys(pieces).filter((s) => pieces[s]!.toLowerCase() === 'k');
    const fen = distancia(kings[0]!, kings[1]!) > 1 ? arma(pieces, turn) : undefined;
    if (!fen) return undefined;
    pos = load(fen);
  } else {
    for (let i = entre(azar, 6, 40); i > 0; i--) {
      const moves = legalMoves(pos);
      if (moves.length === 0) return undefined;
      pos = play(pos, elige(azar, moves));
    }
  }
  const list = legalMoves(pos).filter((u) => esDe(pos, u) === want);
  return list.length > 0 ? `${kind}|${fenOf(pos)}|${revuelve(azar, list)[0]}` : undefined;
}, 400);

export const notacion: Leccion = {
  id: 'notacion',
  tareas: { lee, escribe },
  pasos: [
    idea('Concepto', 'Una forma corta de escribir jugadas', ['Hasta ahora leíste «Caballo de g1 a f3». La notación lo dice más corto: Cf3. Primero la letra de la pieza y luego la casilla de llegada.', 'Las letras son R rey, D dama, T torre, A alfil y C caballo. El peón no lleva letra: solo se escribe la casilla, como e4.'], { fen: INICIAL, previa: ['g1f3'] }),
    haz(`lee|${INICIAL}|b1c3`),
    haz(`lee|${INICIAL}|d2d4`),
    idea('Concepto', 'La captura lleva una x', ['La x significa que captura. Txd5 es: la torre captura en d5.', 'Cuando captura un peón se escribe la letra de su columna: exd5 es el peón de la columna e que captura en d5.'], { fen: '7k/8/8/3n4/4P3/8/8/K2R4 w - - 0 1', flechas: [{ desde: 'd1', hasta: 'd5', papel: 'ataca', numero: 1 }, { desde: 'e4', hasta: 'd5', papel: 'ataca', numero: 2 }] }),
    haz('escribe|7k/8/2b5/8/4B3/8/8/K7 w - - 0 1|e4c6'),
    idea('Concepto', 'Jaque, mate, enroque y coronación', ['Al final, + es jaque y # es jaque mate. O-O es el enroque hacia la torre cercana y O-O-O hacia la lejana.', 'Coronar se escribe con = y la letra de la pieza nueva: e8=D es llegar a e8 y pedir dama. Aquí la torre dio mate: Te8#.'], { fen: '6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1', previa: ['e1e8'] }),
    haz('lee|4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1|e1g1'),
    haz('escribe|8/2P5/7k/8/8/8/8/K7 w - - 0 1|c7c8q'),
    idea('Contraste', 'Cuando dos piezas iguales pueden ir', ['Las dos torres llegan a d1. Para saber cuál va, se agrega la columna de donde sale: Tad1 es la torre de la columna a.', 'En inglés cambian las letras: K rey, Q dama, R torre, B alfil y N caballo. Cuidado: la R en inglés es torre, no rey. Puedes elegir en Ajustes.'], { fen: '8/7k/8/8/8/8/7K/R4R2 w - - 0 1', flechas: [{ desde: 'a1', hasta: 'd1', papel: 'ataca' }, { desde: 'f1', hasta: 'd1', papel: 'defiende' }] }),
    haz('lee|7k/8/8/8/8/2N3N1/8/K7 w - - 0 1|g3e4'),
  ],
  bloques: {
    propia: [nueva('lee', 'simple'), nueva('escribe', 'simple'), nueva('lee', 'captura'), nueva('escribe', 'jaque'), nueva('lee', 'enroque'), nueva('escribe', 'corona'), nueva('lee', 'ambigua'), nueva('escribe', 'captura')],
    examen: [nueva('escribe', 'simple'), nueva('lee', 'captura'), nueva('escribe', 'captura'), nueva('lee', 'jaque'), nueva('escribe', 'enroque'), nueva('lee', 'corona'), nueva('escribe', 'jaque'), nueva('lee', 'ambigua'), nueva('lee', 'enroque'), nueva('escribe', 'corona')],
    repaso: [nueva('lee', 'captura'), nueva('escribe', 'jaque'), nueva('lee', 'ambigua'), nueva('escribe', 'simple')],
  },
  reglas: reglas([8, 6], [10, 8], [4, 3]),
};
