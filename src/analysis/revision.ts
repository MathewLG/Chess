/** Revisión de una partida: encuentra hasta tres momentos importantes y dice qué practicar. */
import type { Chess } from 'chessops/chess';
import { parseSquare } from 'chessops/util';
import type { ErrorClass } from '../curriculum/types.ts';
import { cambio, saldo } from '../rules/cambios.ts';
import { quoted, roleName, type Notation } from '../rules/names.ts';
import { fenOf, isLegal, legalMoves, load, matesInOne, passTurn, play } from '../rules/position.ts';
import type { EngineLine } from './engine.ts';
import { SMALL_LOSS, winLoss } from './score.ts';

export const MAX_MOMENTOS = 3;
/** Puntos de probabilidad de ganar que hacen importante un momento. */
export const PERDIDA_MINIMA = 12;

export type Analiza = (fen: string, lines: number, ms: number) => Promise<EngineLine[]>;

export interface Momento {
  /** Lugar de la jugada dentro de la partida, desde 0. */
  indice: number;
  fen: string;
  jugada: string;
  /** Respuesta del rival que muestra el problema. */
  respuesta?: string;
  /** Valor y mejor respuesta de cada jugada legal, para revisar un segundo intento. */
  j: Record<string, [valor: number, respuesta: string | null]>;
  clase: ErrorClass | 'sin-clasificar';
  practicar: string;
}

/** Valor de una posición terminada, para quien tiene el turno. */
const terminal = (pos: Chess): number | undefined => (pos.isCheckmate() ? -100_000 : pos.isEnd() ? 0 : undefined);

/** Las jugadas propias que más probabilidad de ganar costaron, en el orden en que se jugaron. */
export function peores(inicio: string, jugadas: string[], bando: 'white' | 'black', valores: number[]): number[] {
  let pos = load(inicio);
  const losses: { i: number; loss: number }[] = [];
  for (const [i, uci] of jugadas.entries()) {
    if (pos.turn === bando) losses.push({ i, loss: winLoss(valores[i]!, -valores[i + 1]!) });
    pos = play(pos, uci);
  }
  return losses.filter((x) => x.loss >= PERDIDA_MINIMA).sort((a, b) => b.loss - a.loss).slice(0, MAX_MOMENTOS).map((x) => x.i).sort((a, b) => a - b);
}

/** Qué falló y qué habilidad lo entrena. Solo usa las reglas y las jugadas que encontró Stockfish. */
export function clasifica(pos: Chess, jugada: string, mejor: string, respuesta: string | undefined, amenaza: string | undefined): Pick<Momento, 'clase' | 'practicar'> {
  if (matesInOne(pos).length > 0) return { clase: 'candidata-omitida', practicar: 'mate-en-uno' };
  const after = play(pos, jugada);
  if (after.isStalemate()) return { clase: 'calculo-incompleto', practicar: 'ahogado' };
  const before = pos.isCheck() ? undefined : passTurn(pos);
  if (matesInOne(after).length > 0) {
    return before && matesInOne(before).length > 0 ? { clase: 'amenaza-no-vista', practicar: 'defender-mate' } : { clase: 'calculo-incompleto', practicar: 'rutina' };
  }
  const [to, reply] = [jugada.slice(2, 4), respuesta];
  const loses = reply && isLegal(after, reply) && after.board.get(parseSquare(reply.slice(2, 4))!) ? saldo(after, reply) : 0;
  if (reply && loses >= 1) {
    const target = reply.slice(2, 4);
    if (target === to) return pos.board.get(parseSquare(to)!) ? { clase: 'calculo-incompleto', practicar: 'intercambios' } : { clase: 'calculo-incompleto', practicar: 'casilla-segura' };
    if (before && reply === amenaza && cambio(before, target) > 0) return { clase: 'amenaza-no-vista', practicar: 'amenaza' };
    return { clase: 'calculo-incompleto', practicar: 'defendida' };
  }
  if (pos.board.get(parseSquare(mejor.slice(2, 4))!) && saldo(pos, mejor) >= 1) return { clase: 'candidata-omitida', practicar: 'capturar-gratis' };
  return { clase: 'sin-clasificar', practicar: 'rutina' };
}

/** Si en la pausa se anotó una respuesta, se sabe algo más: si se vio venir o no. */
const conPausa = (found: Pick<Momento, 'clase' | 'practicar'>, esperada: string | undefined, respuesta: string | undefined): Pick<Momento, 'clase' | 'practicar'> => {
  if (!esperada || !respuesta || found.clase === 'candidata-omitida') return found;
  return esperada === respuesta ? { clase: 'mala-evaluacion', practicar: 'evaluar-basico' } : found.clase === 'sin-clasificar' ? { ...found, clase: 'calculo-incompleto' } : found;
};

/** Analiza la partida completa. `avance` va de 0 a 1. */
export async function revisa(inicio: string, jugadas: string[], bando: 'white' | 'black', analiza: Analiza, avance: (x: number) => void = () => {}, previstas: Record<string, string> = {}): Promise<Momento[]> {
  const positions = [load(inicio)];
  for (const uci of jugadas) positions.push(play(positions.at(-1)!, uci));
  const values: number[] = [];
  for (const [i, pos] of positions.entries()) {
    values.push(terminal(pos) ?? (await analiza(fenOf(pos), 1, 120))[0]!.score);
    avance((0.8 * (i + 1)) / positions.length);
  }
  const found: Momento[] = [];
  const picked = peores(inicio, jugadas, bando, values);
  for (const [n, i] of picked.entries()) {
    const pos = positions[i]!;
    // Segunda mirada, más larga y con todas las jugadas: si no confirma el error, no se muestra.
    // Al cortarse por tiempo, Stockfish mezcla dos profundidades: el orden se rehace por valor.
    const lines = (await analiza(fenOf(pos), legalMoves(pos).length, 900)).toSorted((a, b) => b.score - a.score);
    const own = lines.find((l) => l.move === jugadas[i]);
    avance(0.8 + (0.2 * (n + 1)) / picked.length);
    if (!own || winLoss(lines[0]!.score, own.score) < PERDIDA_MINIMA) continue;
    const after = play(pos, jugadas[i]!);
    const reply = after.isEnd() ? undefined : matesInOne(after)[0] ?? own.reply ?? (await analiza(fenOf(after), 1, 300))[0]!.move;
    const threat = pos.isCheck() ? undefined : (await analiza(fenOf(passTurn(pos)), 1, 300))[0]?.move;
    found.push({
      indice: i, fen: fenOf(pos), jugada: jugadas[i]!, ...(reply ? { respuesta: reply } : {}),
      j: Object.fromEntries(lines.map((l) => [l.move, [l.score, l.reply ?? null]])),
      ...conPausa(clasifica(pos, jugadas[i]!, lines[0]!.move, reply, threat), previstas[i], reply),
    });
  }
  return found;
}

/** Habilidad que más conviene practicar: la que más se repite y, en empate, la del primer momento. Los errores sin causa clara pesan menos. */
export function queConviene(todos: Momento[]): string | undefined {
  const clear = todos.filter((m) => m.clase !== 'sin-clasificar');
  const momentos = clear.length > 0 ? clear : todos;
  const times = (s: string) => momentos.filter((m) => m.practicar === s).length;
  return momentos.map((m) => m.practicar).reduce<string | undefined>((best, s) => (best === undefined || times(s) > times(best) ? s : best), undefined);
}

/** Lo que pasó, con palabras que ya se conocen al terminar la primera etapa. */
export function relato(m: Momento, notacion: Notation): string {
  const pos = load(m.fen);
  const after = play(pos, m.jugada);
  const played = quoted(pos, m.jugada, notacion);
  if (m.practicar === 'mate-en-uno') return `Jugaste ${played}, pero tenías jaque mate en una jugada.`;
  if (after.isStalemate()) return `Con ${played} el rey rival quedó ahogado y la partida terminó en tablas.`;
  if (!m.respuesta) return `Con ${played} se te escapó algo mucho mejor.`;
  const reply = quoted(after, m.respuesta, notacion);
  const target = after.board.get(parseSquare(m.respuesta.slice(2, 4))!);
  if (matesInOne(after).length > 0) return `Después de ${played}, el rival podía dar jaque mate con ${reply}.`;
  if (m.practicar === 'capturar-gratis') return `Jugaste ${played}, pero había una captura que te convenía más.`;
  if (m.clase === 'sin-clasificar' || !target) return `Después de ${played}, la mejor respuesta del rival es ${reply}. No puedo decir con seguridad qué parte de tu razonamiento falló.`;
  const already = m.clase === 'amenaza-no-vista' ? ' Ya podía hacerlo antes de tu jugada.' : '';
  return `Después de ${played}, el rival puede capturar ${roleName(target.role)}: ${reply}.${already}`;
}

export const sirve = (m: Momento, uci: string) => winLoss(Math.max(...Object.values(m.j).map(([v]) => v)), m.j[uci]?.[0] ?? -100_000) < SMALL_LOSS;
