/** Jaque mate, rey ahogado y otras formas de empatar: reconocer cómo terminó una partida. */
import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import { finalDe } from '../analysis/meta.ts';
import { fenOf, legalMoves, load, play } from '../rules/position.ts';
import { quoted } from '../rules/names.ts';
import { arma, distancia, elige, entre, intenta, reparte } from '../tareas/azar.ts';
import type { Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import { formaDe, posicion, quienDaJaque } from './jaque.ts';
import type { Leccion } from './types.ts';

const flechasDeJaque = (pos: Chess) => quienDaJaque(pos).map((s) => ({ desde: s, hasta: makeSquare(pos.board.kingOf(pos.turn)!), papel: 'ataca' as const }));

const RAZONES = {
  todas: 'El rey no tiene casillas y nadie puede capturar ni interponer',
  casillas: 'El rey no tiene casillas, pero otra pieza sí ayuda',
  jaque: 'Porque el rey está atacado, y con eso basta',
};

/** `salida|fen[|por]`: mostrar cómo salir del jaque, o decir que es mate. Con `por`, pide la razón. */
const salida: Constructor = ([fen, why], id) => {
  const pos = load(fen!);
  const all = legalMoves(pos);
  const mate = all.length === 0;
  const kind = mate ? undefined : formaDe(pos, all[0]!);
  const how = kind && { mover: 'el rey puede moverse', capturar: 'se puede capturar la pieza que ataca', interponer: 'se puede interponer una pieza' }[kind];
  const text = mate ? 'Es jaque mate: el rey no puede moverse, nadie captura la pieza que ataca y no se puede interponer nada.' : `No es mate: ${how}. ${all.length === 1 ? 'Era la única salida' : `Había ${all.length} salidas`}.`;
  return {
    id,
    titulo: '¿Hay salida o es jaque mate?',
    texto: `El rey ${pos.turn === 'white' ? 'blanco' : 'negro'} está en jaque. Si hay una salida, haz la jugada.`,
    vista: { fen: fen! },
    accion: { tipo: 'jugada', ninguna: 'Es jaque mate' },
    revisa: ([r]) => {
      if (r === 'ninguna' ? mate : all.includes(r!)) return { bien: true, texto: text };
      return { bien: false, clase: kind === 'capturar' ? 'candidata-omitida' : 'calculo-incompleto', repasar: kind === 'capturar' ? 'captura' : 'jaque', texto: 'Todavía hay una salida. Revisa en orden: mover el rey, capturar la pieza que ataca, interponer.' };
    },
    correcta: mate ? ['ninguna'] : [all[0]!],
    solucion: { texto: text, vista: { flechas: mate ? flechasDeJaque(pos) : all.map((u) => ({ desde: u.slice(0, 2), hasta: u.slice(2, 4), papel: 'ataca' as const })) } },
    pista: `Hay una pieza que ataca, en ${quienDaJaque(pos)[0]}. ¿Quién llega a esa casilla o a las que están en medio?`,
    ...(why && mate ? {
      razon: {
        pregunta: '¿Por qué es mate?',
        opciones: Object.entries(RAZONES).map(([key, texto]) => ({ id: key, texto })),
        correcta: 'todas',
        explica: 'Un jaque no basta. Es mate cuando fallan las tres salidas: mover el rey, capturar e interponer.',
      },
    } : {}),
  };
};

const CASOS = {
  mate: 'Jaque mate',
  ahogado: 'Rey ahogado: tablas',
  repeticion: 'Tablas por repetición',
  insuficiente: 'Tablas por material insuficiente',
  cincuenta: 'Tablas por la regla de las 50 jugadas',
  sigue: 'La partida sigue',
} as const;
type Caso = keyof typeof CASOS;
const EXPLICA: Record<Caso, string> = {
  mate: 'El rey está en jaque y no existe ninguna jugada legal. Pierde quien recibe el mate.',
  ahogado: 'No hay jaque, pero quien tiene el turno no tiene ninguna jugada legal. Es empate.',
  repeticion: 'La misma posición apareció tres veces, con el mismo turno.',
  insuficiente: 'Con las piezas que quedan, nadie puede dar mate.',
  cincuenta: 'Pasaron 50 jugadas de cada bando sin capturar ni mover peones.',
  sigue: 'Hay jugadas legales y ninguna regla la termina.',
};

/** `final|fen|jugadas|casos`: clasificar cómo está la partida. `casos` indica las opciones que se ofrecen. */
export const final: Constructor = ([fen, moves, cases], id) => {
  const previa = moves ? moves.split(' ') : [];
  const right = finalDe(fen!, previa) as Caso;
  const pos = previa.reduce(play, load(fen!));
  const fifty = fen!.split(' ')[4] !== '0';
  const options = cases === '3' ? (['mate', 'ahogado', 'sigue'] as const) : (Object.keys(CASOS) as Caso[]);
  const wrong = (r: Caso): string => {
    if (right === 'sigue') return r === 'mate' || r === 'ahogado' ? 'Todavía hay una jugada legal. Revisa cada pieza de quien tiene el turno.' : r === 'repeticion' ? 'Cuenta otra vez cuántas veces apareció la misma posición. Dos no bastan.' : 'Todavía se puede dar mate y ninguna regla cierra la partida.';
    if (right === 'mate') return 'Fíjate si el rey está atacado en este momento.';
    if (right === 'ahogado') return r === 'mate' ? 'Fíjate bien: ¿alguna pieza ataca al rey ahora mismo?' : 'Busca una jugada legal para quien tiene el turno.';
    return 'Piensa qué cambió en las últimas jugadas y qué piezas quedan.';
  };
  const count = previa.length > 0 ? 'Mira las jugadas y cuenta cuántas veces aparece la misma posición.' : '';
  return {
    id,
    titulo: '¿Cómo está la partida?',
    texto: [`Les toca a las ${pos.turn === 'white' ? 'blancas' : 'negras'}.`, count, fifty ? `Van ${Math.floor(Number(fen!.split(' ')[4]) / 2)} jugadas de cada bando sin capturas ni avances de peón.` : ''].filter(Boolean).join(' '),
    vista: { fen: fen!, ocultaJaque: true, ...(previa.length > 0 ? { previa } : {}) },
    accion: { tipo: 'opcion', opciones: options.map((c) => ({ id: c, texto: CASOS[c] })) },
    revisa: ([r]) => (r === right ? { bien: true, texto: EXPLICA[right] } : { bien: false, clase: right === 'sigue' ? 'calculo-incompleto' : 'regla', ...(right === 'ahogado' && r === 'mate' && cases === '3' ? { repasar: 'jaque-mate' } : {}), texto: wrong(r as Caso) }),
    correcta: [right],
    solucion: { texto: `${CASOS[right]}. ${EXPLICA[right]}`, ...(right === 'mate' ? { vista: { flechas: flechasDeJaque(pos) } } : {}) },
    pista: 'Dos preguntas: ¿el rey está atacado?, ¿hay alguna jugada legal?',
  };
};

/** `dama|fen|a|b`: de dos jugadas de dama, elegir la que no ahoga. */
const damaSegura: Constructor = ([fen, a, b], id, notacion) => {
  const pos = load(fen!);
  const drowns = (u: string) => play(pos, u).isStalemate();
  const [bad, good] = drowns(a!) ? [a!, b!] : [b!, a!];
  const n = (u: string) => (u === a ? '1' : '2');
  return {
    id,
    titulo: '¿Qué jugada de la dama no ahoga al rey?',
    texto: 'Vas ganando y te toca. Una de las dos flechas termina en empate.',
    vista: { fen: fen!, flechas: [{ desde: a!.slice(0, 2), hasta: a!.slice(2, 4), papel: 'ataca', numero: 1 }, { desde: b!.slice(0, 2), hasta: b!.slice(2, 4), papel: 'ataca', numero: 2 }] },
    accion: { tipo: 'opcion', opciones: [{ id: '1', texto: 'La flecha 1' }, { id: '2', texto: 'La flecha 2' }] },
    revisa: ([r]) => (r === n(good)
      ? { bien: true, texto: `Al rey le queda alguna jugada. Con ${quoted(pos, bad, notacion)} se quedaba sin ninguna y sin jaque: tablas.`, vista: { fen: fenDespues(pos, good), ultima: good, flechas: [] } }
      : { bien: false, clase: 'calculo-incompleto', texto: 'Imagina la dama ya en esa casilla. ¿Al rey rival le queda alguna jugada?' }),
    correcta: [n(good)],
    solucion: { texto: `La flecha ${n(good)}. La otra le quita al rey su última casilla sin dar jaque. Aquí se ve cómo quedaría: ahogado.`, vista: { fen: fenDespues(pos, bad), ultima: bad, flechas: [] } },
    pista: 'Para cada flecha, cuenta las casillas que le quedarían al rey rival.',
    engano: true,
  };
};
const fenDespues = (pos: Chess, uci: string) => fenOf(play(pos, uci));

/** `evita|fen|jugadas`: seguir ganando sin permitir la tercera repetición. */
const evita: Constructor = ([fen, moves], id, notacion) => {
  const previa = moves!.split(' ');
  const pos = previa.reduce(play, load(fen!));
  const all = legalMoves(pos);
  const repeats = all.filter((u) => finalDe(fen!, [...previa, u]) !== 'sigue');
  const good = all.filter((u) => !repeats.includes(u) && pos.board.rook.has(parseSquare(u.slice(0, 2))!) && !play(pos, u).isStalemate());
  return {
    id,
    titulo: 'Vas ganando: no repitas',
    texto: `Mira las jugadas. Les toca a las ${pos.turn === 'white' ? 'blancas' : 'negras'}. Haz una jugada que no termine en empate.`,
    vista: { fen: fen!, previa },
    accion: { tipo: 'jugada' },
    revisa: ([r]) => {
      const end = finalDe(fen!, [...previa, r!]);
      if (end === 'repeticion') return { bien: false, clase: 'mala-evaluacion', texto: 'Con esa jugada la misma posición aparece por tercera vez: tablas. Tenías una torre de más.' };
      if (end === 'ahogado') return { bien: false, clase: 'calculo-incompleto', texto: 'Con esa jugada el rey rival queda ahogado: tablas.' };
      if (end === 'mate') return { bien: true, texto: 'Mejor todavía: jaque mate.' };
      return { bien: true, texto: 'La posición es nueva y la partida sigue. Con ventaja conviene cambiar de plan antes de la tercera vez.' };
    },
    correcta: [good[0]!],
    solucion: { texto: `Sirve cualquiera que no sea ${quoted(pos, repeats[0]!, notacion)}, que repetía por tercera vez.`, vista: { flechas: [{ desde: good[0]!.slice(0, 2), hasta: good[0]!.slice(2, 4), papel: 'ataca' }] } },
    pista: 'La jugada que regresa la pieza a donde estaba es la que repite.',
    engano: true,
  };
};

const lista = (azar: () => number, letters: string[], min: number, max: number) => Array.from({ length: entre(azar, min, max) }, () => elige(azar, letters));
/** Peones propios junto al rey: ahí nacen los mates reales y las salidas únicas. */
const encierro = (azar: () => number): string[] => (azar() < 0.6 ? ['p', 'p', ...lista(azar, ['r', 'n', 'b'], 0, 1)] : lista(azar, ['p', 'n', 'b'], 0, 2));
const nuevaSalida = (mate: boolean): Ranura => intenta((azar) => {
  // El rey se coloca en la orilla casi siempre: en el centro casi no hay mates.
  const fen = rincon(azar, encierro(azar), lista(azar, ['q', 'r', 'r', 'b', 'n'], 2, 3));
  if (!fen) return undefined;
  const pos = load(fen);
  if (!pos.isCheck()) return undefined;
  const n = legalMoves(pos).length;
  return n === (mate ? 0 : 1) ? `salida|${fen}` : undefined;
}, 12_000);

/** Posición con el rey de quien juega en la primera o la última fila y peones propios enfrente. */
function rincon(azar: () => number, own: string[], rivals: string[]): string | undefined {
  const turn = elige(azar, ['w', 'b'] as const);
  const [mine, theirs] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const [home, front] = turn === 'w' ? [1, 2] : [8, 7];
  const f = entre(azar, 0, 7);
  const file = (i: number) => 'abcdefgh'[i];
  const pieces: Record<string, string> = { [`${file(f)}${home}`]: mine('k') };
  const around = [f - 1, f, f + 1].filter((i) => file(i));
  const pawns = own.filter((l) => l === 'p').length;
  for (let i = 0; i < pawns; i++) pieces[`${file(elige(azar, around))}${front}`] = mine('p');
  return arma(reparte(azar, [theirs('k'), ...own.filter((l) => l !== 'p').map(mine), ...rivals.map(theirs)], pieces), turn);
}

const nuevoFinal = (kind: Caso, cases: '3' | '6'): Ranura => intenta((azar) => {
  if (kind === 'repeticion' || (kind === 'sigue' && cases === '6')) {
    const made = vaiven(azar);
    if (!made) return undefined;
    const moves = kind === 'repeticion' ? [...made.moves, ...made.moves] : azar() < 0.5 ? made.moves : [...made.moves, ...made.moves.slice(0, 2)];
    return finalDe(made.fen, moves) === kind ? `final|${made.fen}|${moves.join(' ')}|6` : undefined;
  }
  if (kind === 'insuficiente') {
    const fen = posicion(azar, azar() < 0.8 ? [elige(azar, ['n', 'b'])] : [], []);
    return fen && !load(fen).isCheck() && finalDe(fen, []) === 'insuficiente' ? `final|${fen}||6` : undefined;
  }
  if (kind === 'cincuenta') {
    const fen = posicion(azar, ['r'], ['r', elige(azar, ['b', 'n'])]);
    if (!fen || load(fen).isCheck() || legalMoves(load(fen)).length < 5) return undefined;
    return `final|${fen.replace(/0 1$/, '100 90')}||6`;
  }
  const fen = kind === 'ahogado' ? rincon(azar, lista(azar, ['p'], 0, 1), lista(azar, ['q', 'r', 'n', 'b'], 1, 2)) : rincon(azar, encierro(azar), lista(azar, ['q', 'r', 'r', 'b'], 1, 3));
  if (!fen || finalDe(fen, []) !== kind) return undefined;
  // Los casos que siguen deben estar cerca de terminar: pocas jugadas legales.
  if (kind === 'sigue' && legalMoves(load(fen)).length > 2) return undefined;
  return `final|${fen}||${cases}`;
}, 15_000);

/** Dos piezas que van y vuelven: al repetir la serie, la posición aparece otra vez. */
function vaiven(azar: () => number): { fen: string; moves: string[] } | undefined {
  const fen = posicion(azar, [elige(azar, ['r', 'n'])], [elige(azar, ['r', 'n', 'b'])]);
  if (!fen) return undefined;
  const pos = load(fen);
  const back = (u: string) => u.slice(2, 4) + u.slice(0, 2);
  const quiet = (p: Chess) => legalMoves(p).filter((u) => !p.board.get(parseSquare(u.slice(2, 4))!) && !play(p, u).isCheck());
  if (pos.isCheck() || quiet(pos).length === 0) return undefined;
  const a = elige(azar, quiet(pos));
  const after = play(pos, a);
  const replies = quiet(after);
  if (replies.length === 0) return undefined;
  const b = elige(azar, replies);
  const moves = [a, b, back(a), back(b)];
  try {
    [...moves, ...moves].reduce(play, pos);
    return { fen, moves };
  } catch {
    return undefined;
  }
}

const nuevaDama: Ranura = intenta((azar) => {
  const turn = elige(azar, ['w', 'b'] as const);
  const [mine, theirs] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const corner = elige(azar, ['a1', 'a8', 'h1', 'h8', 'b8', 'g8', 'b1', 'g1', 'a7', 'h7', 'a2', 'h2']);
  const fen = arma(reparte(azar, [mine('k'), mine('q')], { [corner]: theirs('k') }), turn);
  if (!fen || load(fen).isCheck()) return undefined;
  const pos = load(fen);
  const queen = legalMoves(pos).filter((u) => pos.board.queen.has(parseSquare(u.slice(0, 2))!));
  const bad = queen.filter((u) => play(pos, u).isStalemate());
  // La buena no entrega la dama ni da mate: si no, la comparación sería de otra cosa.
  const good = queen.filter((u) => { const p = play(pos, u); return !p.isStalemate() && !p.isEnd() && distancia(corner, u.slice(2, 4)) > 1; });
  if (bad.length === 0 || good.length === 0) return undefined;
  const pair = [elige(azar, bad), elige(azar, good)];
  if (azar() < 0.5) pair.reverse();
  return `dama|${fen}|${pair.join('|')}`;
}, 6000);

const nuevaEvita: Ranura = intenta((azar) => {
  const turn = elige(azar, ['w', 'b'] as const);
  const [mine, theirs] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const fen = arma(reparte(azar, [mine('k'), mine('r'), theirs('k')]), turn);
  if (!fen || load(fen).isCheck()) return undefined;
  const pos = load(fen);
  const rook = legalMoves(pos).filter((u) => pos.board.rook.has(parseSquare(u.slice(0, 2))!));
  const back = (u: string) => u.slice(2, 4) + u.slice(0, 2);
  if (rook.length === 0) return undefined;
  const a = elige(azar, rook);
  const after = play(pos, a);
  const replies = legalMoves(after).filter((u) => !after.board.get(parseSquare(u.slice(2, 4))!));
  if (replies.length === 0) return undefined;
  const b = elige(azar, replies);
  // Se empieza después de `a`: así la tercera repetición la haría quien va ganando.
  const start = fenOf(after).replace(/ \d+ \d+$/, ' 0 1');
  const moves = [b, back(a), back(b), a, b, back(a), back(b)];
  try {
    return finalDe(start, moves) === 'sigue' && finalDe(start, [...moves, a]) === 'repeticion' ? `evita|${start}|${moves.join(' ')}` : undefined;
  } catch {
    return undefined;
  }
}, 6000);

const PASILLO = 'R5k1/5ppp/8/8/8/8/8/K7 b - - 0 1';
export const jaqueMate: Leccion = {
  id: 'jaque-mate',
  tareas: { salida },
  pasos: [
    idea('Concepto', 'Jaque sin salida: jaque mate', ['Si el rey está en jaque y no existe ninguna jugada legal, es jaque mate. La partida termina y gana quien lo dio.', 'La torre domina toda la última fila y los tres peones encierran a su propio rey. Nadie puede capturar ni interponerse.'], { fen: PASILLO, flechas: [{ desde: 'a8', hasta: 'g8', papel: 'ataca' }] }),
    haz('salida|3k3R/8/3K4/8/8/8/8/8 b - - 0 1|por'),
    idea('Contraste', 'Casi igual, pero no es mate', ['Solo cambió un peón: ahora está en h6. El rey sale por h7 y la partida sigue.', 'Un detalle decide. Por eso siempre se revisan las tres salidas.'], { fen: 'R5k1/5pp1/7p/8/8/8/8/K7 b - - 0 1', foco: 'g8', destinos: ['h7'] }),
    haz('salida|R5k1/3b1ppp/8/8/8/8/8/K7 b - - 0 1'),
    idea('Ejemplo', 'Revisa siempre en el mismo orden', ['Primero: ¿puede moverse el rey? Segundo: ¿se puede capturar la pieza que ataca? Tercero: ¿se puede interponer algo?', 'Aquí el rey no tiene casillas y no hay nada que poner en medio, pero la torre de h2 captura la dama de h7. No es mate.'], { fen: '5rk1/5p1Q/8/8/8/3B4/7r/K7 b - - 0 1', flechas: [{ desde: 'h2', hasta: 'h7', papel: 'ataca' }] }),
    haz('salida|4k3/4Q3/4K3/8/8/8/8/8 b - - 0 1'),
  ],
  bloques: {
    propia: [nuevaSalida(true), nuevaSalida(false), nuevaSalida(false), nuevaSalida(true), nuevaSalida(false), nuevaSalida(true)],
    examen: [nuevaSalida(false), nuevaSalida(true), nuevaSalida(true), nuevaSalida(false), nuevaSalida(true), nuevaSalida(false), nuevaSalida(false), nuevaSalida(true), nuevaSalida(false)],
    repaso: [nuevaSalida(false), nuevaSalida(true), nuevaSalida(false), nuevaSalida(true)],
  },
  reglas: reglas([6, 5], [9, 8], [4, 3]),
};

const AHOGADO = 'k7/2Q5/8/8/8/8/8/K7 b - - 0 1';
export const ahogado: Leccion = {
  id: 'ahogado',
  tareas: { final, dama: damaSegura },
  pasos: [
    idea('Concepto', 'Sin jaque y sin jugadas: empate', ['Le toca al rey negro. Nadie lo ataca, pero todas sus casillas están atacadas y no tiene otra pieza que mover.', 'Eso es rey ahogado, y la partida termina en tablas, que significa empate. De nada sirvió la dama de más.'], { fen: AHOGADO }),
    haz('final|7k/5Q2/8/8/8/8/8/K7 b - - 0 1||3'),
    idea('Contraste', 'La diferencia es el jaque', ['Aquí el rey tampoco tiene jugadas, pero la dama sí lo ataca. Es jaque mate y ganan las blancas.', 'Con jaque, pierde. Sin jaque, empata.'], { fen: 'k7/1Q6/1K6/8/8/8/8/8 b - - 0 1', flechas: [{ desde: 'b7', hasta: 'a8', papel: 'ataca' }] }),
    haz('final|3k4/3Q4/3K4/8/8/8/8/8 b - - 0 1||3'),
    idea('Ejemplo', 'Antes de encerrar al rey, cuenta', ['Cuando vas ganando, comprueba que al rey rival le quede alguna jugada, o que le estés dando jaque mate.', 'Si la dama va a c7, el rey queda ahogado. Si va a e4, da jaque y el rey todavía puede moverse.'], { fen: 'k7/8/8/8/5Q2/8/8/K7 w - - 0 1', flechas: [{ desde: 'f4', hasta: 'c7', papel: 'defiende' }, { desde: 'f4', hasta: 'e4', papel: 'ataca' }] }),
    haz('dama|7k/8/8/8/5Q2/8/8/K7 w - - 0 1|f4f7|f4g4'),
  ],
  bloques: {
    propia: [nuevoFinal('ahogado', '3'), nuevoFinal('mate', '3'), nuevaDama, nuevoFinal('sigue', '3'), nuevoFinal('ahogado', '3'), nuevaDama],
    examen: [nuevoFinal('mate', '3'), nuevoFinal('ahogado', '3'), nuevaDama, nuevoFinal('sigue', '3'), nuevoFinal('ahogado', '3'), nuevoFinal('mate', '3'), nuevaDama, nuevoFinal('sigue', '3')],
    repaso: [nuevoFinal('ahogado', '3'), nuevaDama, nuevoFinal('mate', '3')],
  },
  reglas: reglas([6, 5], [8, 7], [3, 2]),
};

const INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const CABALLOS = ['g1f3', 'g8f6', 'f3g1', 'f6g8'];
export const otrasTablas: Leccion = {
  id: 'otras-tablas',
  tareas: { final, evita },
  pasos: [
    idea('Concepto', 'Repetición: tres veces lo mismo', ['Si la misma posición aparece tres veces, con el mismo turno, la partida termina en tablas.', 'Los caballos salen y regresan dos veces. Con la del principio, la posición inicial apareció tres veces.'], { fen: INICIAL, previa: [...CABALLOS, ...CABALLOS] }),
    haz('final|6k1/8/8/3r4/8/8/8/1K5R w - - 0 1|h1h2 d5c5 h2h1 c5d5|6'),
    idea('Concepto', 'Material insuficiente', ['A veces no quedan piezas para dar jaque mate. Rey contra rey, o rey y un solo caballo o alfil contra rey: nadie puede ganar.', 'A eso se le llama material insuficiente y también son tablas.'], { fen: '7k/8/8/8/8/8/8/KN6 w - - 0 1' }),
    haz('final|4k3/8/8/2B5/8/8/8/4K3 w - - 0 1||6'),
    idea('Concepto', '50 jugadas y acuerdo', ['Si pasan 50 jugadas de cada bando sin capturar nada ni mover un peón, son tablas. Así ninguna partida dura para siempre.', 'También hay tablas por acuerdo: un jugador las ofrece y el otro acepta. En Maestro, las otras reglas se detectan solas.'], { fen: '8/4k3/8/3r4/8/8/3B1R2/3K4 w - - 0 1' }),
    haz('final|8/4k3/8/3r4/8/8/3B1R2/3K4 w - - 100 90||6'),
    idea('Contraste', 'Si vas ganando, no repitas', ['Repetir sirve a quien va perdiendo. Con ventaja, las tablas son un mal resultado.', 'Aquí las blancas tienen una torre de más y mueven sin avanzar. A la tercera vez perderían la victoria.'], { fen: '7k/8/8/8/8/8/8/KR6 w - - 0 1', previa: ['b1b7', 'h8g8', 'b7b1', 'g8h8'] }),
    haz('evita|7k/8/8/8/8/8/1R6/K7 b - - 0 1|h8g8 b2b1 g8h8 b1b2 h8g8 b2b1 g8h8'),
  ],
  bloques: {
    propia: [nuevoFinal('repeticion', '6'), nuevoFinal('insuficiente', '6'), nuevoFinal('sigue', '6'), nuevoFinal('cincuenta', '6'), nuevaEvita],
    examen: [nuevoFinal('insuficiente', '6'), nuevoFinal('repeticion', '6'), nuevoFinal('ahogado', '6'), nuevaEvita, nuevoFinal('sigue', '6'), nuevoFinal('cincuenta', '6'), nuevoFinal('mate', '6')],
    repaso: [nuevoFinal('repeticion', '6'), nuevoFinal('insuficiente', '6'), nuevoFinal('sigue', '6')],
  },
  reglas: reglas([5, 4], [7, 6], [3, 2]),
};

export { nuevoFinal };
