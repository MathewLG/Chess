import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import { capitalize, pieceAt } from '../rules/names.ts';
import { legalMoves, load, loadLoose, playQuiet, quietDests } from '../rules/position.ts';
import { arma, distancia, elige, entre, intenta, reparte, revuelve, SQUARES } from '../tareas/azar.ts';
import { destinos, porQueNo } from '../tareas/generadores/mover.ts';
import type { Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import type { Leccion } from './types.ts';

const capturas = (pos: Chess) => legalMoves(pos).filter((uci) => pos.board.get(parseSquare(uci.slice(2, 4))!));

/** `unica|fen`: hacer la única captura que existe. */
const unica: Constructor = ([fen], id) => {
  const pos = load(fen!);
  const [best] = capturas(pos) as [string];
  const own = pieceAt(pos, best.slice(0, 2), 'casillas');
  const target = pieceAt(pos, best.slice(2, 4), 'casillas');
  return {
    id,
    titulo: 'Haz la única captura posible',
    texto: `Juegan las ${pos.turn === 'white' ? 'blancas' : 'negras'}. Solo una de sus piezas puede capturar.`,
    vista: { fen: fen! },
    accion: { tipo: 'jugada' },
    revisa: ([r]) => (r === best
      ? { bien: true, texto: `${capitalize(own)} captura ${target}. La pieza capturada sale del tablero y la tuya se queda en su casilla.` }
      : { bien: false, clase: 'candidata-omitida', texto: 'Esa jugada está permitida, pero no captura nada. Recorre las líneas de cada pieza hasta el final.' }),
    correcta: [best],
    solucion: { texto: `${capitalize(own)} puede capturar ${target}.`, vista: { flechas: [{ desde: best.slice(0, 2), hasta: best.slice(2, 4), papel: 'ataca' }] } },
    pista: `Revisa ${own}.`,
  };
};

/** `atacadas|fen|casilla`: marcar las piezas rivales que puede capturar una pieza. */
const marca: Constructor = ([fen, from], id) => {
  const pos = load(fen!);
  const right: string[] = [...pos.dests(parseSquare(from!)!).intersect(pos.board.occupied)].map(makeSquare);
  const piece = pieceAt(pos, from!, 'casillas');
  const answer = right.length === 0 ? `${capitalize(piece)} no ataca ninguna pieza.` : `${capitalize(piece)} ataca ${right.length === 1 ? 'una pieza' : `${right.length} piezas`}: ${right.join(', ')}.`;
  return {
    id,
    titulo: `¿Qué piezas ataca ${piece}?`,
    texto: 'Marca todas las piezas rivales que podría capturar en esta jugada.',
    vista: { fen: fen!, foco: from },
    accion: { tipo: 'casillas', varias: true, ninguna: 'No ataca ninguna' },
    revisa: (r) => {
      const marked = r[0] === 'ninguna' ? [] : r;
      const extra = marked.filter((s) => !right.includes(s));
      if (extra.length > 0) {
        const other = pos.board.get(parseSquare(extra[0]!)!);
        return { bien: false, clase: 'regla', sobran: extra, texto: !other ? 'Marca solo casillas donde hay una pieza rival.' : other.color === pos.turn ? 'Las piezas de tu bando no se capturan.' : porQueNo(pos, from!, extra[0]!) };
      }
      return marked.length === right.length ? { bien: true, texto: answer } : { bien: false, clase: 'candidata-omitida', texto: 'Falta al menos una. Sigue cada línea hasta que algo la cierre.' };
    },
    correcta: right.length > 0 ? right : ['ninguna'],
    solucion: { texto: answer, vista: { flechas: right.map((s) => ({ desde: from!, hasta: s, papel: 'ataca' as const })) } },
    pista: 'Sigue cada dirección en la que se mueve la pieza y detente en lo primero que encuentres.',
  };
};

/** Menor número de jugadas para capturar todo con el rival quieto. */
function recorrido(pos: Chess, from: string, max: number): string[] | undefined {
  const rivals = (p: Chess) => p.board[p.turn === 'white' ? 'black' : 'white'].size();
  let front: { pos: Chess; at: string; path: string[] }[] = [{ pos, at: from, path: [] }];
  for (let depth = 0; depth < max; depth++) {
    const next: typeof front = [];
    const seen = new Set<string>();
    for (const node of front) {
      if (rivals(node.pos) > (max - depth)) continue;
      for (const to of [...quietDests(node.pos, parseSquare(node.at)!)].map(makeSquare)) {
        const uci = node.at + to;
        const after = playQuiet(node.pos, uci);
        const path = [...node.path, uci];
        if (rivals(after) === 0) return path;
        const key = `${to}${[...after.board.occupied].join()}`;
        if (!seen.has(key)) {
          seen.add(key);
          next.push({ pos: after, at: to, path });
        }
      }
    }
    front = next;
  }
  return undefined;
}

/** `recoge|fen|desde|n`: capturar todas las piezas quietas en n jugadas. */
const recoge: Constructor = ([fen, from, count], id) => {
  const pos = loadLoose(fen!);
  const n = Number(count);
  const best = recorrido(pos, from!, n)!;
  const clear = (moves: string[]) => moves.reduce(playQuiet, pos).board.black.isEmpty();
  return {
    id,
    titulo: `Captura todo en ${n} jugadas`,
    texto: 'En este ejercicio no hay reyes y el rival no mueve. Busca un orden que no desperdicie jugadas.',
    vista: { fen: fen!, foco: from },
    accion: { tipo: 'ruta', jugadas: n, llego: clear },
    revisa: (r) => (clear(r) ? { bien: true, texto: `Capturaste todo en ${r.length} jugadas.` } : { bien: false, clase: 'calculo-incompleto', texto: 'Quedó alguna pieza sin capturar. Desde la casilla donde caes, ¿puedes capturar la siguiente?' }),
    correcta: best,
    solucion: { texto: `Un orden que funciona: ${best.map((u) => u.slice(2, 4)).join(', ')}.`, vista: { flechas: best.map((u, i) => ({ desde: u.slice(0, 2), hasta: u.slice(2, 4), papel: 'ataca' as const, numero: i + 1 })) } },
    pista: `La primera captura es en ${best[0]!.slice(2, 4)}.`,
  };
};

const lados = (azar: () => number) => elige(azar, [['w', (s: string) => s.toUpperCase(), (s: string) => s.toLowerCase()], ['b', (s: string) => s.toLowerCase(), (s: string) => s.toUpperCase()]] as const);
const mezcla = (azar: () => number, own: string[], rivals: string[]) => {
  const [turn, mine, theirs] = lados(azar);
  const pieces = reparte(azar, [mine('k'), theirs('k'), ...own.map(mine), ...rivals.map(theirs)]);
  const kings = Object.keys(pieces).filter((s) => pieces[s]!.toLowerCase() === 'k');
  if (distancia(kings[0]!, kings[1]!) < 3) return undefined;
  const fen = arma(pieces, turn);
  return fen && !load(fen).isCheck() ? { fen, pieces, mine } : undefined;
};
const PIEZAS = ['q', 'r', 'b', 'n'];
const nuevaUnica = (own: number, rivals: number): Ranura => intenta((azar) => {
  const made = mezcla(azar, Array.from({ length: own }, () => elige(azar, PIEZAS)), Array.from({ length: rivals }, () => elige(azar, PIEZAS)));
  return made && capturas(load(made.fen)).length === 1 && !tocaAlRey(made.fen) ? `unica|${made.fen}` : undefined;
}, 4000);
/** La captura no deja en jaque al rival ni involucra al rey: eso se enseña después. */
const tocaAlRey = (fen: string) => {
  const pos = load(fen);
  const [uci] = capturas(pos) as [string];
  const next = pos.clone();
  next.play({ from: parseSquare(uci.slice(0, 2))!, to: parseSquare(uci.slice(2, 4))! });
  return next.isCheck() || pos.board.king.has(parseSquare(uci.slice(0, 2))!);
};
const nuevaMarca = (letter: string, min: number, max: number): Ranura => intenta((azar) => {
  const made = mezcla(azar, [letter, elige(azar, PIEZAS)], Array.from({ length: entre(azar, 4, 6) }, () => elige(azar, PIEZAS)));
  if (!made) return undefined;
  const from = Object.keys(made.pieces).find((s) => made.pieces[s] === made.mine(letter))!;
  const pos = load(made.fen);
  const n = pos.dests(parseSquare(from)!).intersect(pos.board.occupied).size();
  // Sin clavadas: todavía no se sabe que una pieza puede estar obligada a no moverse.
  const alone = pos.clone();
  alone.board.take(parseSquare(from)!);
  return n >= min && n <= max && !alone.isCheck() ? `atacadas|${made.fen}|${from}` : undefined;
}, 4000);
const nuevaRecoge = (letter: string, n: number): Ranura => intenta((azar) => {
  const [from, ...targets] = revuelve(azar, SQUARES).slice(0, n + 1) as [string, ...string[]];
  const board = Object.fromEntries([[from, letter.toUpperCase()], ...targets.map((s) => [s, elige(azar, PIEZAS)])]);
  const rows = [8, 7, 6, 5, 4, 3, 2, 1].map((r) => [...'abcdefgh'].map((f) => board[`${f}${r}`] ?? '1').join('').replace(/1+/g, (m) => String(m.length)));
  const fen = `${rows.join('/')} w - - 0 1`;
  return recorrido(loadLoose(fen), from, n) ? `recoge|${fen}|${from}|${n}` : undefined;
}, 6000);

const TORRES = '7k/8/8/3r4/8/8/8/3R3K w - - 0 1';
export const captura: Leccion = {
  id: 'captura',
  tareas: { unica, atacadas: marca, recoge, destinos },
  pasos: [
    idea('Concepto', 'Capturar: ocupar la casilla del rival', ['Si una pieza rival está en una casilla a la que puedes llegar, puedes ir ahí y sacarla del tablero. Eso es capturar.', 'Mira cómo la torre blanca captura la torre negra. La que captura se queda en esa casilla.'], { fen: TORRES, previa: ['d1d5'] }),
    haz('unica|6k1/8/8/2n5/8/4B3/8/K7 w - - 0 1'),
    idea('Contraste', 'La captura termina la jugada', ['Una pieza rival también cierra el paso. La torre puede llegar hasta d5 y capturar, pero no seguir hasta d7.', 'Las piezas de tu bando nunca se capturan. Y capturar no es obligatorio: es una opción más.'], { fen: TORRES, foco: 'd1', destinos: ['a1', 'b1', 'c1', 'e1', 'f1', 'g1', 'd2', 'd3', 'd4', 'd5'] }),
    haz('destinos|7k/8/8/1n2R2q/8/8/8/4K3 w - - 0 1|e5'),
    idea('Concepto', 'Atacar es poder capturar', ['Una pieza ataca las casillas donde podría capturar en su siguiente jugada. Atacar no mueve nada: es lo que está a su alcance.', 'Esta dama ataca dos piezas: la torre de d8 y el caballo de g4. El alfil de g7 está fuera de sus líneas.'], { fen: '3r2k1/6b1/8/8/3Q2n1/8/8/K7 w - - 0 1', foco: 'd4', flechas: [{ desde: 'd4', hasta: 'd8', papel: 'ataca' }, { desde: 'd4', hasta: 'g4', papel: 'ataca' }] }),
    haz('atacadas|6k1/2r5/5b2/3N4/1q6/4r3/8/7K w - - 0 1|d5'),
    haz('recoge|8/8/6n1/8/8/r5b1/8/R7 w - - 0 1|a1|3'),
  ],
  bloques: {
    propia: [nuevaUnica(2, 2), nuevaMarca('q', 2, 4), nuevaUnica(3, 3), nuevaRecoge('r', 3), nuevaMarca('n', 1, 4), nuevaRecoge('q', 4)],
    examen: [nuevaUnica(3, 3), nuevaMarca('q', 2, 5), nuevaRecoge('b', 3), nuevaUnica(3, 4), nuevaMarca('b', 0, 3), nuevaRecoge('n', 3), nuevaMarca('r', 1, 4)],
    repaso: [nuevaUnica(3, 3), nuevaMarca('q', 2, 5), nuevaRecoge('q', 4)],
  },
  reglas: reglas([6, 5], [7, 6], [3, 2]),
};
