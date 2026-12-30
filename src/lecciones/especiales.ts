/** Enroque y captura al paso. */
import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import { pieceAt } from '../rules/names.ts';
import { fenOf, isLegal, legalMoves, load, play } from '../rules/position.ts';
import { arma, elige, entre, FILES, intenta, reparte, revuelve } from '../tareas/azar.ts';
import type { Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import type { Leccion } from './types.ts';

type Motivo = 'si' | 'movido' | 'medio' | 'jaque' | 'pasa' | 'llega';
const MOTIVO: Record<Motivo, string> = {
  si: 'Sí puede enrocar',
  movido: 'No: el rey o esa torre ya se movieron',
  medio: 'No: hay una pieza entre el rey y la torre',
  jaque: 'No: el rey está en jaque',
  pasa: 'No: el rey pasaría por una casilla atacada',
  llega: 'No: el rey terminaría en una casilla atacada',
};
const EXPLICA: Record<Motivo, string> = {
  si: 'Nadie se ha movido, no hay nada en medio y ninguna casilla del rey está atacada.',
  movido: 'Aunque la pieza haya regresado a su lugar, ya se movió y se perdió el derecho.',
  medio: 'Todas las casillas entre el rey y la torre deben estar vacías.',
  jaque: 'El enroque nunca sirve para salir de un jaque.',
  pasa: 'El rey no puede cruzar una casilla atacada.',
  llega: 'El rey no puede terminar en una casilla atacada.',
};

const datos = (pos: Chess, side: string) => {
  const row = pos.turn === 'white' ? '1' : '8';
  const corto = side === 'h';
  return {
    row,
    king: `e${row}`, rook: `${side}${row}`,
    castle: `e${row}${corto ? 'g' : 'c'}${row}`, takes: `e${row}${side}${row}`,
    between: (corto ? ['f', 'g'] : ['b', 'c', 'd']).map((f) => `${f}${row}`),
    crosses: `${corto ? 'f' : 'd'}${row}`, lands: `${corto ? 'g' : 'c'}${row}`,
  };
};
/** Por qué se puede o no se puede enrocar, en el mismo orden en que se enseña. */
export function motivoDe(pos: Chess, side: string): Motivo {
  const d = datos(pos, side);
  const attacked = (s: string) => !pos.kingAttackers(parseSquare(s)!, pos.turn === 'white' ? 'black' : 'white', pos.board.occupied.without(parseSquare(d.king)!)).isEmpty();
  if (!pos.castles.castlingRights.has(parseSquare(d.rook)!)) return 'movido';
  if (d.between.some((s) => pos.board.occupied.has(parseSquare(s)!))) return 'medio';
  if (pos.isCheck()) return 'jaque';
  if (attacked(d.crosses)) return 'pasa';
  return attacked(d.lands) ? 'llega' : 'si';
}
const direccion = (side: string) => `hacia la torre de la columna ${side}`;

/** `enroca|fen|lado|jugadas`: enrocar, o decir que no se puede. */
const enroca: Constructor = ([fen, side, moves], id) => {
  const previa = moves ? moves.split(' ') : [];
  const pos = previa.reduce(play, load(fen!));
  const d = datos(pos, side!);
  const why = motivoDe(pos, side!);
  const isCastle = (u: string) => u === d.castle || u === d.takes;
  return {
    id,
    titulo: `Enroca ${direccion(side!)}`,
    texto: `${previa.length > 0 ? 'Mira antes las jugadas. ' : ''}Mueve el rey dos casillas hacia esa torre. Si no está permitido, dilo.`,
    vista: { fen: fen!, ...(previa.length > 0 ? { previa } : {}) },
    accion: { tipo: 'jugada', ninguna: 'No se puede' },
    revisa: ([r]) => {
      if (r === 'ninguna') return why === 'si' ? { bien: false, clase: 'regla', texto: 'Sí está permitido. Repasa las condiciones una por una.' } : { bien: true, texto: EXPLICA[why] };
      if (isCastle(r!)) return { bien: true, texto: 'El rey avanzó dos casillas y la torre saltó al otro lado. Es una sola jugada.' };
      return { bien: false, clase: 'regla', texto: why === 'si' ? 'Esa jugada no es el enroque. Toca el rey y llévalo dos casillas hacia la torre.' : 'Se pedía el enroque. Si no está permitido, usa el botón.' };
    },
    correcta: why === 'si' ? [d.castle] : ['ninguna'],
    solucion: { texto: `${MOTIVO[why]}. ${EXPLICA[why]}`, ...(why === 'si' ? { vista: { fen: fenOf(play(pos, d.castle)) } } : {}) },
    pista: 'Revisa: ¿ya se movieron?, ¿hay algo en medio?, ¿hay jaque?, ¿el rey cruza o termina en una casilla atacada?',
  };
};

/** `motivo|fen|lado|jugadas`: elegir la razón. */
const motivo: Constructor = ([fen, side, moves], id) => {
  const previa = moves ? moves.split(' ') : [];
  const pos = previa.reduce(play, load(fen!));
  const d = datos(pos, side!);
  const why = motivoDe(pos, side!);
  const square = why === 'jaque' ? d.king : why === 'pasa' ? d.crosses : why === 'llega' ? d.lands : undefined;
  const from = square ? [...pos.kingAttackers(parseSquare(square)!, pos.turn === 'white' ? 'black' : 'white', pos.board.occupied.without(parseSquare(d.king)!))].map(makeSquare) : [];
  const flechas = from.map((s) => ({ desde: s, hasta: square!, papel: 'ataca' as const }));
  return {
    id,
    titulo: `¿Puede el rey ${pos.turn === 'white' ? 'blanco' : 'negro'} enrocar ${direccion(side!)}?`,
    texto: previa.length > 0 ? 'Mira las jugadas y elige la respuesta.' : 'Nadie se ha movido antes. Elige la respuesta.',
    vista: { fen: fen!, ocultaJaque: true, ...(previa.length > 0 ? { previa } : {}) },
    accion: { tipo: 'opcion', opciones: (Object.keys(MOTIVO) as Motivo[]).map((m) => ({ id: m, texto: MOTIVO[m] })) },
    revisa: ([r]) => (r === why ? { bien: true, texto: EXPLICA[why], vista: { flechas } }
      : { bien: false, clase: 'regla', ...(why === 'jaque' ? { repasar: 'jaque' } : {}), texto: why === 'si' ? 'No hay ningún impedimento. Una torre atacada no impide enrocar: solo importa el rey.' : r === 'si' ? 'Algo lo impide. Revisa las condiciones una por una.' : 'Hay un impedimento, pero no es ese.' }),
    correcta: [why],
    solucion: { texto: `${MOTIVO[why]}. ${EXPLICA[why]}`, vista: { flechas } },
    pista: 'Sigue las tres casillas del rey: donde está, por donde pasa y donde termina.',
  };
};

const RIVALES = ['q', 'r', 'b', 'n'];
const nuevoEnroque = (kind: 'enroca' | 'motivo', want: Motivo[]): Ranura => intenta((azar) => {
  const turn = elige(azar, ['w', 'b'] as const);
  const [mine, theirs] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const [row, front, far] = turn === 'w' ? ['1', '2', '8'] : ['8', '7', '1'];
  const goal = elige(azar, want);
  const pieces: Record<string, string> = { [`e${row}`]: mine('k'), [`a${row}`]: mine('r'), [`h${row}`]: mine('r'), [`${elige(azar, ['g', 'e', 'c', 'b'])}${far}`]: theirs('k') };
  for (const f of FILES) if (azar() < 0.55) pieces[`${f}${front}`] = mine('p');
  if (goal === 'medio') pieces[`${elige(azar, ['b', 'c', 'd', 'f', 'g'])}${row}`] = mine(elige(azar, ['n', 'b']));
  const full = reparte(azar, Array.from({ length: goal === 'movido' ? 1 : entre(azar, 1, 3) }, () => theirs(elige(azar, RIVALES))), pieces);
  if (Object.keys(full).some((s) => s[1] === row && full[s] === theirs(full[s]!))) return undefined;
  const fen = arma(full, turn, turn === 'w' ? 'KQ' : 'kq');
  if (!fen) return undefined;
  const side = elige(azar, ['a', 'h']);
  let previa: string[] = [];
  let pos = load(fen);
  if (goal === 'movido') {
    // Una pieza sale y regresa mientras el rival mueve su rey de ida y vuelta.
    const out = elige(azar, legalMoves(pos).filter((u) => (u.startsWith(`e${row}`) || u.startsWith(`${side}${row}`)) && !u.startsWith(`e${row}${side}`) && !pos.board.get(parseSquare(u.slice(2, 4))!)).concat('-'));
    if (out === '-') return undefined;
    try {
      const after = play(pos, out);
      const reply = elige(azar, legalMoves(after).filter((u) => after.board.king.has(parseSquare(u.slice(0, 2))!) && !after.board.get(parseSquare(u.slice(2, 4))!)).concat('-'));
      const back = (u: string) => u.slice(2, 4) + u.slice(0, 2);
      previa = [out, reply, back(out), back(reply)];
      pos = previa.reduce(play, pos);
    } catch {
      return undefined;
    }
  }
  if (motivoDe(pos, side) !== goal) return undefined;
  // Con dos impedimentos a la vez la respuesta no sería única.
  if (kind === 'motivo' && goal !== 'si' && impedimentos(pos, side) > 1) return undefined;
  if ((goal === 'si') !== isLegal(pos, datos(pos, side).castle)) return undefined;
  return `${kind}|${fen}|${side}|${previa.join(' ')}`;
}, 8000);
function impedimentos(pos: Chess, side: string): number {
  const d = datos(pos, side);
  const attacked = (s: string) => !pos.kingAttackers(parseSquare(s)!, pos.turn === 'white' ? 'black' : 'white', pos.board.occupied.without(parseSquare(d.king)!)).isEmpty();
  return [!pos.castles.castlingRights.has(parseSquare(d.rook)!), d.between.some((s) => pos.board.occupied.has(parseSquare(s)!)), pos.isCheck(), attacked(d.crosses), attacked(d.lands)].filter(Boolean).length;
}

const LISTO = '4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1';
export const enroque: Leccion = {
  id: 'enroque',
  tareas: { enroca, motivo },
  pasos: [
    idea('Concepto', 'Enroque: rey y torre a la vez', ['Es la única jugada en la que se mueven dos piezas. El rey avanza dos casillas hacia una torre y esa torre salta al otro lado del rey.', 'Sirve para llevar al rey a una orilla más protegida y acercar la torre al centro.'], { fen: LISTO, previa: ['e1g1'] }),
    haz('enroca|4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1|h|'),
    idea('Contraste', 'Hacia el otro lado es igual', ['Hacia la torre de la columna a, el rey también avanza dos casillas, no tres. La torre cae junto a él.', 'Entre los dos no puede haber ninguna pieza.'], { fen: LISTO, previa: ['e1c1'] }),
    haz('enroca|r3k3/ppp5/8/8/8/8/8/4K3 b q - 0 1|a|'),
    idea('Concepto', 'Solo si ninguno se ha movido', ['Ni el rey ni esa torre pueden haberse movido antes en la partida. Regresar a su lugar no devuelve el derecho.', 'Aquí el rey salió y volvió: ya no puede enrocar.'], { fen: LISTO, previa: ['e1e2', 'e8e7', 'e2e1', 'e7e8'] }),
    haz('motivo|4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1|h|h1g1 e8e7 g1h1 e7e8'),
    idea('Concepto', 'El rey no cruza por el peligro', ['El rey no puede estar en jaque, ni pasar por una casilla atacada, ni terminar en una.', 'El alfil de a6 ataca f1, por donde pasaría el rey. Hacia ese lado no se puede; hacia el otro, sí.'], { fen: '4k3/8/b7/8/8/8/8/R3K2R w KQ - 0 1', foco: 'f1', flechas: [{ desde: 'a6', hasta: 'f1', papel: 'ataca' }] }),
    haz('motivo|4k3/8/8/8/1b6/8/8/R3K2R w KQ - 0 1|h|'),
    haz('motivo|1r2k3/8/8/8/8/8/8/R3K3 w Q - 0 1|a|'),
  ],
  bloques: {
    propia: [nuevoEnroque('enroca', ['si']), nuevoEnroque('motivo', ['medio']), nuevoEnroque('motivo', ['jaque']), nuevoEnroque('motivo', ['movido']), nuevoEnroque('motivo', ['pasa']), nuevoEnroque('motivo', ['llega']), nuevoEnroque('motivo', ['si'])],
    examen: [nuevoEnroque('motivo', ['pasa']), nuevoEnroque('enroca', ['si']), nuevoEnroque('motivo', ['movido']), nuevoEnroque('motivo', ['llega']), nuevoEnroque('motivo', ['si']), nuevoEnroque('motivo', ['jaque']), nuevoEnroque('motivo', ['medio']), nuevoEnroque('enroca', ['pasa', 'llega', 'si'])],
    repaso: [nuevoEnroque('motivo', ['pasa', 'llega']), nuevoEnroque('motivo', ['movido', 'jaque', 'medio']), nuevoEnroque('enroca', ['si', 'pasa'])],
  },
  reglas: reglas([7, 5], [8, 7], [3, 2]),
};

const alPasoDe = (pos: Chess): string | undefined => {
  if (pos.epSquare === undefined) return undefined;
  const to = makeSquare(pos.epSquare);
  return legalMoves(pos).find((u) => pos.board.pawn.has(parseSquare(u.slice(0, 2))!) && u.slice(2, 4) === to);
};
/** El peón que sale del tablero: queda junto al que captura, no donde este cae. */
const capturado = (uci: string) => `${uci[2]}${uci[1]}`;

/** `paso|fen|jugadas`: capturar al paso si la última jugada lo permite. */
const paso: Constructor = ([fen, moves], id) => {
  const previa = moves!.split(' ');
  const pos = previa.reduce(play, load(fen!));
  const right = alPasoDe(pos);
  const last = previa.at(-1)!;
  const mover = pos.board.get(parseSquare(last.slice(2, 4))!)!;
  const steps = Math.abs(Number(last[1]) - Number(last[3]));
  const why = mover.role !== 'pawn' ? 'La última jugada del rival no fue de un peón. Si algún peón avanzó antes, ya pasó el momento.'
    : steps === 1 ? 'El peón rival avanzó una sola casilla. La captura al paso solo responde a un avance de dos.'
    : 'El peón rival avanzó dos casillas, pero no quedó justo al lado de un peón tuyo.';
  return {
    id,
    titulo: '¿Puedes capturar al paso?',
    texto: 'Mira la última jugada del rival. Si se puede, haz la captura al paso.',
    vista: { fen: fen!, previa },
    accion: { tipo: 'jugada', ninguna: 'No se puede' },
    revisa: ([r]) => {
      if (r === 'ninguna') return right ? { bien: false, clase: 'candidata-omitida', texto: 'Sí se puede: un peón rival acaba de avanzar dos casillas y quedó al lado del tuyo.' } : { bien: true, texto: why };
      if (right && pos.board.pawn.has(parseSquare(r!.slice(0, 2))!) && r!.slice(2, 4) === right.slice(2, 4) && r![0] !== r![2]) return { bien: true, texto: `Tu peón cae en ${r!.slice(2, 4)}, la casilla que el otro saltó, y el peón de ${capturado(r!)} sale del tablero.` };
      return { bien: false, clase: 'regla', texto: right ? 'Esa no es la captura al paso. Tu peón va en diagonal, a la casilla que el otro saltó.' : 'Se pedía la captura al paso. Si no está permitida, usa el botón.' };
    },
    correcta: right ? [right] : ['ninguna'],
    solucion: right ? { texto: `Se puede: el peón de ${right.slice(0, 2)} captura al paso y cae en ${right.slice(2, 4)}.`, vista: { fen: fenOf(play(pos, right)), ultima: right } } : { texto: `No se puede. ${why}`, vista: { fen: fenOf(pos) } },
    pista: 'Tres condiciones: que fuera un peón, que avanzara dos casillas y que quedara justo al lado del tuyo.',
  };
};

/** `sale|fen|jugada`: señalar qué peón sale del tablero. */
const sale: Constructor = ([fen, moves], id) => {
  const pos = play(load(fen!), moves!);
  const right = alPasoDe(pos)!;
  const gone = capturado(right);
  return {
    id,
    titulo: '¿Qué pieza sale del tablero?',
    texto: `La flecha muestra una captura al paso. Toca la pieza que se retira.`,
    vista: { fen: fenOf(pos), ultima: moves!, flechas: [{ desde: right.slice(0, 2), hasta: right.slice(2, 4), papel: 'ataca' }] },
    accion: { tipo: 'casillas', varias: false },
    revisa: ([r]) => (r === gone ? { bien: true, texto: `Sale el peón de ${gone}. Es la única captura en la que la pieza capturada no está en la casilla de llegada.`, vista: { fen: fenOf(play(pos, right)), flechas: [], ultima: right } }
      : { bien: false, clase: 'regla', texto: 'Es el peón que acaba de avanzar dos casillas.' }),
    correcta: [gone],
    solucion: { texto: `Sale ${pieceAt(pos, gone, 'casillas')}, el que acaba de avanzar.`, vista: { foco: gone } },
    pista: 'Fíjate en las casillas de la última jugada.',
  };
};

type Al = 'si' | 'uno' | 'tarde' | 'lejos' | 'pieza';
const nuevoPaso = (kind: 'paso' | 'sale', want: Al[]): Ranura => intenta((azar) => {
  const goal = elige(azar, want);
  const mover = elige(azar, ['w', 'b'] as const);
  const [theirs, mine] = mover === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const [home, one, two] = mover === 'w' ? ['2', '3', '4'] : ['7', '6', '5'];
  const f = entre(azar, 0, 7);
  const side = elige(azar, [-1, 1].filter((d) => FILES[f + d]));
  const file = FILES[f]!;
  const pieces: Record<string, string> = {};
  pieces[`${file}${goal === 'uno' ? one : goal === 'pieza' ? two : home}`] = theirs('p');
  if (goal === 'pieza') pieces[`${FILES[f - side] ?? FILES[f + 2 * side]}${home}`] = theirs('n');
  const own = goal === 'lejos' ? FILES[f + 2 * side] : FILES[f + side];
  if (!own) return undefined;
  pieces[`${own}${two}`] = mine('p');
  for (const g of revuelve(azar, [...FILES]).slice(0, 3)) if (!pieces[`${g}${home}`] && g !== file) pieces[`${g}${home}`] = theirs('p');
  const fen = arma(reparte(azar, [theirs('k'), mine('k'), theirs(elige(azar, ['n', 'b'])), mine(elige(azar, ['n', 'b']))], pieces), mover);
  if (!fen) return undefined;
  let pos = load(fen);
  const first = goal === 'pieza' ? undefined : `${file}${goal === 'uno' ? one : home}${file}${two}`;
  const calm = (p: Chess, roles: string[]) => legalMoves(p).filter((u) => roles.includes(p.board.get(parseSquare(u.slice(0, 2))!)!.role) && !p.board.get(parseSquare(u.slice(2, 4))!) && !play(p, u).isCheck());
  const moves: string[] = [];
  const push = (u: string | undefined) => {
    if (!u || !isLegal(pos, u)) return false;
    moves.push(u);
    pos = play(pos, u);
    return !pos.isCheck();
  };
  if (goal === 'pieza') {
    const options = calm(pos, ['knight', 'bishop']);
    if (options.length === 0 || !push(elige(azar, options))) return undefined;
  } else if (!push(first)) return undefined;
  if (goal === 'tarde') {
    for (let i = 0; i < 2; i++) {
      const options = calm(pos, ['king', 'knight', 'bishop']);
      if (options.length === 0 || !push(elige(azar, options))) return undefined;
    }
  }
  if ((alPasoDe(pos) !== undefined) !== (goal === 'si')) return undefined;
  return `${kind}|${fen}|${moves.join(' ')}`;
}, 5000);

const PASO = '7k/3p4/8/4P3/8/8/8/K7 b - - 0 1';
export const alPaso: Leccion = {
  id: 'al-paso',
  tareas: { paso, sale },
  pasos: [
    idea('Concepto', 'Un peón que quiso pasar de largo', ['Un peón puede salir avanzando dos casillas. A veces lo hace para no quedar al alcance de un peón rival.', 'Mira: avanzó dos y quedó justo al lado del peón blanco. En ese momento se le puede capturar como si hubiera avanzado solo una.'], { fen: PASO, previa: ['d7d5'] }),
    haz(`sale|${PASO}|d7d5`),
    idea('Ejemplo', 'La captura al paso', ['El peón blanco va en diagonal a d6, la casilla que el otro saltó, y el peón negro de d5 sale del tablero.', 'Es la única captura en la que no caes sobre la pieza capturada.'], { fen: PASO, previa: ['d7d5', 'e5d6'] }),
    haz('paso|7k/8/8/8/2p5/8/1P6/K7 w - - 0 1|b2b4'),
    idea('Contraste', 'Solo en ese instante', ['Se permite únicamente en la jugada siguiente al avance. Si haces otra cosa, el derecho se pierde.', 'Aquí cada bando movió su rey después del avance. Las piezas están igual, pero ya no se puede.'], { fen: PASO, previa: ['d7d5', 'a1b1', 'h8g8'] }),
    haz('paso|7k/8/3p4/4P3/8/8/8/K7 b - - 0 1|d6d5'),
  ],
  bloques: {
    propia: [nuevoPaso('paso', ['si']), nuevoPaso('paso', ['uno']), nuevoPaso('sale', ['si']), nuevoPaso('paso', ['tarde']), nuevoPaso('paso', ['si']), nuevoPaso('paso', ['lejos'])],
    examen: [nuevoPaso('paso', ['tarde']), nuevoPaso('paso', ['si']), nuevoPaso('paso', ['uno']), nuevoPaso('sale', ['si']), nuevoPaso('paso', ['pieza', 'lejos']), nuevoPaso('paso', ['si']), nuevoPaso('paso', ['uno', 'tarde'])],
    repaso: [nuevoPaso('paso', ['tarde', 'uno']), nuevoPaso('paso', ['si']), nuevoPaso('sale', ['si'])],
  },
  reglas: reglas([6, 5], [7, 6], [3, 2]),
};
