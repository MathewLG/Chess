/** Etapa 2, primera parte: valor de las piezas, defensa y casillas seguras. */
import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import { cambio } from '../rules/cambios.ts';
import { isPlain, pointingAt, statusOf, type PieceStatus } from '../rules/captures.ts';
import { capitalize, list, pieceAt, piecesAt, pronounAt, quoted, roleName } from '../rules/names.ts';
import { fenOf, legalMoves, load, loadLoose, material, passTurn, PIECE_VALUE, play, playQuiet } from '../rules/position.ts';
import { arma, elige, entre, intenta, reparte, revuelve } from '../tareas/azar.ts';
import type { Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import type { Leccion } from './types.ts';

export const puntos = (n: number) => `${n} ${n === 1 ? 'punto' : 'puntos'}`;
export const valor = (pos: Chess, square: string) => PIECE_VALUE[pos.board.get(parseSquare(square)!)!.role];
export const participio = (pos: Chess, square: string, stem: string) => `${stem}${pronounAt(pos, square) === 'la' ? 'a' : 'o'}`;
const cuenta = (pos: Chess, color: 'white' | 'black') => (['queen', 'rook', 'bishop', 'knight', 'pawn'] as const)
  .flatMap((r) => { const n = pos.board.pieces(color, r).size(); return n > 0 ? [`${n > 1 ? `${n} × ` : ''}${roleName(r)} ${n * PIECE_VALUE[r]}`] : []; }).join(' + ') || 'solo el rey, 0';

/** Las dos partes ven lo mismo: sin jaques ni defensas ocultas. */
const isClear = (pos: Chess): boolean => {
  if (pos.isCheck()) return false;
  try {
    const other = passTurn(pos);
    return isPlain(pos) && isPlain(other) && !legalMoves(pos).concat(legalMoves(other)).some((u) => u.length > 4);
  } catch {
    return false;
  }
};
const estados = (pos: Chess) => {
  const other = passTurn(pos);
  return new Map([...pos.board.occupied.diff(pos.board.king)].map((s) => {
    const square = makeSquare(s);
    return [square, statusOf(pos.board[pos.turn].has(s) ? other : pos, square)] as [string, PieceStatus];
  }));
};

// --- Cuánto vale cada pieza

type Ventaja = `${'b' | 'n' | '='}${number}`;
const textoVentaja = (v: Ventaja) => (v[0] === '=' ? 'Están iguales' : `Las ${v[0] === 'b' ? 'blancas' : 'negras'}, por ${v.slice(1)}`);

/** `suma|fen`: quién tiene más material. */
const suma: Constructor = ([fen], id) => {
  const pos = load(fen!);
  const [w, b] = [material(pos, 'white'), material(pos, 'black')];
  const diff = Math.abs(w - b);
  const side = w > b ? 'b' : 'n';
  const other = side === 'b' ? 'n' : 'b';
  const right: Ventaja = diff === 0 ? '=0' : `${side}${diff}`;
  const options: Ventaja[] = diff === 0 ? ['b1', 'n1', '=0', 'b2'] : ['=0', `${side}${diff}`, `${side}${diff > 2 ? diff - 2 : diff + 2}`, `${other}${diff}`];
  return {
    id,
    titulo: '¿Quién tiene más material?',
    texto: 'Suma los puntos de cada bando. El rey no se cuenta.',
    vista: { fen: fen! },
    accion: { tipo: 'opcion', opciones: options.sort().map((o) => ({ id: o, texto: textoVentaja(o) })) },
    revisa: ([r]) => (r === right ? { bien: true, texto: `Blancas ${w}, negras ${b}.` } : { bien: false, clase: 'mala-evaluacion', texto: 'Esa no es la diferencia. Suma pieza por pieza: dama 9, torre 5, alfil 3, caballo 3, peón 1.' }),
    correcta: [right],
    solucion: { texto: `Blancas: ${cuenta(pos, 'white')} = ${w}. Negras: ${cuenta(pos, 'black')} = ${b}.` },
    pista: 'Peón 1, caballo 3, alfil 3, torre 5, dama 9. Puedes quitar de la cuenta las piezas que ambos tienen.',
  };
};

const capturasDe = (pos: Chess) => legalMoves(pos).filter((u) => pos.board.occupied.has(parseSquare(u.slice(2, 4))!) && u.length === 4);
/** `mayor|fen`: la captura que gana más. Ninguna pieza capturable tiene quien la proteja. */
const mayor: Constructor = ([fen], id, notacion) => {
  const pos = load(fen!);
  const all = capturasDe(pos);
  const best = Math.max(...all.map((u) => valor(pos, u.slice(2, 4))));
  const right = all.filter((u) => valor(pos, u.slice(2, 4)) === best);
  return {
    id,
    titulo: 'Captura lo que vale más',
    texto: `Juegan las ${pos.turn === 'white' ? 'blancas' : 'negras'}. Puedes capturar varias piezas y el rival no podría capturarte de vuelta.`,
    vista: { fen: fen! },
    accion: { tipo: 'jugada' },
    revisa: ([r]) => {
      if (right.includes(r!)) return { bien: true, texto: `Ganas ${puntos(best)}, lo más que se puede aquí.` };
      if (!all.includes(r!)) return { bien: false, clase: 'candidata-omitida', repasar: 'captura', texto: 'Esa jugada no captura nada. Busca qué piezas rivales están a tu alcance.' };
      return { bien: false, clase: 'candidata-omitida', texto: `Así ganas ${puntos(valor(pos, r!.slice(2, 4)))}. Hay otra captura que gana más: mira todas antes de elegir.` };
    },
    correcta: [right[0]!],
    solucion: { texto: `${quoted(pos, right[0]!, notacion)} gana ${puntos(best)}.`, vista: { flechas: [{ desde: right[0]!.slice(0, 2), hasta: right[0]!.slice(2, 4), papel: 'ataca' }] } },
    pista: 'Haz la lista completa de lo que puedes capturar y ponle puntos a cada pieza.',
    razon: ([r]) => (all.includes(r!) ? {
      pregunta: '¿Cuántos puntos vale lo que capturaste?',
      opciones: [1, 3, 5, 9].map((n) => ({ id: String(n), texto: puntos(n) })),
      correcta: String(valor(pos, r!.slice(2, 4))),
      explica: `Capturaste ${roleName(pos.board.get(parseSquare(r!.slice(2, 4))!)!.role)}: vale ${puntos(valor(pos, r!.slice(2, 4)))}.`,
    } : undefined),
  };
};
const nuevaSuma = (iguales = false): Ranura => intenta((azar) => {
  const letters = (up: boolean) => Array.from({ length: entre(azar, 2, 4) }, () => elige(azar, ['q', 'r', 'b', 'n'])).concat(Array.from({ length: entre(azar, 0, 3) }, () => 'p')).map((l) => (up ? l.toUpperCase() : l));
  const fen = arma(reparte(azar, ['K', 'k', ...letters(true), ...letters(false)]), elige(azar, ['w', 'b']));
  if (!fen) return undefined;
  const pos = load(fen);
  const diff = Math.abs(material(pos, 'white') - material(pos, 'black'));
  return !pos.isCheck() && diff <= 6 && (diff === 0) === iguales ? `suma|${fen}` : undefined;
}, 3000);
const nuevaMayor: Ranura = intenta((azar) => {
  const turn = elige(azar, ['w', 'b'] as const);
  const [m, t] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const own = revuelve(azar, ['q', 'r', 'b', 'n', 'n']).slice(0, 2).map(m);
  const fen = arma(reparte(azar, [m('k'), t('k'), ...own, ...Array.from({ length: entre(azar, 3, 5) }, () => t(elige(azar, ['q', 'r', 'r', 'b', 'n', 'p'])))]), turn);
  if (!fen) return undefined;
  const pos = load(fen);
  if (!isClear(pos)) return undefined;
  const all = capturasDe(pos);
  const values = [...new Map(all.map((u) => [u.slice(2, 4), valor(pos, u.slice(2, 4))])).values()].sort((a, b) => b - a);
  // Varias piezas capturables, una sola de más valor y ninguna captura con respuesta en la misma casilla.
  if (values.length < 2 || values[0] === values[1] || all.some((u) => legalMoves(play(pos, u)).some((r) => r.slice(2, 4) === u.slice(2, 4)))) return undefined;
  return `mayor|${fen}`;
}, 6000);

export const valorDePiezas: Leccion = {
  id: 'valor',
  tareas: { suma, mayor },
  pasos: [
    idea('Concepto', 'Cada pieza vale puntos', ['Peón 1, caballo 3, alfil 3, torre 5 y dama 9. El rey no tiene precio: si cae, se acaba la partida.', 'Material es la suma de lo que tiene cada bando. Aquí las blancas tienen una torre, 5, y las negras un caballo, 3.'], { fen: '6k1/5ppp/5n2/8/8/8/5PPP/3R2K1 w - - 0 1' }),
    haz('suma|6k1/5ppp/2b5/8/8/8/5PPP/3R2K1 w - - 0 1'),
    haz('suma|3q2k1/5pp1/8/8/8/8/5PPP/R4RK1 w - - 0 1'),
    idea('Ejemplo', 'Compara antes de capturar', ['El caballo puede capturar la torre o el otro caballo. Conviene la torre: 5 contra 3.', 'Los puntos son una guía. No deciden quién gana: eso solo lo hace el jaque mate.'], { fen: '6k1/5ppp/8/3r1n2/8/4N3/5PPP/6K1 w - - 0 1', foco: 'e3', flechas: [{ desde: 'e3', hasta: 'd5', papel: 'ataca', numero: 1 }, { desde: 'e3', hasta: 'f5', papel: 'ataca', numero: 2 }] }),
    haz('mayor|7k/8/8/1n5r/8/3B4/8/K6Q w - - 0 1'),
  ],
  bloques: {
    propia: [nuevaSuma(), nuevaMayor, nuevaSuma(), nuevaMayor, nuevaMayor, nuevaSuma(true)],
    examen: [nuevaSuma(), nuevaSuma(), nuevaSuma(), nuevaSuma(true), nuevaMayor, nuevaMayor, nuevaMayor, nuevaMayor],
    repaso: [nuevaSuma(), nuevaMayor, nuevaMayor, nuevaSuma()],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Atacadas, defendidas y colgadas

const quienes = (pos: Chess, square: string, notacion: Parameters<Constructor>[2]) => {
  const color = pos.board.get(parseSquare(square)!)!.color;
  const attackers = pointingAt(pos, square, color === 'white' ? 'black' : 'white');
  const defenders = pointingAt(pos, square, color);
  const p = pronounAt(pos, square);
  return `${attackers.length > 0 ? `${capitalize(p)} ataca${attackers.length > 1 ? 'n' : ''} ${piecesAt(pos, attackers, notacion)}` : `Nadie ${p} ataca`}; ${defenders.length > 0 ? `${p} defiende${defenders.length > 1 ? 'n' : ''} ${piecesAt(pos, defenders, notacion)}` : `nadie ${p} defiende`}.`;
};
const flechasDe = (pos: Chess, square: string) => {
  const color = pos.board.get(parseSquare(square)!)!.color;
  return [
    ...pointingAt(pos, square, color === 'white' ? 'black' : 'white').map((desde) => ({ desde, hasta: square, papel: 'ataca' as const })),
    ...pointingAt(pos, square, color).map((desde) => ({ desde, hasta: square, papel: 'defiende' as const })),
  ];
};

const ESTADO: Record<string, (pos: Chess, square: string) => string> = {
  'sin-ataque': (pos, square) => `Nadie ${pronounAt(pos, square)} ataca`,
  defendida: (pos, square) => `${participio(pos, square, 'Atacad')} y ${participio(pos, square, 'defendid')}`,
  colgada: (pos, square) => participio(pos, square, 'Colgad'),
};
/** `estado|fen|casilla` */
const estado: Constructor = ([fen, square], id, notacion) => {
  const pos = load(fen!);
  const right = estados(pos).get(square!)!;
  return {
    id,
    titulo: `¿Cómo está ${pieceAt(pos, square!, notacion)}?`,
    texto: 'Primero busca quién ataca esa casilla. Después, quién captura de vuelta ahí.',
    vista: { fen: fen!, foco: square! },
    accion: { tipo: 'opcion', opciones: Object.entries(ESTADO).map(([key, texto]) => ({ id: key, texto: texto(pos, square!) })) },
    revisa: ([r]) => (r === right ? { bien: true, texto: quienes(pos, square!, notacion), vista: { flechas: flechasDe(pos, square!) } }
      : { bien: false, clase: 'amenaza-no-vista', repasar: 'captura', texto: r === 'sin-ataque' ? 'Hay una pieza rival que llega a esa casilla, quizá desde lejos.' : right === 'sin-ataque' ? 'Ninguna pieza rival llega a esa casilla.' : right === 'colgada' ? `${capitalize(pronounAt(pos, square!))} atacan, pero ninguna compañera captura de vuelta ahí.` : `${capitalize(pronounAt(pos, square!))} atacan, pero una compañera captura de vuelta ahí.` }),
    correcta: [right],
    solucion: { texto: quienes(pos, square!, notacion), vista: { flechas: flechasDe(pos, square!) } },
    pista: 'Sigue las líneas de torres, alfiles y damas hasta el otro lado del tablero. Los peones protegen en diagonal.',
  };
};

/** `cuelgan|fen`: tocar todas las colgadas. */
const cuelgan: Constructor = ([fen], id, notacion) => {
  const pos = load(fen!);
  const right = [...estados(pos)].filter(([, s]) => s === 'colgada').map(([s]) => s);
  return {
    id,
    titulo: 'Toca todas las piezas colgadas',
    texto: 'De los dos bandos: las que alguien ataca y nadie defiende.',
    vista: { fen: fen! },
    accion: { tipo: 'casillas', varias: true },
    revisa: (r) => {
      const extra = r.filter((s) => !right.includes(s));
      const missing = right.filter((s) => !r.includes(s));
      if (extra.length + missing.length === 0) return { bien: true, texto: right.length === 1 ? quienes(pos, right[0]!, notacion) : `Colgadas: ${list(right.map((s) => pieceAt(pos, s, notacion)))}.` };
      return { bien: false, clase: missing.length > 0 ? 'amenaza-no-vista' : 'concepto-faltante', sobran: extra, texto: [extra.length > 0 ? 'Marcaste de más: esas están defendidas, vacías o nadie las ataca.' : '', missing.length > 0 ? `Te falta${missing.length > 1 ? 'n' : ''} ${missing.length}.` : ''].filter(Boolean).join(' ') };
    },
    correcta: right,
    solucion: { texto: right.map((s) => `${capitalize(pieceAt(pos, s, notacion))}: ${quienes(pos, s, notacion).replace(/^./, (c) => c.toLowerCase())}`).join(' '), vista: { flechas: right.flatMap((s) => flechasDe(pos, s)) } },
    pista: 'Ve pieza por pieza. ¿Alguien la ataca? Si la respuesta es sí, ¿alguien la defiende?',
  };
};

/** Después de la jugada, la pieza ya no está colgada y la que se movió tampoco. */
const defiendeBien = (pos: Chess, uci: string, square: string): 'si' | 'no' | 'cuelga' | 'se-fue' => {
  if (uci.slice(0, 2) === square) return 'se-fue';
  const after = play(pos, uci);
  if (statusOf(after, square) === 'colgada') return 'no';
  if (!after.board.get(parseSquare(square)!)) return 'no';
  return statusOf(after, uci.slice(2, 4)) === 'colgada' ? 'cuelga' : pointingAt(after, square, pos.turn).length > 0 ? 'si' : 'no';
};
/** `protege|fen|casilla`: defender la pieza marcada. */
const protege: Constructor = ([fen, square], id, notacion) => {
  const pos = load(fen!);
  const right = legalMoves(pos).filter((u) => defiendeBien(pos, u, square!) === 'si');
  const name = pieceAt(pos, square!, notacion);
  return {
    id,
    titulo: `Defiende ${name}`,
    texto: `Está ${participio(pos, square!, 'colgad')}. Mueve otra pieza para que pueda capturar de vuelta si ${pronounAt(pos, square!)} toman.`,
    vista: { fen: fen!, foco: square! },
    accion: { tipo: 'jugada' },
    revisa: ([r]) => {
      const how = defiendeBien(pos, r!, square!);
      if (how === 'si') return { bien: true, texto: `Ahora ${name} tiene defensa.`, vista: { flechas: flechasDe(play(pos, r!), square!) } };
      return { bien: false, clase: how === 'cuelga' ? 'calculo-incompleto' : 'concepto-faltante', texto: how === 'se-fue' ? 'Moverla también la salva, pero este ejercicio pide defenderla con otra pieza.' : how === 'cuelga' ? `${capitalize(name)} queda con defensa, pero la pieza que moviste quedó colgada.` : `Después de esa jugada, nadie captura de vuelta en ${square}.` };
    },
    correcta: [right[0]!],
    solucion: { texto: `Por ejemplo, ${quoted(pos, right[0]!, notacion)}.`, vista: { fen: fenOf(play(pos, right[0]!)), ultima: right[0]!, flechas: flechasDe(play(pos, right[0]!), square!) } },
    pista: `¿Desde qué casillas llega cada pieza tuya a ${square}?`,
    razon: ([r]) => {
      if (r!.slice(0, 2) === square) return undefined;
      const after = play(pos, r!);
      const helpers = after.board.get(parseSquare(square!)!) ? pointingAt(after, square!, pos.turn) : [];
      const moved = helpers.includes(r!.slice(2, 4));
      if (moved && helpers.length > 1) return undefined;
      return {
        pregunta: `Si ${pronounAt(pos, square!)} capturan, ¿quién captura de vuelta?`,
        opciones: [{ id: 'movida', texto: 'La pieza que moví' }, { id: 'otra', texto: 'Otra, porque le abrí el camino' }, { id: 'nadie', texto: 'Nadie' }],
        correcta: moved ? 'movida' : helpers.length > 0 ? 'otra' : 'nadie',
        explica: helpers.length > 0 ? `Captura de vuelta ${piecesAt(after, helpers, notacion)}.` : `Ninguna pieza tuya llega a ${square}.`,
      };
    },
  };
};

const pieza = (azar: () => number) => elige(azar, ['r', 'b', 'n', 'q', 'p', 'p', 'n', 'b', 'r']);
const medio = (azar: () => number, min: number, max: number) => {
  const n = entre(azar, min, max);
  const letters = Array.from({ length: n }, (_, i) => (i % 2 ? pieza(azar) : pieza(azar).toUpperCase()));
  return arma(reparte(azar, ['K', 'k', ...letters]), elige(azar, ['w', 'b']));
};
const nuevasColgadas = (min: number, max: number): Ranura => intenta((azar) => {
  const fen = medio(azar, min, max);
  if (!fen || !isClear(load(fen))) return undefined;
  const all = [...estados(load(fen)).values()];
  const hanging = all.filter((s) => s === 'colgada').length;
  return hanging >= 1 && hanging <= 3 && all.includes('defendida') ? `cuelgan|${fen}` : undefined;
}, 12000);
const nuevaProtege: Ranura = intenta((azar) => {
  const fen = medio(azar, 5, 7);
  if (!fen) return undefined;
  const pos = load(fen);
  if (!isClear(pos)) return undefined;
  const mine = [...estados(pos)].filter(([s, e]) => e === 'colgada' && pos.board[pos.turn].has(parseSquare(s)!));
  if (mine.length !== 1 || valor(pos, mine[0]![0]) < 3) return undefined;
  const right = legalMoves(pos).filter((u) => defiendeBien(pos, u, mine[0]![0]) === 'si');
  return right.length >= 1 && right.length <= 5 ? `protege|${fen}|${mine[0]![0]}` : undefined;
}, 12000);

export const defendida: Leccion = {
  id: 'defendida',
  tareas: { estado, cuelgan, protege },
  pasos: [
    idea('Concepto', 'Atacada y sin defensa: colgada', ['El caballo ataca al peón de d5 y ninguna pieza negra captura de vuelta en esa casilla. El peón está colgado: se puede tomar gratis.'], { fen: '7k/8/8/3p4/8/2N5/8/K7 w - - 0 1', foco: 'd5', flechas: [{ desde: 'c3', hasta: 'd5', papel: 'ataca' }] }),
    haz('estado|7k/8/8/8/8/5n2/8/K2R1B2 w - - 0 1|d1'),
    idea('Contraste', 'Atacada, pero defendida', ['Ahora el peón de e6 defiende al de d5: si el caballo captura, el peón captura de vuelta.', 'Defender es eso: poder capturar en la casilla de una compañera después de que la tomen.'], { fen: '7k/8/4p3/3p4/8/2N5/8/K7 w - - 0 1', foco: 'd5', flechas: [{ desde: 'c3', hasta: 'd5', papel: 'ataca' }, { desde: 'e6', hasta: 'd5', papel: 'defiende' }] }),
    haz('estado|7k/6p1/5n2/8/8/8/5R2/K7 w - - 0 1|f6'),
    haz('cuelgan|6k1/5ppp/2b5/8/4n3/8/2R2PPP/4B1K1 w - - 0 1'),
    idea('Error común', 'El peón no defiende hacia el frente', ['El peón de d4 no protege al caballo de d5: los peones capturan en diagonal. El que sí lo defiende es el de c4.'], { fen: '7k/8/8/3N4/2PP4/8/8/K2r4 w - - 0 1', foco: 'd5', flechas: [{ desde: 'c4', hasta: 'd5', papel: 'defiende' }] }),
    haz('protege|3r3k/8/8/3N4/8/8/2P5/K4B2 w - - 0 1|d5'),
  ],
  bloques: {
    propia: [nuevasColgadas(4, 6), nuevaProtege, nuevasColgadas(5, 7), nuevaProtege, nuevasColgadas(6, 8), nuevaProtege],
    examen: [nuevasColgadas(6, 8), nuevasColgadas(6, 8), nuevasColgadas(6, 9), nuevasColgadas(7, 9), nuevaProtege, nuevaProtege, nuevaProtege, nuevaProtege],
    repaso: [nuevasColgadas(6, 8), nuevaProtege, nuevasColgadas(6, 9), nuevaProtege],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Casilla segura

/** Lo que pierde la pieza movida si el rival captura en su nueva casilla. */
const pierde = (pos: Chess, uci: string) => cambio(play(pos, uci), uci.slice(2, 4));
const salidasDe = (pos: Chess, square: string) => legalMoves(pos).filter((u) => u.slice(0, 2) === square).map((u) => u.slice(2, 4));

/** `seguras|fen|casilla`: marcar los destinos donde el rival no gana material. */
const seguras: Constructor = ([fen, square], id, notacion) => {
  const pos = load(fen!);
  const all = salidasDe(pos, square!);
  const right = all.filter((to) => pierde(pos, square! + to) === 0);
  const guards = (to: string) => pointingAt(play(pos, square! + to), to, pos.turn === 'white' ? 'black' : 'white');
  const roleAt = (s: string) => pos.board.get(parseSquare(s)!)!.role;
  // La razón se pregunta sobre una casilla peligrosa que vigila una sola pieza.
  const danger = all.find((to) => !right.includes(to) && guards(to).length === 1);
  const guard = danger && guards(danger)[0]!;
  return {
    id,
    titulo: `¿Dónde está ${participio(pos, square!, 'segur')} ${pieceAt(pos, square!, notacion)}?`,
    texto: 'Marca todas las casillas a las que puede ir sin que el rival gane material al capturarla.',
    vista: { fen: fen!, foco: square!, destinos: all },
    accion: { tipo: 'casillas', varias: true, ninguna: 'Ninguna es segura' },
    revisa: (r) => {
      const said = r[0] === 'ninguna' ? [] : r;
      const extra = said.filter((s) => !right.includes(s));
      const missing = right.filter((s) => !said.includes(s));
      if (extra.length + missing.length === 0) return { bien: true, texto: right.length === 0 ? 'En todas la captura el rival con ganancia.' : 'En las demás, el rival ganaría material.' };
      return { bien: false, clase: extra.length > 0 ? 'amenaza-no-vista' : 'calculo-incompleto', sobran: extra, texto: [extra.length > 0 ? (all.includes(extra[0]!) ? `En ${list(extra)} el rival sí gana material.` : 'Marcaste una casilla a la que no llega.') : '', missing.length > 0 ? `Falta${missing.length > 1 ? 'n' : ''} ${missing.length}.` : ''].filter(Boolean).join(' ') };
    },
    correcta: right.length > 0 ? right : ['ninguna'],
    solucion: {
      texto: `${right.length > 0 ? `Seguras: ${list(right)}. ` : 'Ninguna es segura. '}Las demás las vigila el rival: así se ve quién captura en cada una.`,
      vista: { destinos: right, flechas: all.filter((to) => !right.includes(to)).flatMap((to) => guards(to).map((desde) => ({ desde, hasta: to, papel: 'defiende' as const }))) },
    },
    pista: 'Para cada casilla con círculo, pregunta qué pieza rival llega ahí. No olvides los peones.',
    ...(guard ? {
      razon: {
        pregunta: `${capitalize(pieceAt(pos, square!, 'palabras'))} no estaría ${participio(pos, square!, 'segur')} en ${danger}. ¿Quién vigila esa casilla?`,
        opciones: (['pawn', 'knight', 'bishop', 'rook', 'king'] as const).map((role) => ({ id: role, texto: capitalize(roleName(role)) })),
        correcta: roleAt(guard),
        explica: `${capitalize(pieceAt(pos, guard, notacion))} vigila ${danger}.`,
      },
    } : {}),
  };
};

const vigiladas = (pos: Chess, square: string) => pointingAt(pos, square, pos.turn === 'white' ? 'black' : 'white').length > 0;
/** Camino más corto sin pisar casillas vigiladas. */
function caminoSeguro(fen: string, from: string, goal: string, max = 3): string[] | undefined {
  let level = [{ at: from, pos: loadLoose(fen), line: [] as string[] }];
  const seen = new Set([from]);
  for (let i = 0; i < max; i++) {
    const next: typeof level = [];
    for (const node of level) {
      for (const s of node.pos.dests(parseSquare(node.at)!)) {
        const to = makeSquare(s);
        if (seen.has(to) || node.pos.board.occupied.has(s)) continue;
        const pos = playQuiet(node.pos, node.at + to);
        if (vigiladas(pos, to)) continue;
        const line = [...node.line, node.at + to];
        if (to === goal) return line;
        seen.add(to);
        next.push({ at: to, pos, line });
      }
    }
    level = next;
  }
  return undefined;
}
/** `viaje|fen|desde|hasta`: llegar sin pisar casillas vigiladas. */
const viaje: Constructor = ([fen, from, goal], id, notacion) => {
  const right = caminoSeguro(fen!, from!, goal!)!;
  const pos = loadLoose(fen!);
  return {
    id,
    titulo: `Lleva ${pieceAt(pos, from!, notacion)} a ${goal}`,
    texto: `El rival no mueve. Llega en ${right.length} jugadas sin detenerte en una casilla que él vigile ni capturar nada.`,
    vista: { fen: fen!, foco: from!, destinos: [goal!] },
    accion: { tipo: 'ruta', jugadas: right.length, llego: (done) => done.at(-1)?.slice(2, 4) === goal },
    revisa: (r) => {
      let current = pos;
      for (const uci of r) {
        if (current.board.occupied.has(parseSquare(uci.slice(2, 4))!)) return { bien: false, clase: 'regla', texto: 'Aquí se trata de llegar sin capturar.' };
        current = playQuiet(current, uci);
        if (vigiladas(current, uci.slice(2, 4))) return { bien: false, clase: 'amenaza-no-vista', texto: `En ${uci.slice(2, 4)} te captura ${piecesAt(current, pointingAt(current, uci.slice(2, 4), pos.turn === 'white' ? 'black' : 'white'), notacion)}.` };
      }
      return r.at(-1)?.slice(2, 4) === goal ? { bien: true, texto: 'Ninguna parada estaba vigilada.' } : { bien: false, clase: 'calculo-incompleto', texto: 'Se acabaron las jugadas sin llegar. Busca un camino más corto.' };
    },
    correcta: right,
    solucion: { texto: `Un camino: ${list(right.map((u) => u.slice(2, 4)))}.`, vista: { flechas: right.map((u, i) => ({ desde: u.slice(0, 2), hasta: u.slice(2, 4), papel: 'ataca' as const, numero: i + 1 })) } },
    pista: 'Primero localiza qué casillas vigila cada pieza rival.',
  };
};

const CLASES: Record<string, string> = { dama: 'q', torre: 'r', alfil: 'b', caballo: 'n', peon: 'p' };
const nuevaSegura = (kind: string): Ranura => intenta((azar) => {
  const turn = elige(azar, ['w', 'b'] as const);
  const [m, t] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const [home] = turn === 'w' ? ['2'] : ['7'];
  const fixed: Record<string, string> = kind === 'peon' ? { [`${elige(azar, [...'abcdefgh'])}${home}`]: m('p') } : {};
  const pieces = reparte(azar, [...(kind === 'peon' ? [] : [m(CLASES[kind]!)]), m('k'), t('k'), ...Array.from({ length: entre(azar, 2, 4) }, () => t(elige(azar, ['p', 'p', 'n', 'b', 'r']))), ...(azar() < 0.5 ? [m('p')] : [])], fixed);
  const square = kind === 'peon' ? Object.keys(fixed)[0]! : Object.keys(pieces).find((s) => pieces[s] === m(CLASES[kind]!))!;
  const fen = arma(pieces, turn);
  if (!fen) return undefined;
  const pos = load(fen);
  if (!isClear(pos)) return undefined;
  const all = salidasDe(pos, square);
  // Sin capturas entre los destinos: ahí la cuenta sería otra.
  if (all.length < (kind === 'peon' ? 2 : 3) || all.length > (kind === 'dama' ? 18 : 12) || all.some((s) => pos.board.occupied.has(parseSquare(s)!))) return undefined;
  const right = all.filter((to) => pierde(pos, square + to) === 0);
  const wrong = all.length - right.length;
  if (wrong < (kind === 'peon' ? 1 : 2) || right.length > (kind === 'dama' ? 9 : 6) || (right.length === 0 && azar() < 0.7)) return undefined;
  return `seguras|${fen}|${square}`;
}, 12000);
const nuevoViaje: Ranura = intenta((azar) => {
  const turn = elige(azar, ['w', 'b'] as const);
  const [m, t] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const letter = m(elige(azar, ['n', 'r', 'b', 'n']));
  const pieces = reparte(azar, [letter, m('k'), t('k'), ...Array.from({ length: entre(azar, 3, 4) }, () => t(elige(azar, ['p', 'n', 'b', 'r', 'p'])))]);
  const from = Object.keys(pieces).find((s) => pieces[s] === letter)!;
  const fen = arma(pieces, turn);
  if (!fen || load(fen).isCheck()) return undefined;
  const pos = load(fen);
  const goal = makeSquare(entre(azar, 0, 63));
  if (pieces[goal] || vigiladas(pos, from)) return undefined;
  const right = caminoSeguro(fen, from, goal);
  if (right?.length !== 2) return undefined;
  // Tiene que haber al menos un camino igual de corto que sí pasa por peligro.
  const risky = [...pos.dests(parseSquare(from)!)].filter((s) => !pos.board.occupied.has(s) && vigiladas(playQuiet(pos, from + makeSquare(s)), makeSquare(s)));
  return risky.some((s) => playQuiet(pos, from + makeSquare(s)).dests(s).has(parseSquare(goal)!)) ? `viaje|${fen}|${from}|${goal}` : undefined;
}, 12000);

export const casillaSegura: Leccion = {
  id: 'casilla-segura',
  tareas: { seguras, viaje },
  pasos: [
    idea('Concepto', 'Mira la casilla desde el otro lado', ['Antes de soltar la pieza, pregunta: ¿qué pieza rival puede capturar aquí? Una casilla es segura si el rival no gana material al capturarte.', 'En d4 la torre está segura. En c4 o en e4 la tomaría el peón de d5.'], { fen: '6k1/5ppp/8/3p4/8/8/3R1PPP/6K1 w - - 0 1', foco: 'd2', destinos: ['d4'], flechas: [{ desde: 'd5', hasta: 'c4', papel: 'defiende' }, { desde: 'd5', hasta: 'e4', papel: 'defiende' }] }),
    haz('seguras|6k1/6p1/8/2p5/8/8/8/1K1N4 w - - 0 1|d1'),
    idea('Contraste', 'Atacada, pero segura', ['La torre negra vigila d4. Pero si captura al caballo ahí, el peón de c3 la toma de vuelta: daría 5 por 3. El caballo estaría seguro.', 'Con un peón rival sería distinto: daría 1 por 3.'], { fen: '3r2k1/8/8/8/8/2P2N2/8/K7 w - - 0 1', foco: 'f3', flechas: [{ desde: 'd8', hasta: 'd4', papel: 'ataca' }, { desde: 'c3', hasta: 'd4', papel: 'defiende' }] }),
    haz('seguras|3r2k1/8/8/8/8/2P2N2/8/7K w - - 0 1|f3'),
    haz('viaje|6k1/8/3p4/8/8/2p5/8/K3N3 w - - 0 1|e1|d5'),
  ],
  bloques: {
    propia: [nuevaSegura('caballo'), nuevaSegura('torre'), nuevoViaje, nuevaSegura('alfil'), nuevaSegura('peon'), nuevaSegura('dama')],
    examen: [nuevaSegura('caballo'), nuevaSegura('torre'), nuevaSegura('alfil'), nuevaSegura('dama'), nuevaSegura('peon'), nuevoViaje, nuevoViaje, nuevaSegura('caballo')],
    repaso: [nuevaSegura('caballo'), nuevaSegura('torre'), nuevoViaje, nuevaSegura('alfil')],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};
