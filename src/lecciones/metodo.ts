/** Etapa 2, última parte: salvar piezas, ver amenazas, evaluar y el método completo. */
import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import { comoSalva, type Salvada } from '../analysis/respuestas.ts';
import { BIG_LOSS, winLoss } from '../analysis/score.ts';
import { buenas, carga, deReales, posicionDe, real } from '../content/reales.ts';
import type { Real } from '../content/types.ts';
import { cambio, saldo } from '../rules/cambios.ts';
import { pointingAt } from '../rules/captures.ts';
import { capitalize, list, pieceAt, piecesAt, pronounAt, quoted, roleName, type Notation } from '../rules/names.ts';
import { fenOf, isLegal, legalMoves, material, passTurn, PIECE_VALUE, play } from '../rules/position.ts';
import type { Constructor, Juicio, Razon, Tarea, Vista } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import { participio, puntos } from './seguridad.ts';
import type { Leccion } from './types.ts';

export const vistaDe = (r: Real): Vista => ({ fen: r.fen, orientacion: posicionDe(r).turn, ...(r.previa ? { previa: [r.previa] } : {}) });
export const turnoDe = (pos: Chess) => `Juegan las ${pos.turn === 'white' ? 'blancas' : 'negras'}.`;
const flecha = (uci: string, papel: 'ataca' | 'defiende' = 'ataca') => ({ desde: uci.slice(0, 2), hasta: uci.slice(2, 4), papel });
export const mejor = (j: NonNullable<Real['j']>) => Object.keys(j).reduce((a, b) => (j[b]![0] > j[a]![0] ? b : a));

/** «Txd5 y captura la torre de d5». `pos` es la posición donde se hace la jugada. */
export function loQueHace(pos: Chess, uci: string, notacion: Notation): string {
  const to = parseSquare(uci.slice(2, 4))!;
  const target = pos.board.get(to);
  const after = play(pos, uci);
  const text = quoted(pos, uci, notacion);
  if (after.isCheckmate()) return `${text}, que es jaque mate`;
  return target && target.color !== pos.turn ? `${text}, que captura ${roleName(target.role)}` : text;
}
/** Por qué una jugada no basta, según el análisis guardado. No revela la solución. */
export const consecuencia = (pos: Chess, r: Real, uci: string, notacion: Notation): string => {
  const [value, reply] = r.j![uci]!;
  const best = r.j![mejor(r.j!)]![0];
  const grave = winLoss(best, value) >= BIG_LOSS;
  const after = play(pos, uci);
  if (!reply) return after.isEnd() ? 'Con esa jugada la partida termina sin que ganes.' : 'Había algo bastante mejor.';
  return `El rival responde ${loQueHace(after, reply, notacion)}. ${grave ? 'Es un error grande.' : 'No pierde de inmediato, pero había algo mejor.'}`;
};

// --- Salvar una pieza

const COMO: Record<Salvada, string> = {
  mover: 'Moverla a una casilla segura', defender: 'Defenderla con otra pieza', capturar: 'Capturar a la que ataca', interponer: 'Interponer una pieza en el camino', otra: 'Nada de lo anterior',
};
const explicaComo = (kind: Salvada) => ({ mover: 'La pieza atacada se va.', defender: 'La pieza se queda, pero ahora otra recaptura.', capturar: 'La jugada elimina a la pieza que atacaba.', interponer: 'La jugada tapa la línea entre el atacante y tu pieza.', otra: 'La pieza sigue atacada igual que antes.' })[kind];
const opcionesComo = (Object.keys(COMO) as Salvada[]).map((k) => ({ id: k, texto: COMO[k] }));
const riesgoTexto = (pos: Chess, square: string, notacion: Notation) => {
  const rival = pos.turn === 'white' ? 'black' as const : 'white' as const;
  const from = pointingAt(pos, square, rival);
  return `${capitalize(pronounAt(pos, square))} ataca${from.length > 1 ? 'n' : ''} ${piecesAt(pos, from, notacion)}. Si no haces nada, pierdes ${puntos(cambio(passTurn(pos), square))}.`;
};

/** `como|id|jugada`: clasificar una respuesta que sí funciona. */
const como: Constructor = ([key, uci], id, notacion) => {
  const r = real('salvar', key!);
  const pos = posicionDe(r);
  const right = comoSalva(pos, uci!, r.s!);
  return {
    id,
    titulo: `¿Cómo salva esta jugada ${pieceAt(pos, r.s!, notacion).replace(/^el /, 'al ').replace(/^la /, 'a la ')}?`,
    texto: `La flecha muestra ${quoted(pos, uci!, notacion)}.`,
    vista: { ...vistaDe(r), foco: r.s!, flechas: [flecha(uci!)] },
    accion: { tipo: 'opcion', opciones: opcionesComo },
    revisa: ([x]) => (x === right ? { bien: true, texto: explicaComo(right) } : { bien: false, clase: 'concepto-faltante', texto: 'Mira de dónde sale la flecha, dónde llega y quién atacaba.' }),
    correcta: [right],
    solucion: { texto: `${COMO[right]}. ${explicaComo(right)}` },
    pista: 'Primero busca quién ataca a la pieza marcada.',
  };
};
/** `salva|id` */
const salva: Constructor = ([key], id, notacion) => {
  const r = real('salvar', key!);
  const pos = posicionDe(r);
  const ok = buenas(r.j!);
  const best = mejor(r.j!);
  return {
    id,
    titulo: `Salva ${pieceAt(pos, r.s!, notacion)}`,
    texto: `${turnoDe(pos)} Compara las cuatro respuestas antes de elegir.`,
    vista: { ...vistaDe(r), foco: r.s! },
    accion: { tipo: 'jugada' },
    revisa: ([x]) => {
      if (ok.includes(x!)) return { bien: true, texto: 'La pieza queda a salvo y tu posición no empeora.' };
      const kind = comoSalva(pos, x!, r.s!);
      const fails = kind === 'mover' && cambio(play(pos, x!), x!.slice(2, 4)) > 0;
      return { bien: false, clase: kind === 'otra' ? 'amenaza-no-vista' : 'calculo-incompleto', ...(fails ? { repasar: 'casilla-segura' } : {}), texto: `${fails ? 'En esa casilla también la capturan. ' : ''}${consecuencia(pos, r, x!, notacion)}` };
    },
    correcta: [best],
    solucion: { texto: `${riesgoTexto(pos, r.s!, notacion)} La mejor respuesta es ${quoted(pos, best, notacion)}. ${COMO[comoSalva(pos, best, r.s!)]}.`, vista: { flechas: [flecha(best)] } },
    pista: riesgoTexto(pos, r.s!, notacion),
    razon: ([x]) => ({ pregunta: '¿Cómo la salvas?', opciones: opcionesComo, correcta: comoSalva(pos, x!, r.s!), explica: `Tu jugada fue de este tipo: ${COMO[comoSalva(pos, x!, r.s!)].toLowerCase()}. ${explicaComo(comoSalva(pos, x!, r.s!))}` }),
  };
};
const nuevoComo = (t: string) => deReales('salvar', 'como', [t], [0, 3], (r) => `|${mejor(r.j!)}`);
const nuevaSalva = (t: string) => deReales('salvar', 'salva', [t], [1, 3]);
const nuevaSalva2 = (t: string) => deReales('salvar', 'salva', [t], [2, 3]);

/** `salvaaqui|fen|casilla`: ejemplo propio, resuelto con las reglas. */
const salvaAqui: Constructor = ([fen, square], id, notacion) => {
  const pos = posicionDe({ id: '', fen: fen!, t: '' });
  const right = legalMoves(pos).filter((u) => u.slice(0, 2) === square && cambio(play(pos, u), u.slice(2, 4)) === 0);
  return {
    id,
    titulo: `Salva ${pieceAt(pos, square!, notacion)}`,
    texto: `Está ${participio(pos, square!, 'atacad')} por una pieza que vale menos. Llévala a una casilla segura.`,
    vista: { fen: fen!, foco: square! },
    accion: { tipo: 'jugada' },
    revisa: ([r]) => (r!.slice(0, 2) !== square ? { bien: false, clase: 'mala-evaluacion', texto: 'Aunque la defiendas, el rival la cambia por algo que vale menos.' }
      : right.includes(r!) ? { bien: true, texto: 'Ahí el rival no gana material.' }
      : { bien: false, clase: 'calculo-incompleto', repasar: 'casilla-segura', texto: `En ${r!.slice(2, 4)} el rival todavía gana material.` }),
    correcta: [right[0]!],
    solucion: { texto: `Casillas seguras: ${list(right.map((u) => u.slice(2, 4)))}.`, vista: { destinos: right.map((u) => u.slice(2, 4)) } },
    pista: 'Revisa cada casilla de llegada desde el lado del rival.',
  };
};

export const salvarPieza: Leccion = {
  id: 'salvar-pieza',
  finito: true,
  datos: carga('salvar'),
  tareas: { como, salva, aqui: salvaAqui },
  pasos: [
    idea('Concepto', 'Defender no siempre basta', ['El peón de b4 ataca al caballo. El peón de b2 lo defiende, pero el rival daría 1 punto por 3.', 'Cuando el atacante vale menos, lo normal es mover la pieza.'], { fen: '4k3/p4ppp/8/8/1p6/2N5/PPP2PPP/4K3 w - - 0 1', foco: 'c3', flechas: [{ desde: 'b4', hasta: 'c3', papel: 'ataca' }, { desde: 'b2', hasta: 'c3', papel: 'defiende' }] }),
    haz('aqui|4k3/p4ppp/8/8/1p6/2N5/PPP2PPP/4K3 w - - 0 1|c3'),
    idea('Concepto', 'Cuatro respuestas', ['Moverla a una casilla segura, defenderla, capturar a la que ataca o interponer algo en el camino.', 'La torre negra ataca al alfil de d3. La flecha 1 lo mueve, la 2 lo defiende y la 3 captura a la torre.'], { fen: '3r2k1/5ppp/8/B7/8/3B4/5PPP/R5K1 w - - 0 1', foco: 'd3', flechas: [{ desde: 'd3', hasta: 'e4', papel: 'ataca', numero: 1 }, { desde: 'a1', hasta: 'd1', papel: 'ataca', numero: 2 }, { desde: 'a5', hasta: 'd8', papel: 'ataca', numero: 3 }] }),
    haz('aqui|6k1/5ppp/8/3p4/4R3/8/5PPP/6K1 w - - 0 1|e4'),
  ],
  bloques: {
    propia: [nuevoComo('mover'), nuevoComo('defender'), nuevoComo('capturar'), nuevaSalva('capturar'), nuevaSalva('mover'), nuevaSalva('defender')],
    examen: [nuevoComo('interponer'), nuevoComo('capturar'), nuevaSalva2('mover'), nuevaSalva2('mover'), nuevaSalva2('defender'), nuevaSalva2('capturar'), nuevaSalva2('capturar'), nuevaSalva2('defender')],
    repaso: [nuevaSalva2('mover'), nuevaSalva2('defender'), nuevaSalva2('capturar'), nuevoComo('defender')],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Qué quiere el rival

const dicho = (r: Real, moves: string[], notacion: Notation) => { const other = passTurn(posicionDe(r)); return moves.map((u) => loQueHace(other, u, notacion)); };
/** `quiere|id`: hacer la jugada que el rival amenaza. */
const quiere: Constructor = ([key], id, notacion) => {
  const r = real('amenaza', key!);
  const pos = posicionDe(r);
  const other = passTurn(pos);
  const right = r.t === 'nada' ? ['ninguna'] : r.a![0];
  const rival = other.turn === 'white' ? 'blancas' : 'negras';
  return {
    id,
    titulo: '¿Qué amenaza tu rival?',
    texto: `Tú llevas las ${pos.turn === 'white' ? 'blancas' : 'negras'}. Imagina que no juegas y a las ${rival} les toca otra vez: haz la jugada que más te dolería.`,
    vista: { ...vistaDe(r), pasa: true },
    accion: { tipo: 'jugada', ninguna: 'No hay amenaza seria' },
    revisa: ([x]) => {
      if (right.includes(x!)) return { bien: true, texto: r.t === 'nada' ? 'Aunque jugara dos veces seguidas, no ganaría nada importante.' : `Eso amenaza: ${dicho(r, [x!], notacion)[0]}.` };
      if (r.t === 'nada') return { bien: false, clase: 'mala-evaluacion', texto: 'Esa jugada no le gana nada importante. Aquí no hay amenaza seria.' };
      if (x === 'ninguna') return { bien: false, clase: 'amenaza-no-vista', texto: r.t === 'mate' ? 'Sí la hay, y es la más grave de todas. Busca jaques.' : 'Sí la hay. Revisa qué piezas tuyas puede capturar con ganancia.' };
      return { bien: false, clase: 'amenaza-no-vista', texto: r.t === 'mate' ? 'Hay algo todavía peor. Empieza por los jaques: ¿alguno es mate?' : 'Hay algo que te cuesta más material.' };
    },
    correcta: [right[0]!],
    solucion: { texto: r.t === 'nada' ? 'No hay amenaza seria: ningún jaque mate y ninguna captura con ganancia.' : `La amenaza es ${list(dicho(r, right, notacion))}.`, ...(r.t === 'nada' ? {} : { vista: { flechas: right.map((u) => flecha(u)) } }) },
    pista: 'En orden: ¿puede dar jaque mate?, ¿puede capturar algo colgado?, ¿puede tomar algo que valga más de lo que entrega?',
  };
};
/** ¿Qué quería el rival? Las opciones falsas son piezas que de verdad no podía ganar. */
const queQueria = (r: Real, notacion: Notation): Razon | undefined => {
  const other = passTurn(posicionDe(r));
  const mine = other.turn === 'white' ? 'black' as const : 'white' as const;
  const roleAt = (u: string) => other.board.getRole(parseSquare(u.slice(2, 4))!);
  const captures = r.a![0].filter((u) => roleAt(u) && saldo(other, u) >= 1);
  const right = r.t === 'mate' ? 'mate' : captures[0] && roleAt(captures[0]);
  if (!right) return undefined;
  const safe = (['queen', 'rook', 'bishop', 'knight', 'pawn'] as const).filter((role) => {
    const squares = [...other.board.pieces(mine, role)].map(makeSquare);
    return squares.length > 0 && !r.a![0].some((u) => roleAt(u) === role) && squares.every((s) => cambio(other, s) === 0);
  }).slice(0, 2);
  return {
    pregunta: '¿Cuál era la amenaza más seria?',
    opciones: [
      { id: 'mate', texto: 'Dar jaque mate' },
      ...[...(right === 'mate' ? [] : [right]), ...safe].toSorted((a, b) => PIECE_VALUE[b] - PIECE_VALUE[a]).map((role) => ({ id: role, texto: `Ganar material capturando ${UNA[role]}` })),
      { id: 'nada', texto: 'No había ninguna' },
    ],
    correcta: right,
    explica: `El rival amenazaba ${dicho(r, [right === 'mate' ? r.a![0][0]! : captures[0]!], notacion)[0]}.`,
  };
};
const UNA = { queen: 'una dama', rook: 'una torre', bishop: 'un alfil', knight: 'un caballo', pawn: 'un peón', king: 'el rey' };
/** `resuelve|id` */
const resuelve: Constructor = ([key], id, notacion) => {
  const r = real('responde', key!);
  const pos = posicionDe(r);
  const ok = buenas(r.j!);
  const best = mejor(r.j!);
  const threat = r.a![0][0]!;
  const said = dicho(r, [threat], notacion)[0]!;
  return {
    id,
    titulo: 'Resuelve la amenaza',
    texto: `${turnoDe(pos)} Descubre qué quiere el rival y contesta.`,
    vista: vistaDe(r),
    accion: { tipo: 'jugada' },
    revisa: ([x]) => {
      if (ok.includes(x!)) return { bien: true, texto: 'La amenaza ya no le funciona.' };
      const reply = r.j![x!]?.[1];
      return { bien: false, clase: reply === threat ? 'amenaza-no-vista' : 'calculo-incompleto', texto: consecuencia(pos, r, x!, notacion) };
    },
    correcta: [best],
    solucion: { texto: `La amenaza era ${said}. La mejor respuesta es ${quoted(pos, best, notacion)}.`, vista: { flechas: [flecha(best), flecha(threat, 'defiende')] } },
    pista: `La amenaza es ${said}.`,
    razon: ([x]) => (ok.includes(x!) ? queQueria(r, notacion) : undefined),
  };
};
/** `veamenaza|fen|jugadas`: ejemplo propio con mate en una del rival. */
const veAmenaza: Constructor = ([fen, moves], id, notacion) => {
  const pos = posicionDe({ id: '', fen: fen!, t: '' });
  const other = passTurn(pos);
  const right = moves!.split(' ');
  return {
    id,
    titulo: '¿Qué amenaza tu rival?',
    texto: `Tú llevas las ${pos.turn === 'white' ? 'blancas' : 'negras'}. Haz la jugada que el rival haría si le tocara otra vez.`,
    vista: { fen: fen!, pasa: true, orientacion: pos.turn },
    accion: { tipo: 'jugada' },
    revisa: ([x]) => (right.includes(x!) ? { bien: true, texto: `Eso amenaza: ${loQueHace(other, x!, notacion)}.` } : { bien: false, clase: 'amenaza-no-vista', texto: 'Hay algo que te dolería más. Empieza por los jaques y sigue con las capturas.' }),
    correcta: [right[0]!],
    solucion: { texto: `La amenaza es ${loQueHace(other, right[0]!, notacion)}.`, vista: { flechas: [flecha(right[0]!)] } },
    pista: 'Primero jaques, después capturas.',
  };
};
export const amenaza: Leccion = {
  id: 'amenaza',
  finito: true,
  datos: carga('amenaza', 'responde'),
  tareas: { quiere, resuelve, ve: veAmenaza },
  pasos: [
    idea('Concepto', 'Imagina que el rival juega dos veces', ['Una amenaza es lo que haría el rival si pudiera jugar otra vez. Pregúntatelo después de cada jugada suya.', 'Aquí la dama de f6 y el alfil de c5 apuntan a f2. Si las blancas se distraen, la dama captura ahí y es mate.'], { fen: 'rnb1k1nr/pppp1ppp/5q2/2b1p3/4P3/P1N5/1PPP1PPP/R1BQKBNR w KQkq - 1 4', flechas: [{ desde: 'f6', hasta: 'f2', papel: 'ataca' }, { desde: 'c5', hasta: 'f2', papel: 'ataca' }] }),
    haz('ve|6k1/r4ppp/8/8/8/8/1P3PPP/3R2K1 b - - 0 1|d1d8'),
    idea('Concepto', 'Busca en este orden', ['Primero jaque mate, luego capturas de piezas colgadas y luego ataques a algo que vale más.', 'La jugada del peón a e5 atacó al caballo: vale 3 y el peón 1. La amenaza es capturarlo.'], { fen: '6k1/4pppp/8/8/3N4/8/5PPP/6K1 b - - 0 1', previa: ['e7e5'], flechas: [{ desde: 'e5', hasta: 'd4', papel: 'ataca' }] }),
    haz('ve|6k1/5ppp/2n5/3bp3/8/4NQ2/5PPP/6K1 w - - 0 1|d5f3'),
  ],
  bloques: {
    propia: [deReales('amenaza', 'quiere', ['gana'], [0, 2]), deReales('amenaza', 'quiere', ['mate'], [0, 2]), deReales('responde', 'resuelve', ['gana'], [0, 2]), deReales('amenaza', 'quiere', ['nada'], [0, 2]), deReales('responde', 'resuelve', ['mate'], [0, 2]), deReales('amenaza', 'quiere', ['gana'], [0, 2])],
    examen: [deReales('amenaza', 'quiere', ['gana'], [1, 2]), deReales('amenaza', 'quiere', ['gana'], [1, 2]), deReales('amenaza', 'quiere', ['mate'], [1, 2]), deReales('amenaza', 'quiere', ['nada'], [1, 2]), deReales('responde', 'resuelve', ['gana'], [1, 2]), deReales('responde', 'resuelve', ['gana'], [1, 2]), deReales('responde', 'resuelve', ['mate'], [1, 2]), deReales('amenaza', 'quiere', ['mate', 'nada'], [1, 2])],
    repaso: [deReales('amenaza', 'quiere', ['gana', 'mate'], [1, 2]), deReales('amenaza', 'quiere', ['nada', 'gana'], [1, 2]), deReales('responde', 'resuelve', ['gana', 'mate'], [1, 2]), deReales('responde', 'resuelve', ['gana'], [1, 2])],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Evaluar

const GRADOS: [string, string][] = [['2', 'Blancas, mucho mejor'], ['1', 'Blancas, un poco mejor'], ['0', 'Parejos'], ['-1', 'Negras, un poco mejor'], ['-2', 'Negras, mucho mejor']];
const SENALES: [string, string][] = [['rey', 'Un rey corre peligro inmediato'], ['colgada', 'Hay algo que se gana capturando'], ['material', 'Un bando tiene más material y nada más urgente'], ['igual', 'Nada desequilibra la posición']];
/** `veredicto|id` */
const veredicto: Constructor = ([key], id, notacion) => {
  const r = real('evaluar', key!);
  const pos = posicionDe(r);
  const [move, [score]] = Object.entries(r.j!)[0]!;
  const white = pos.turn === 'white' ? score : -score;
  const size = r.t === 'igual' ? 0 : r.t === 'poco' ? 1 : 2;
  const right = String(size * Math.sign(white) || 0);
  const why = r.t === 'poco' ? 'material' : r.t;
  const said = GRADOS.find(([g]) => g === right)![1];
  const [w, b] = [material(pos, 'white'), material(pos, 'black')];
  const because = r.t === 'rey' ? `Con ${quoted(pos, move, notacion)} hay jaque mate. El rey manda sobre el material.`
    : r.t === 'colgada' ? `${capitalize(loQueHace(pos, move, notacion))}, gana material.`
    : w === b ? `Material igual, ${w} a ${b}, y nadie amenaza nada serio.` : `Material: blancas ${w}, negras ${b}. No hay peligro para los reyes ni piezas que ganar.`;
  const judge = (x: string): Juicio => {
    const off = Math.abs(Number(x) - Number(right));
    if (off <= 1) return { bien: true, texto: `${off === 0 ? `Coincide con Stockfish: ${said.toLowerCase()}.` : `Cerca. Stockfish dice: ${said.toLowerCase()}.`} ${because}` };
    return { bien: false, clase: 'mala-evaluacion', ...(r.t === 'rey' ? { repasar: 'amenaza' } : {}), texto: 'Stockfish no lo ve así. Revisa las tres señales en orden: rey, piezas que se pueden ganar, material.' };
  };
  return {
    id,
    titulo: '¿Quién está mejor?',
    texto: `${turnoDe(pos)} Da tu veredicto y después la razón.`,
    vista: vistaDe(r),
    accion: { tipo: 'opcion', opciones: GRADOS.map(([g, texto]) => ({ id: g, texto })) },
    revisa: ([x]) => judge(x!),
    correcta: [right],
    solucion: { texto: `Stockfish: ${said.toLowerCase()}. ${because}`, ...(r.t === 'rey' || r.t === 'colgada' ? { vista: { flechas: [flecha(move)] } } : {}) },
    pista: 'Primero los reyes, después lo que se puede ganar ya, y al final la suma de puntos. Fíjate a quién le toca.',
    razon: { pregunta: '¿Qué señal lo decide?', opciones: SENALES.map(([k, texto]) => ({ id: k, texto })), correcta: why, explica: because },
  };
};
/** `senal|fen|señal|grado|jugada`: ejemplo propio de la lección. */
const senal: Constructor = ([fen, why, grade, move], id, notacion) => {
  const pos = posicionDe({ id: '', fen: fen!, t: '' });
  const text = SENALES.find(([k]) => k === why)![1];
  return {
    id,
    titulo: '¿Qué señal decide aquí?',
    texto: `${turnoDe(pos)} Revisa en orden: rey, piezas que se pueden ganar, material.`,
    vista: { fen: fen! },
    accion: { tipo: 'opcion', opciones: SENALES.map(([k, texto]) => ({ id: k, texto })) },
    revisa: ([x]) => (x === why ? { bien: true, texto: `${GRADOS.find(([g]) => g === grade)![1]}.${move ? ` La clave es ${quoted(pos, move, notacion)}.` : ''}` } : { bien: false, clase: 'mala-evaluacion', texto: 'Hay otra señal que pesa más. Empieza por los reyes.' }),
    correcta: [why!],
    solucion: { texto: `${text}.`, ...(move ? { vista: { flechas: [flecha(move)] } } : {}) },
    pista: 'Fíjate a quién le toca: ¿qué puede hacer ahora mismo?',
  };
};
export const evaluarBasico: Leccion = {
  id: 'evaluar-basico',
  finito: true,
  datos: carga('evaluar'),
  tareas: { veredicto, senal },
  pasos: [
    idea('Concepto', 'Quién, por cuánto y por qué', ['Evaluar es responder esas tres preguntas. Por ahora usa tres señales: ¿algún rey corre peligro ya?, ¿hay algo que se pueda ganar?, ¿quién tiene más material?', 'Aquí los reyes están tranquilos, no hay nada colgado y las blancas tienen una torre de más: están mucho mejor.'], { fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1' }),
    haz('senal|6k1/5ppp/2n5/8/8/8/5PPP/6K1 w - - 0 1|material|-2|'),
    idea('Contraste', 'El rey manda sobre el material', ['Las blancas tienen un caballo de más. Pero juegan las negras y dan mate en d1.', 'Un mate en camino vale más que cualquier cantidad de puntos. Por eso esa señal va primero.'], { fen: '3r2k1/5ppp/8/8/N7/8/R4PPP/6K1 b - - 0 1', flechas: [{ desde: 'd8', hasta: 'd1', papel: 'ataca' }] }),
    haz('senal|6k1/5ppp/8/3r4/8/2N5/5PPP/6K1 w - - 0 1|colgada|2|c3d5'),
    haz('senal|6k1/5ppp/7q/8/8/8/5PPP/R5K1 w - - 0 1|rey|2|a1a8'),
  ],
  bloques: {
    propia: [deReales('evaluar', 'veredicto', ['material'], [0, 2]), deReales('evaluar', 'veredicto', ['rey'], [0, 2]), deReales('evaluar', 'veredicto', ['colgada'], [0, 2]), deReales('evaluar', 'veredicto', ['igual'], [0, 2]), deReales('evaluar', 'veredicto', ['poco'], [0, 2]), deReales('evaluar', 'veredicto', ['colgada'], [0, 2])],
    examen: ['material', 'rey', 'rey', 'colgada', 'colgada', 'igual', 'igual', 'poco'].map((t) => deReales('evaluar', 'veredicto', [t], [1, 2])),
    repaso: ['material', 'rey', 'colgada', 'igual'].map((t) => deReales('evaluar', 'veredicto', [t], [1, 2])),
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- El método

/** `piensa|id`: candidatas, jugada, respuesta esperada y diagnóstico. */
const piensa: Constructor = ([key], id, notacion) => {
  const r = real('rutina', key!);
  const pos = posicionDe(r);
  const ok = buenas(r.j!);
  const best = mejor(r.j!);
  const threat = r.a![0][0]!;
  const threatens = winLoss(r.j![best]![0], -r.a![1]) >= BIG_LOSS;
  const repliesTo = (x: string) => r.r?.[x] ?? (r.j![x]?.[1] ? [r.j![x]![1]!] : []);
  const better = `${quoted(pos, best, notacion)}${repliesTo(best)[0] ? ` y el rival responde ${quoted(play(pos, best), repliesTo(best)[0]!, notacion)}` : ''}`;
  const task: Tarea = {
    id,
    titulo: 'Piensa con método',
    texto: `${turnoDe(pos)} Observa qué cambió y qué quiere el rival. Después busca jaques, capturas y amenazas.`,
    vista: vistaDe(r),
    accion: { tipo: 'jugada' },
    candidatas: true,
    revisa: ([x]) => (ok.includes(x!) ? { bien: true, texto: x === best ? 'Es la mejor jugada según Stockfish.' : 'Es una de las mejores según Stockfish.' } : { bien: false, texto: consecuencia(pos, r, x!, notacion) }),
    correcta: [best],
    solucion: { texto: `Lo mejor: ${better}.`, vista: { flechas: [flecha(best)] } },
    pista: threatens ? `El rival amenaza ${dicho(r, [threat], notacion)[0]}.` : 'Hay una jugada que gana material o da ventaja clara. Empieza por jaques y capturas.',
    prevision: ([x]) => {
      const replies = repliesTo(x!);
      return replies.length > 0 ? { correctas: replies, explica: `La respuesta más molesta era ${quoted(play(pos, x!), replies[0]!, notacion)}.` } : undefined;
    },
    diagnostica: ([x], { candidatas, respuesta }) => {
      const reply = repliesTo(x!)[0];
      const good = ok.includes(x!);
      const foresaw = respuesta !== undefined && repliesTo(x!).includes(respuesta);
      if (good) return foresaw || !reply ? undefined : { clase: 'calculo-incompleto', titulo: 'Buena jugada, respuesta distinta', texto: `Elegiste bien, pero esperabas otra contestación. La más molesta es ${loQueHace(play(pos, x!), reply, notacion)}.` };
      if (threatens && reply === threat && !foresaw && isLegal(play(pos, x!), threat)) return { clase: 'amenaza-no-vista', titulo: 'No viste una amenaza', texto: `Desde antes de tu jugada el rival amenazaba ${dicho(r, [threat], notacion)[0]}, y tu jugada no lo evita. Falló el primer paso: observar.`, repasar: 'amenaza' };
      if (!candidatas.some((c) => ok.includes(c))) return { clase: 'candidata-omitida', titulo: 'Te faltó una candidata', texto: `${quoted(pos, best, notacion)} no estaba entre las que anotaste. Antes de elegir, revisa todos los jaques, todas las capturas y todas las amenazas.`, repasar: 'capturar-gratis' };
      if (reply && !foresaw) return { clase: 'calculo-incompleto', titulo: 'Te detuviste una jugada antes', texto: `Anotaste una buena candidata, pero elegiste otra sin ver que el rival contesta ${loQueHace(play(pos, x!), reply, notacion)}.`, repasar: 'intercambios' };
      return { clase: 'mala-evaluacion', titulo: 'Viste la respuesta y mediste mal el final', texto: `Anticipaste al rival, pero la posición que queda es peor que con ${quoted(pos, best, notacion)}. Compara cómo termina cada candidata.`, repasar: 'evaluar-basico' };
    },
  };
  return task;
};
/** `revisa|fen|jugada`: ¿es seguro hacer la jugada marcada? */
const revisaAntes: Constructor = ([fen, uci, reply], id, notacion) => {
  const pos = posicionDe({ id: '', fen: fen!, t: '' });
  const after = play(pos, uci!);
  return {
    id,
    titulo: 'Revisa antes de soltar',
    texto: `Quieres jugar ${quoted(pos, uci!, notacion)}. La pieza ya está ahí: haz la respuesta más dañina del rival.`,
    vista: { fen: fen!, previa: [uci!] },
    accion: { tipo: 'jugada' },
    revisa: ([x]) => (x === reply ? { bien: true, texto: `${capitalize(loQueHace(after, x!, notacion))}. Por eso se revisa antes de mover, no después.` } : { bien: false, clase: 'calculo-incompleto', texto: 'Hay algo peor. ¿Qué dejó de vigilar la pieza al moverse?' }),
    correcta: [reply!],
    solucion: { texto: `${capitalize(loQueHace(after, reply!, notacion))}.`, vista: { fen: fenOf(after), flechas: [flecha(reply!)] } },
    pista: 'Empieza por los jaques del rival.',
  };
};
const deRutina = (t: string, parte: number) => deReales('rutina', 'piensa', [t], [parte, 3]);
export const rutina: Leccion = {
  id: 'rutina',
  finito: true,
  datos: carga('rutina'),
  tareas: { piensa, revisa: revisaAntes },
  pasos: [
    idea('El método', 'Observa y evalúa', ['Observa: ¿qué cambió y qué amenaza el rival? Evalúa: ¿quién está mejor y por qué?', 'Aquí el peón de a3 está colgado. Tentador. Pero la torre negra apunta a tu primera fila.'], { fen: '3r2k1/5ppp/8/8/8/p7/5PPP/R5K1 w - - 0 1', flechas: [{ desde: 'd8', hasta: 'd1', papel: 'defiende' }, { desde: 'a1', hasta: 'a3', papel: 'ataca' }] }),
    haz('revisa|3r2k1/5ppp/8/8/8/p7/5PPP/R5K1 w - - 0 1|a1a3|d8d1'),
    idea('El método', 'Elige candidatas y calcula', ['Una candidata es una jugada que vale la pena analizar. Busca dos o tres: primero jaques, luego capturas, luego amenazas.', 'De cada una, imagina la respuesta más molesta del rival y compara cómo queda la posición al final.', 'Antes de soltar la pieza, revisa: ¿dejo algo colgado?, ¿permito un mate?'], { fen: '3r2k1/5ppp/8/8/8/p7/5PPP/R5K1 w - - 0 1', flechas: [{ desde: 'a1', hasta: 'a3', papel: 'ataca', numero: 1 }, { desde: 'g2', hasta: 'g3', papel: 'ataca', numero: 2 }, { desde: 'g1', hasta: 'f1', papel: 'ataca', numero: 3 }] }),
    haz('revisa|6k1/5ppp/3b4/7q/3p4/5N2/5PPP/5RK1 w - - 0 1|f3d4|h5h2'),
  ],
  bloques: {
    propia: ['gana', 'cuida', 'gana', 'cuida', 'gana', 'cuida'].map((t) => deRutina(t, 0)),
    examen: ['gana', 'cuida', 'gana', 'cuida', 'gana', 'cuida', 'gana', 'cuida', 'gana'].map((t, i) => deRutina(t, 1 + (i % 2))),
    repaso: ['gana', 'cuida', 'gana', 'cuida'].map((t, i) => deRutina(t, 1 + (i % 2))),
  },
  reglas: { propia: { total: 6, aciertos: 4 }, examen: { total: 9, aciertos: 7, previstas: 6 }, repaso: { total: 4, aciertos: 3 } },
};
