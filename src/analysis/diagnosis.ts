import type { Chess } from 'chessops/chess';
import { parseSquare } from 'chessops/util';
import type { TrainingPosition } from '../content/types.ts';
import type { ErrorClass } from '../curriculum/types.ts';
import { captures, pointingAt, simpleBalance, statusOf, type Capture } from '../rules/captures.ts';
import { capitalize, markedPiece, pieceAt, piecesAt, pronounAt, quoted, thatPiece, type Notation } from '../rules/names.ts';
import { isLegal, load, PIECE_VALUE, play } from '../rules/position.ts';
import { BIG_LOSS, SMALL_LOSS, winLoss } from './score.ts';

/** Respuesta del usuario: una captura, o `null` si dice que ninguna conviene. */
export type Answer = string | null;

export type Reason = 'sin-defensa' | 'vale-mas' | 'todo-defendido' | 'no-se';

/** Lo que se registra en «¿Por qué jugaste eso?». */
export interface Reasoning {
  /** Capturas que el usuario consideró antes de decidir. */
  candidatas: string[];
  /** Respuesta esperada del rival. `null`: «no puede recapturar». Ausente si no se preguntó. */
  respuesta?: string | null;
  razon: Reason;
}

export interface Arrow {
  desde: string;
  hasta: string;
  papel: 'ataca' | 'defiende';
  /** Número que se dibuja sobre la flecha, para distinguir capturas que se dicen igual. */
  numero?: number;
}

/** Lo que pasó en el tablero. No supone nada sobre lo que pensó el usuario. */
export interface Outcome {
  correcta: boolean;
  gravedad: 'ninguna' | 'leve' | 'grave';
  /** Se puede mostrar antes de permitir otro intento: no revela la solución. */
  efecto: string;
  solucion: string;
  /** Respuesta del rival que demuestra el efecto. */
  respuesta?: string;
}

export interface Diagnosis {
  clase: ErrorClass | 'sin-clasificar';
  titulo: string;
  texto: string;
  flechas: Arrow[];
  /** Pieza de la que habla el texto. El tablero la señala. */
  foco?: string;
  repasar?: string;
}

export const REASONS: Record<'captura' | 'ninguna', { id: Reason; texto: string }[]> = {
  captura: [
    { id: 'sin-defensa', texto: 'Nadie defiende esa pieza' },
    { id: 'vale-mas', texto: 'Está defendida, pero gano más de lo que entrego' },
    { id: 'no-se', texto: 'No estoy seguro' },
  ],
  ninguna: [
    { id: 'todo-defendido', texto: 'Todo lo que puedo capturar está defendido' },
    { id: 'no-se', texto: 'No estoy seguro' },
  ],
};

const lossOf = (p: TrainingPosition, uci: string) => winLoss(p.jugadas[p.mejor]![0], p.jugadas[uci]![0]);
const points = (n: number) => `${n} ${n === 1 ? 'punto' : 'puntos'}`;
const valueAt = (pos: Chess, square: string) => PIECE_VALUE[pos.board.get(parseSquare(square)!)!.role];
const rivalOf = (pos: Chess) => (pos.turn === 'white' ? 'black' : 'white');

export const isCorrect = (p: TrainingPosition, answer: Answer) => (p.tipo === 'nada' ? answer === null : answer === p.mejor);

export function solutionText(p: TrainingPosition, notation: Notation): string {
  const pos = load(p.fen);
  if (p.tipo === 'nada') return 'Aquí ninguna captura conviene: todo lo que puedes capturar está defendido.';
  const square = p.mejor.slice(2, 4);
  return `La captura era ${quoted(pos, p.mejor, notation)}. ${capitalize(thatPiece(pos, square, notation))} no tiene defensa.`;
}

export function outcome(p: TrainingPosition, answer: Answer, notation: Notation): Outcome {
  const pos = load(p.fen);
  const all = captures(pos);
  const solucion = solutionText(p, notation);

  if (isCorrect(p, answer)) {
    if (answer === null) return { correcta: true, gravedad: 'ninguna', efecto: 'Bien visto. Todo lo que puedes capturar está defendido.', solucion };
    const square = answer.slice(2, 4);
    return { correcta: true, gravedad: 'ninguna', efecto: `${quoted(pos, answer, notation)} gana ${points(valueAt(pos, square))}. Nadie puede recapturar${notation === 'palabras' ? '' : ` en ${square}`}.`, solucion };
  }
  if (answer === null) {
    return { correcta: false, gravedad: 'grave', efecto: 'Hay material gratis en esta posición. Revisa otra vez cada pieza del rival: ¿quién la defiende?', solucion };
  }

  const chosen = all.find((c) => c.uci === answer);
  if (!chosen) throw new Error(`${answer} no es una captura`);
  const loss = lossOf(p, answer);
  const reply = p.jugadas[answer]![1] ?? undefined;
  return {
    correcta: false,
    gravedad: loss >= BIG_LOSS ? 'grave' : 'leve',
    efecto: effectOf(p, pos, chosen, reply, notation),
    solucion,
    ...(reply ? { respuesta: reply } : {}),
  };
}

function effectOf(p: TrainingPosition, pos: Chess, chosen: Capture, reply: string | undefined, notation: Notation): string {
  const move = quoted(pos, chosen.uci, notation);
  const after = play(pos, chosen.uci);
  const answerSan = reply ? quoted(after, reply, notation) : undefined;
  if (chosen.recapturas.length === 0) {
    if (p.tipo === 'captura' && chosen.casilla === p.mejor.slice(2, 4)) {
      return `Esa pieza sí está colgada, pero conviene capturarla con otra.${answerSan ? ` Después de ${move}, el rival responde ${answerSan}.` : ''}`;
    }
    return `${move} gana ${points(chosen.gana)}, pero hay otra pieza colgada que vale más.`;
  }
  const balance = simpleBalance(pos, chosen);
  if (reply && chosen.recapturas.includes(reply)) {
    const given = valueAt(pos, chosen.desde);
    const end = balance < 0 ? 'Pierdes material.' : balance === 0 ? 'Es un cambio parejo, no material gratis.' : 'La cuenta te favorece, pero había algo mejor.';
    return `El rival recaptura con ${notation === 'palabras' ? pieceAt(after, reply.slice(0, 2), notation) : answerSan}. Recibes ${points(chosen.gana)} y entregas ${given}. ${end}`;
  }
  const defended = `${capitalize(thatPiece(pos, chosen.casilla, notation))} está ${pronounAt(pos, chosen.casilla) === 'la' ? 'defendida' : 'defendido'}.`;
  return answerSan ? `${defended} Después de ${move}, la mejor respuesta del rival es ${answerSan}.` : defended;
}

/** Flechas de quién ataca y quién defiende una pieza rival. */
export function arrowsFor(pos: Chess, square: string): Arrow[] {
  return [
    ...pointingAt(pos, square, pos.turn).map((desde) => ({ desde, hasta: square, papel: 'ataca' as const })),
    ...pointingAt(pos, square, rivalOf(pos)).map((desde) => ({ desde, hasta: square, papel: 'defiende' as const })),
  ];
}

/** Descripción de una pieza rival con las dos preguntas de la lección. */
export function describePiece(pos: Chess, square: string, notation: Notation): string {
  const attackers = pointingAt(pos, square, pos.turn);
  const defenders = pointingAt(pos, square, rivalOf(pos));
  const pronoun = pronounAt(pos, square);
  const attack = attackers.length === 0 ? `Nadie ${pronoun} ataca` : `${capitalize(pronoun)} ${attackers.length > 1 ? 'atacan' : 'ataca'} ${piecesAt(pos, attackers, notation)}`;
  const defense = defenders.length === 0 ? 'nadie la defiende' : `${pronoun} ${defenders.length > 1 ? 'defienden' : 'defiende'} ${piecesAt(pos, defenders, notation)}`;
  const fix = (text: string) => (pronoun === 'lo' ? text.replace(' la ', ' lo ') : text);
  return `${fix(attack)}; ${fix(defense)}.`;
}

/** La jugada del rival ya era una amenaza antes de que el usuario moviera. */
function existingThreat(p: TrainingPosition, answer: string): string | undefined {
  const reply = p.jugadas[answer]![1];
  const [threat, value] = p.amenaza;
  if (!reply || reply !== threat || reply.slice(2, 4) === answer.slice(2, 4)) return undefined;
  return winLoss(p.jugadas[p.mejor]![0], -value) >= BIG_LOSS ? reply : undefined;
}

/**
 * Clasifica por qué falló el razonamiento. Gana la primera regla que se cumple, en el orden de PLAN.md.
 * Devuelve `undefined` si la jugada y la razón son correctas.
 */
export function diagnose(p: TrainingPosition, answer: Answer, r: Reasoning, notation: Notation): Diagnosis | undefined {
  const pos = load(p.fen);
  const all = captures(pos);
  const bestSquare = p.mejor.slice(2, 4);

  if (isCorrect(p, answer)) return checkReason(pos, answer, r, notation);

  if (answer !== null) {
    const threat = existingThreat(p, answer);
    if (threat && r.respuesta !== threat) {
      return {
        clase: 'amenaza-no-vista',
        titulo: 'No viste una amenaza',
        texto: `${quoted(play(pos, answer), threat, notation)} ya era posible antes de tu jugada, y tu captura no lo evita. Antes de capturar, pregunta también qué quiere hacer el rival.`,
        flechas: [{ desde: threat.slice(0, 2), hasta: threat.slice(2, 4), papel: 'defiende' }],
      };
    }
  }

  if (p.tipo === 'captura' && !r.candidatas.some((uci) => uci.slice(2, 4) === bestSquare)) {
    return {
      clase: 'candidata-omitida',
      titulo: 'Te faltó considerar una captura',
      texto: `${quoted(pos, p.mejor, notation)} no estaba entre las que consideraste. ${capitalize(markedPiece(pos, bestSquare, notation))}: ${lowerFirst(describePiece(pos, bestSquare, notation))} Recorre todas las piezas del rival antes de elegir.`,
      flechas: arrowsFor(pos, bestSquare),
      foco: bestSquare,
      repasar: 'defendida',
    };
  }

  if (answer === null) {
    if (r.razon === 'todo-defendido') {
      return {
        clase: 'concepto-faltante',
        titulo: 'Contaste una defensa que no existe',
        texto: `Dijiste que todo está defendido. ${capitalize(markedPiece(pos, bestSquare, notation))} no lo está: ${lowerFirst(describePiece(pos, bestSquare, notation))}`,
        flechas: arrowsFor(pos, bestSquare),
        foco: bestSquare,
        repasar: 'defendida',
      };
    }
    return unclassified(p, pos, answer, notation);
  }

  const chosen = all.find((c) => c.uci === answer)!;
  const reply = p.jugadas[answer]![1];
  const loss = lossOf(p, answer);
  if (reply && r.respuesta !== undefined && r.respuesta !== reply && loss >= SMALL_LOSS) {
    const isRecapture = chosen.recapturas.includes(reply);
    const sawAnotherRecapture = isRecapture && typeof r.respuesta === 'string' && chosen.recapturas.includes(r.respuesta);
    if (!sawAnotherRecapture) {
      const after = play(pos, answer);
      const expected = r.respuesta === null
        ? 'Esperabas que el rival no pudiera recapturar.'
        : isLegal(after, r.respuesta) ? `Esperabas ${quoted(after, r.respuesta, notation)}.` : '';
      return {
        clase: 'calculo-incompleto',
        titulo: 'Te detuviste una jugada antes',
        texto: `${expected} La respuesta que duele es ${quoted(after, reply, notation)}.`.trim(),
        flechas: [{ desde: reply.slice(0, 2), hasta: reply.slice(2, 4), papel: 'defiende' }],
        ...(isRecapture ? { repasar: 'defendida' } : {}),
      };
    }
  }

  const foresaw = typeof r.respuesta === 'string' && (r.respuesta === reply || chosen.recapturas.includes(r.respuesta));
  if (foresaw && r.razon === 'vale-mas' && simpleBalance(pos, chosen) <= 0) {
    return {
      clase: 'mala-evaluacion',
      titulo: 'Viste la respuesta, pero la cuenta no sale',
      texto: `Recibes ${points(chosen.gana)} y entregas ${points(valueAt(pos, chosen.desde))}. Antes de capturar algo defendido, compara los dos valores.`,
      flechas: arrowsFor(pos, chosen.casilla),
      foco: chosen.casilla,
    };
  }
  if (r.razon === 'sin-defensa' && statusOf(pos, chosen.casilla, all) === 'defendida') {
    return {
      clase: 'concepto-faltante',
      titulo: 'Esa pieza sí tenía defensa',
      texto: `${capitalize(markedPiece(pos, chosen.casilla, notation))}: ${lowerFirst(describePiece(pos, chosen.casilla, notation))}`,
      flechas: arrowsFor(pos, chosen.casilla),
      foco: chosen.casilla,
      repasar: 'defendida',
    };
  }
  return unclassified(p, pos, answer, notation);
}

/** Con la jugada correcta, revisa que la razón también lo sea. */
function checkReason(pos: Chess, answer: Answer, r: Reasoning, notation: Notation): Diagnosis | undefined {
  if (answer === null || r.razon === 'sin-defensa' || r.razon === 'no-se') return undefined;
  const square = answer.slice(2, 4);
  return {
    clase: 'concepto-faltante',
    titulo: 'Acertaste la jugada, pero no la razón',
    texto: `${capitalize(thatPiece(pos, square, notation))} no estaba ${pronounAt(pos, square) === 'la' ? 'defendida' : 'defendido'}: ${lowerFirst(describePiece(pos, square, notation))} Por eso la captura es gratis.`,
    flechas: arrowsFor(pos, square),
    repasar: 'defendida',
  };
}

function unclassified(p: TrainingPosition, pos: Chess, answer: Answer, notation: Notation): Diagnosis {
  const reply = answer === null ? undefined : p.jugadas[answer]![1];
  const line = answer === null ? '' : ` La línea fue ${[quoted(pos, answer, notation), ...(reply ? [quoted(play(pos, answer), reply, notation)] : [])].join(', ')}.`;
  return {
    clase: 'sin-clasificar',
    titulo: 'No puedo saber qué falló en tu razonamiento',
    texto: `Con lo que anotaste no alcanza para señalar una causa.${line}`,
    flechas: p.tipo === 'captura' ? arrowsFor(pos, p.mejor.slice(2, 4)) : [],
  };
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
