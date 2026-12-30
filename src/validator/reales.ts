/** Qué posición real sirve para cada lección, y qué debe confirmar Stockfish antes de publicarla. */
import type { Chess } from 'chessops/chess';
import { attacks } from 'chessops/attacks';
import { makeSquare, parseSquare } from 'chessops/util';
import type { Engine } from '../analysis/engine.ts';
import { comoDefiende, comoSalva, matesDelRival } from '../analysis/respuestas.ts';
import { SMALL_LOSS, winLoss } from '../analysis/score.ts';
import { buenas, posicionDe } from '../content/reales.ts';
import type { Avanzado, Final, Lote, Posicional, Real } from '../content/types.ts';
import { enRiesgo, saldo } from '../rules/cambios.ts';
import { pointingAt } from '../rules/captures.ts';
import { fenOf, legalMoves, material, matesInOne, passTurn, play } from '../rules/position.ts';

/** Los mates tempranos y las etapas 4 a 11 se generan aparte. */
export type Importado = Exclude<Lote, 'temprano' | Avanzado | Final | Posicional | 'repertorio'>;
export interface Fila { id: string; fen: string; antes: Chess; despues: Chess; jugadas: string[]; temas: Set<string>; rating: number }

export const CUPOS: Record<Importado, Record<string, number>> = {
  salvar: { mover: 45, defender: 40, capturar: 40, interponer: 25 },
  amenaza: { mate: 40, gana: 50, nada: 40 },
  responde: { mate: 30, gana: 50 },
  evaluar: { rey: 40, colgada: 40, material: 40, poco: 30, igual: 40 },
  rutina: { gana: 60, cuida: 60 },
  mate1: { dama: 90, torre: 80, caballo: 60, menor: 45 },
  apoyo: { peon: 60, alfil: 60, caballo: 60, torre: 60, sin: 60 },
  pasillo: { uno: 60, dos: 60, no: 80 },
  mate2: { dos: 440 },
  defender: { captura: 40, interpone: 40, cubre: 40, escape: 40 },
};

const sq = (s: string) => parseSquare(s)!;
const at = (pos: Chess, s: string) => pos.board.get(sq(s));
const rivalOf = (pos: Chess) => (pos.turn === 'white' ? 'black' as const : 'white' as const);
const noPromotion = (pos: Chess) => !legalMoves(pos).some((u) => u.length > 4);
/** Lo más que gana quien mueve con una captura, según la cuenta en esa casilla. */
export const mejorCuenta = (pos: Chess) => Math.max(0, ...legalMoves(pos).filter((u) => at(pos, u.slice(2, 4)) && u.length === 4).map((u) => saldo(pos, u)));
/** La pregunta se hace después de la jugada del rival. */
const tras = (f: Fila, t: string, s?: string): Real => ({ id: f.id, fen: f.fen, previa: f.jugadas[0]!, t, ...(s ? { s } : {}) });
const sola = (f: Fila, t: string, s?: string): Real => ({ id: f.id, fen: f.fen, t, ...(s ? { s } : {}) });
/** Después de la primera jugada buena: le toca defenderse a quien falló. */
const defensa = (f: Fila): Real | undefined => (f.jugadas.length > 2 ? { id: f.id, fen: fenOf(f.despues), previa: f.jugadas[1]!, t: '' } : undefined);

/** Amenaza según las reglas: mate en una, o una captura que gana 3 puntos o más. */
function amenazaSimple(pos: Chess): string | undefined {
  if (pos.isCheck() || pos.isEnd() || !noPromotion(pos) || matesInOne(pos).length > 0) return undefined;
  const other = passTurn(pos);
  if (!noPromotion(other)) return undefined;
  if (matesInOne(other).length > 0) return 'mate';
  const gain = mejorCuenta(other);
  return gain >= 3 ? 'gana' : gain === 0 ? 'nada' : undefined;
}
const SUPPORT: Record<string, string> = { pawn: 'peon', bishop: 'alfil', knight: 'caballo', rook: 'torre' };
const boxed = (pos: Chess, color: 'white' | 'black') => {
  const king = makeSquare(pos.board.kingOf(color)!);
  const [last, front] = color === 'white' ? ['1', '2'] : ['8', '7'];
  if (king[1] !== last) return false;
  return [-1, 0, 1].map((d) => String.fromCharCode(king.charCodeAt(0) + d)).filter((f) => f >= 'a' && f <= 'h')
    .every((f) => at(pos, `${f}${front}`)?.role === 'pawn' && at(pos, `${f}${front}`)?.color === color);
};
const isHeavyOnLast = (pos: Chess, uci: string) => {
  const role = at(pos, uci.slice(0, 2))!.role;
  return (role === 'rook' || role === 'queen') && uci[3] === (pos.turn === 'white' ? '8' : '1');
};
/** Primeras jugadas que dan mate en dos contra cualquier respuesta. */
export const matesEnDos = (pos: Chess): string[] => legalMoves(pos).filter((u) => {
  const after = play(pos, u);
  const replies = legalMoves(after);
  return replies.length > 0 && replies.every((r) => matesInOne(play(after, r)).length > 0);
});

export const PORREGLAS: Record<Importado, (f: Fila) => Real | undefined> = {
  salvar(f) {
    if (f.temas.has('endgame') || !noPromotion(f.antes) || matesInOne(f.antes).length > 0) return undefined;
    const risks = enRiesgo(f.antes);
    if (risks?.length !== 1 || risks[0]!.pierde < 2 || matesDelRival(f.antes).length > 0) return undefined;
    const square = risks[0]!.casilla;
    const gains = legalMoves(f.antes).filter((u) => at(f.antes, u.slice(2, 4)) && saldo(f.antes, u) > 1);
    // Ganar material solo se admite si es justo capturando a quien ataca.
    if (gains.some((u) => comoSalva(f.antes, u, square) !== 'capturar')) return undefined;
    const kinds = new Set(legalMoves(f.antes).filter((u) => mejorCuenta(play(f.antes, u)) <= 1).map((u) => comoSalva(f.antes, u, square)));
    // Primero las respuestas menos comunes: Stockfish decide después cuál es la mejor.
    const options = ['capturar', 'interponer', 'defender', 'mover'].filter((k) => kinds.has(k as never));
    return options.length > 0 ? sola(f, options[f.rating % options.length]!, square) : undefined;
  },
  amenaza(f) {
    const c = defensa(f);
    const t = c ? amenazaSimple(posicionDe(c)) : undefined;
    return c && t ? { ...c, t } : undefined;
  },
  responde(f) {
    const c = defensa(f);
    const t = c ? amenazaSimple(posicionDe(c)) : undefined;
    return c && t && t !== 'nada' ? { ...c, t } : undefined;
  },
  evaluar(f) {
    if (f.temas.has('mateIn1')) return tras(f, 'rey');
    if (!noPromotion(f.despues) || f.despues.isCheck()) return undefined;
    if (f.temas.has('hangingPiece') && mejorCuenta(f.despues) >= 3 && Math.abs(material(f.despues, 'white') - material(f.despues, 'black')) <= 2) return tras(f, 'colgada');
    // Las posiciones tranquilas se toman antes del error.
    const pos = f.antes;
    if (pos.isCheck() || !noPromotion(pos) || mejorCuenta(pos) > 0 || (enRiesgo(pos)?.length ?? 1) > 0 || matesDelRival(pos).length > 0 || matesInOne(pos).length > 0) return undefined;
    const diff = Math.abs(material(pos, 'white') - material(pos, 'black'));
    return sola(f, diff >= 4 ? 'material' : diff === 0 ? 'igual' : diff <= 2 ? 'poco' : '');
  },
  rutina(f) {
    if (f.temas.has('mateIn1') || f.rating > 1250) return undefined;
    if (f.temas.has('short') && !f.temas.has('mate') && !f.despues.isCheck() && noPromotion(f.despues)) return tras(f, 'gana');
    const c = defensa(f);
    const t = c ? amenazaSimple(posicionDe(c)) : undefined;
    return c && (t === 'gana' || t === 'mate') ? { ...c, t: 'cuida' } : undefined;
  },
  mate1(f) {
    if (!f.temas.has('mateIn1') || f.rating > 1100) return undefined;
    const roles = new Set(matesInOne(f.despues).map((u) => at(f.despues, u.slice(0, 2))!.role));
    if (roles.size !== 1) return undefined;
    const [role] = roles;
    return tras(f, role === 'queen' ? 'dama' : role === 'rook' ? 'torre' : role === 'knight' ? 'caballo' : 'menor');
  },
  apoyo(f) {
    const pos = f.despues;
    const king = pos.board.kingOf(rivalOf(pos))!;
    const near = (u: string) => at(pos, u.slice(0, 2))?.role === 'queen' && attacks({ role: 'king', color: 'white' }, king, pos.board.occupied).has(sq(u.slice(2, 4)));
    if (f.temas.has('mateIn1')) {
      const mates = matesInOne(pos);
      if (mates.length !== 1 || !near(mates[0]!)) return undefined;
      const helpers = pointingAt(play(pos, mates[0]!), mates[0]!.slice(2, 4), pos.turn);
      return helpers.length === 1 ? tras(f, SUPPORT[at(pos, helpers[0]!)?.role ?? ''] ?? '', mates[0]!) : undefined;
    }
    if (matesInOne(pos).length > 0 || pos.isCheck()) return undefined;
    // La dama puede dar jaque junto al rey, pero el rey se la lleva.
    const bare = legalMoves(pos).filter((u) => near(u) && !at(pos, u.slice(2, 4)) && play(pos, u).isCheck() && pointingAt(play(pos, u), u.slice(2, 4), pos.turn).length === 0
      && legalMoves(play(pos, u)).some((r) => r.slice(0, 2) === makeSquare(king) && r.slice(2, 4) === u.slice(2, 4)));
    return bare.length === 1 ? tras(f, 'sin', bare[0]!) : undefined;
  },
  pasillo(f) {
    const pos = f.despues;
    if (!boxed(pos, rivalOf(pos)) || !noPromotion(pos)) return undefined;
    const mates = matesInOne(pos);
    if (mates.length > 0) return mates.length === 1 && isHeavyOnLast(pos, mates[0]!) ? tras(f, 'uno', mates[0]!) : undefined;
    if (f.temas.has('backRankMate') && f.temas.has('mateIn2')) {
      const firsts = matesEnDos(pos);
      return firsts.length === 1 ? tras(f, 'dos', firsts[0]!) : undefined;
    }
    if (pos.isCheck()) return undefined;
    const tries = legalMoves(pos).filter((u) => isHeavyOnLast(pos, u) && play(pos, u).isCheck());
    return tries.length === 1 && !f.temas.has('mate') ? tras(f, 'no', tries[0]!) : undefined;
  },
  mate2(f) {
    if (!f.temas.has('mateIn2') || f.rating > 1200 || matesInOne(f.despues).length > 0) return undefined;
    const firsts = matesEnDos(f.despues);
    return firsts.length === 1 ? tras(f, 'dos', firsts[0]!) : undefined;
  },
  defender(f) {
    const pos = f.antes;
    if (pos.isCheck() || matesInOne(pos).length > 0 || !noPromotion(pos)) return undefined;
    const mates = matesDelRival(pos);
    if (mates.length !== 1) return undefined;
    const kinds = new Set(legalMoves(pos).map((u) => comoDefiende(pos, u, mates[0]!)).filter(Boolean));
    // Se reparte por turnos entre los tipos disponibles; Stockfish decide después cuál es la mejor.
    const options = ['interpone', 'captura', 'escape', 'cubre'].filter((k) => kinds.has(k as never));
    return options.length > 0 ? sola(f, options[f.rating % options.length]!, mates[0]!) : undefined;
  },
};

const CERCA = SMALL_LOSS;

/** El análisis no cubrió todas las jugadas legales. */
export class Incompleta extends Error {}
export async function todas(pos: Chess, engine: Engine): Promise<NonNullable<Real['j']>> {
  const legal = legalMoves(pos);
  const lines = await engine.analyse(fenOf(pos), legal.length);
  const seen = new Set(lines.map((l) => l.move));
  // Muy rara vez Stockfish deja jugadas sin informar. Esa posición no se puede corregir bien, así que se descarta.
  if (!legal.every((u) => seen.has(u))) throw new Incompleta();
  return Object.fromEntries(lines.map((l) => [l.move, [l.score, l.reply ?? null] as [number, string | null]]));
}
export async function amenazaDe(pos: Chess, engine: Engine): Promise<{ a: [string[], number]; segunda: number }> {
  const lines = await engine.analyse(fenOf(passTurn(pos)), 5);
  const near = lines.filter((l) => winLoss(lines[0]!.score, l.score) < CERCA);
  const others = lines.find((l) => !near.includes(l));
  return { a: [near.map((l) => l.move), lines[0]!.score], segunda: others?.score ?? -100_000 };
}
/** Respuestas del rival casi iguales a la mejor, para cada jugada aceptada. */
export async function respuestas(pos: Chess, moves: string[], engine: Engine): Promise<Record<string, string[]>> {
  const out: Record<string, string[]> = {};
  for (const u of moves) {
    const after = play(pos, u);
    if (after.isEnd()) continue;
    const lines = await engine.analyse(fenOf(after), 5);
    out[u] = lines.filter((l) => winLoss(lines[0]!.score, l.score) < CERCA).map((l) => l.move);
  }
  return out;
}

type Analisis = (c: Real, engine: Engine) => Promise<Real | undefined>;
const responde: Analisis = async (c, engine) => {
  const pos = posicionDe(c);
  const { a } = await amenazaDe(pos, engine);
  const j = await todas(pos, engine);
  const ok = buenas(j);
  const best = Math.max(...Object.values(j).map(([v]) => v));
  // La amenaza es real: cumplirla le daría mucho más al rival que dejar jugar a quien le toca.
  if (winLoss(best, -a[1]) < 25 || best < -350 || ok.length > 6) return undefined;
  if (c.t === 'mate' ? a[1] < 90_000 : a[1] > 90_000) return undefined;
  return { ...c, j, a };
};

export const ANALISIS: Partial<Record<Lote, Analisis>> = {
  async salvar(c, engine) {
    const pos = posicionDe(c);
    const j = await todas(pos, engine);
    const ok = buenas(j);
    const best = Math.max(...Object.values(j).map(([v]) => v));
    if (ok.length > 6 || Math.abs(best) > 500) return undefined;
    const kinds = ok.map((u) => comoSalva(pos, u, c.s!));
    if (kinds.includes('otra')) return undefined;
    // Después de cada jugada aceptada, el rival no gana material con una captura.
    if (ok.some((u) => mejorCuenta(play(pos, u)) > 1)) return undefined;
    const first = ok.reduce((x, y) => (j[y]![0] > j[x]![0] ? y : x));
    return { ...c, t: comoSalva(pos, first, c.s!), j };
  },
  async amenaza(c, engine) {
    const pos = posicionDe(c);
    const [now] = await engine.analyse(fenOf(pos), 1);
    const { a, segunda } = await amenazaDe(pos, engine);
    const gain = winLoss(now!.score, -a[1]);
    if (c.t === 'nada') return gain < 6 && Math.abs(now!.score) < 500 && winLoss(a[1], segunda) < 100 ? { ...c, a } : undefined;
    if (gain < 25 || a[0].length > 2 || winLoss(a[1], segunda) < 12 || now!.score < -500) return undefined;
    if (c.t === 'mate' ? a[1] < 90_000 : a[1] > 90_000) return undefined;
    // Lo que se llama «ganar material» debe verse: la jugada captura algo.
    return c.t === 'gana' && !a[0].every((u) => at(pos, u.slice(2, 4))) ? undefined : { ...c, a };
  },
  responde,
  async evaluar(c, engine) {
    const pos = posicionDe(c);
    const [best] = await engine.analyse(fenOf(pos), 1);
    if (!best) return undefined;
    const white = pos.turn === 'white' ? best.score : -best.score;
    const diff = material(pos, 'white') - material(pos, 'black');
    const size = Math.abs(white);
    const same = Math.sign(white) === Math.sign(diff);
    const ok = c.t === 'rey' ? best.score > 90_000
      : c.t === 'colgada' ? best.score > 250 && best.score < 90_000 && saldo(pos, best.move) >= 3
      : c.t === 'material' ? same && size > 350 && size < 90_000
      : c.t === 'poco' ? same && size >= 110 && size <= 260
      : size <= 45;
    return ok ? { ...c, j: { [best.move]: [best.score, best.reply ?? null] } } : undefined;
  },
  async rutina(c, engine) {
    const pos = posicionDe(c);
    const j = await todas(pos, engine);
    const ok = buenas(j);
    const best = Math.max(...Object.values(j).map(([v]) => v));
    if (ok.length > (c.t === 'gana' ? 2 : 5) || best < -350 || Object.keys(j).length - ok.length < 5) return undefined;
    const { a } = pos.isCheck() ? { a: undefined } : await amenazaDe(pos, engine);
    if (!a) return undefined;
    if (c.t === 'cuida' && winLoss(best, -a[1]) < 25) return undefined;
    const r = await respuestas(pos, ok, engine);
    // La respuesta se puede anticipar: no hay más de dos casi iguales.
    return ok.every((u) => (r[u]?.length ?? 9) <= 2) ? { ...c, j, r, a } : undefined;
  },
  async defender(c, engine) {
    const pos = posicionDe(c);
    const j = await todas(pos, engine);
    const best = Math.max(...Object.values(j).map(([v]) => v));
    const ok = buenas(j);
    if (best < -400 || ok.length > 6) return undefined;
    const kinds = ok.map((u) => comoDefiende(pos, u, c.s!));
    if (kinds.includes(undefined)) return undefined;
    const first = ok.reduce((x, y) => (j[y]![0] > j[x]![0] ? y : x));
    return { ...c, t: comoDefiende(pos, first, c.s!)!, j };
  },
};
