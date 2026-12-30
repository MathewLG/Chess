/** Lecciones de apertura, estrategia y planes: qué posición de partida real sirve y qué debe confirmar Stockfish. */
import type { Chess } from 'chessops/chess';
import type { Color } from 'chessops/types';
import { opposite, parseSquare } from 'chessops/util';
import type { Engine } from '../analysis/engine.ts';
import { winLoss } from '../analysis/score.ts';
import { buenas, posicionDe } from '../content/reales.ts';
import { fallo } from '../content/fallos.ts';
import type { Posicional, Real } from '../content/types.ts';
import { cambio, saldo } from '../rules/cambios.ts';
import { fenOf, legalMoves, load, material, passTurn, play } from '../rules/position.ts';
import { aislados, columnaAbierta, doblados, esPuesto, estructuraDe, factores, filaDe, movilidad, peones, peorPieza, retrasados, semiabierta, type Factor } from '../rules/posicional.ts';
import { destino, entrega, origen } from '../rules/temas.ts';
import { todas } from './reales.ts';

/** Momento de una partida: la posición, lo que se jugó y la evaluación publicada en centipeones, vista desde quien mueve. */
export interface Momento { pos: Chess; uci: string; ply: number; eval: number; despues: number; previas: string[]; inicio: string; elo: number; ganador?: Color | undefined }
export interface Fuente { id: string; blancas: string; negras: string; evento: string; url: string }
export interface Criterio {
  cupos: Record<string, number>;
  /** Tipo de ejercicio que daría este momento. */
  mira: (m: Momento) => { t: string; s?: string; q?: string[]; fen?: string; previa?: string } | undefined;
  analiza: (r: Real, e: Engine) => Promise<Real | undefined>;
  /** Momentos que se toman de una misma partida. Sin valor, uno. */
  porPartida?: number;
  /** Candidatas por cada lugar. Sin valor, diez; más cuando el motor descarta a casi todas. */
  margen?: number;
  /** Acepta partidas de cualquier nivel, no solo de maestros. */
  libre?: true;
}
const at = (pos: Chess, s: string) => pos.board.get(parseSquare(s)!);
const role = (pos: Chess, s: string) => at(pos, s)?.role;
const captura = (pos: Chess, u: string) => at(pos, destino(u)) !== undefined || (role(pos, origen(u)) === 'pawn' && origen(u)[0] !== destino(u)[0]);
const enroca = (pos: Chess, u: string) => role(pos, origen(u)) === 'king' && Math.abs(u.charCodeAt(0) - u.charCodeAt(2)) > 1;
/** Un mismo momento lo miran todas las lecciones: lo caro se calcula una vez. */
const recuerda = (f: (m: Momento) => boolean) => { const seen = new WeakMap<Momento, boolean>(); return (m: Momento) => { let v = seen.get(m); if (v === undefined) seen.set(m, v = f(m)); return v; }; };
const calma = recuerda((m) => Math.abs(m.eval) <= 160 && m.eval - m.despues <= 25 && !m.pos.isCheck() && !legalMoves(m.pos).some((u) => u.length > 4));
const sana = recuerda((m) => calma(m) && !play(m.pos, m.uci).isCheck());
const inicial = (s: string, c: Color) => filaDe(s, c) === 1;
const mejorDe = (j: NonNullable<Real['j']>) => Object.keys(j).reduce((a, b) => (j[b]![0] > j[a]![0] ? b : a));

/** La jugada guardada en `s` es la mejor y muy pocas la igualan. */
async function destaca(r: Real, e: Engine, max = 3, limite = 260): Promise<Real | undefined> {
  const pos = load(r.fen);
  const j = await todas(pos, e);
  const ok = buenas(j);
  if (ok.length > max || mejorDe(j) !== r.l![0] || Math.abs(j[r.l![0]!]![0]) > limite) return undefined;
  return { ...r, j };
}
const jugada = (cupos: Record<string, number>, mira: Criterio['mira'], max = 3, margen = 10): Criterio => ({ margen, cupos, mira, analiza: (r, e) => destaca(r, e, max) });

const CENTRO = ['d4', 'e4', 'd5', 'e5'];
/** Peones rivales que ataca un peón desde `s`. */
const tocaPeones = (pos: Chess, s: string, c: Color) => peones(pos, opposite(c)).filter((p) => filaDe(p, c) === filaDe(s, c) + 1 && Math.abs(p.charCodeAt(0) - s.charCodeAt(0)) === 1);
/** Intercambio parejo de piezas: captura algo del mismo valor y se recaptura. */
const parejo = (pos: Chess, u: string) => { const [a, b] = [role(pos, origen(u)), role(pos, destino(u))]; const minor = (x?: string) => x === 'bishop' || x === 'knight'; return a !== undefined && b !== undefined && (a === b || (minor(a) && minor(b))) && a !== 'pawn' && a !== 'king' && saldo(pos, u) === 0; };
const otroMenor = (pos: Chess, u: string) => role(pos, origen(u)) !== role(pos, destino(u)) && parejo(pos, u);

export const CRITERIOS: Record<Posicional, Criterio> = {
  desarrollo: jugada({ caballo: 60, alfil: 60, enroque: 30 }, (m) => {
    if (!sana(m) || m.ply < 6 || m.ply > 26 || captura(m.pos, m.uci)) return undefined;
    if (enroca(m.pos, m.uci)) return { t: 'enroque' };
    const r = role(m.pos, origen(m.uci));
    return inicial(origen(m.uci), m.pos.turn) && (r === 'knight' || r === 'bishop') ? { t: r === 'knight' ? 'caballo' : 'alfil' } : undefined;
  }, 3, 60),
  centro: jugada({ ocupa: 70, disputa: 70 }, (m) => {
    if (!sana(m) || m.ply < 5 || m.ply > 34 || role(m.pos, origen(m.uci)) !== 'pawn' || captura(m.pos, m.uci)) return undefined;
    const to = destino(m.uci);
    const hit = tocaPeones(m.pos, to, m.pos.turn).filter((s) => CENTRO.includes(s));
    return hit.length > 0 ? { t: 'disputa', q: hit } : CENTRO.includes(to) ? { t: 'ocupa' } : undefined;
  }),
  reyseguro: jugada({ corto: 60, largo: 45 }, (m) => (sana(m) && enroca(m.pos, m.uci) ? { t: 'abcd'.includes(destino(m.uci)[0]!) ? 'largo' : 'corto' } : undefined), 3, 60),
  factores: {
    cupos: { rey: 34, material: 34, actividad: 34, peones: 34, espacio: 34 },
    mira(m) {
      if (m.pos.isCheck() || m.ply < 20 || Math.abs(m.eval) < 80 || Math.abs(m.eval) > 420 || Math.abs(m.eval - m.despues) > 40) return undefined;
      const f = Object.entries(factores(m.pos)) as [Factor, number][];
      const white = m.pos.turn === 'white' ? m.eval : -m.eval;
      const strong = f.filter(([, v]) => Math.abs(v) >= 1);
      // Un solo factor pesa, y favorece a quien Stockfish dice que está mejor.
      if (strong.length !== 1 || Math.sign(strong[0]![1]) !== Math.sign(white)) return undefined;
      if (f.some(([k, v]) => k !== strong[0]![0] && Math.abs(v) > 0.6)) return undefined;
      return { t: strong[0]![0], q: f.map(([, v]) => v.toFixed(1)) };
    },
    async analiza(r, e) {
      const pos = load(r.fen);
      const [best] = await e.analyse(fenOf(pos), 1);
      const white = pos.turn === 'white' ? best!.score : -best!.score;
      const side = factores(pos)[r.t as Factor];
      if (Math.sign(white) !== Math.sign(side) || Math.abs(white) < 80 || Math.abs(white) > 450) return undefined;
      const quiet = !captura(pos, best!.move) || cambio(pos, destino(best!.move)) === 0;
      return quiet ? { ...r, j: { [best!.move]: [best!.score, best!.reply ?? null] } } : undefined;
    },
  },
  peorpieza: jugada({ mejora: 130 }, (m) => {
    if (!sana(m) || m.ply < 18 || captura(m.pos, m.uci)) return undefined;
    const worst = peorPieza(m.pos, m.pos.turn);
    if (worst === undefined || worst !== origen(m.uci) || enroca(m.pos, m.uci)) return undefined;
    return movilidad(play(m.pos, m.uci), destino(m.uci)) - movilidad(m.pos, worst) >= 2 ? { t: 'mejora', s: worst } : undefined;
  }, 4),
  columnas: jugada({ abierta: 60, semi: 40, septima: 45 }, (m) => {
    if (!sana(m) || m.ply < 18 || captura(m.pos, m.uci) || role(m.pos, origen(m.uci)) !== 'rook') return undefined;
    const [from, to] = [origen(m.uci), destino(m.uci)];
    if (filaDe(to, m.pos.turn) === 7 && filaDe(from, m.pos.turn) !== 7) return { t: 'septima' };
    if (from[0] === to[0]) return undefined;
    return columnaAbierta(m.pos, to) ? { t: 'abierta' } : semiabierta(m.pos, to, m.pos.turn) ? { t: 'semi' } : undefined;
  }),
  debiles: jugada({ ocupa: 90 }, (m) => {
    const r = role(m.pos, origen(m.uci));
    return sana(m) && m.ply >= 16 && !captura(m.pos, m.uci) && (r === 'knight' || r === 'bishop') && esPuesto(m.pos, destino(m.uci), m.pos.turn) ? { t: 'ocupa', s: destino(m.uci) } : undefined;
  }),
  menor: {
    cupos: { cambia: 55, conserva: 55 },
    mira(m) {
      if (!calma(m) || m.ply < 12) return undefined;
      const trades = legalMoves(m.pos).filter((u) => otroMenor(m.pos, u));
      if (trades.length !== 1) return undefined;
      return trades[0] === m.uci ? { t: 'cambia', s: m.uci } : captura(m.pos, m.uci) ? undefined : { t: 'conserva', s: trades[0]! };
    },
    analiza: decideCambio,
  },
  cambios: {
    cupos: { cambia: 60, evita: 60 },
    mira(m) {
      if (!calma(m) || m.ply < 20) return undefined;
      const trades = legalMoves(m.pos).filter((u) => parejo(m.pos, u) && !otroMenor(m.pos, u));
      if (trades.length !== 1) return undefined;
      return trades[0] === m.uci ? { t: 'cambia', s: m.uci } : captura(m.pos, m.uci) ? undefined : { t: 'evita', s: trades[0]! };
    },
    analiza: decideCambio,
  },
  prevenir: {
    porPartida: 2, margen: 30, cupos: { frena: 120 },
    mira(m) { return sana(m) && m.ply >= 20 && !captura(m.pos, m.uci) ? { t: 'frena' } : undefined; },
    async analiza(r, e) {
      const pos = load(r.fen);
      const pass = passTurn(pos);
      const [now] = await e.analyse(fenOf(pos), 1);
      if (Math.abs(now!.score) > 130 || now!.move !== r.l![0]) return undefined;
      const threats = await e.analyse(fenOf(pass), 2);
      const [first, second] = threats;
      // Sin hacer nada, el rival mejora mucho con una jugada concreta.
      if (winLoss(first!.score, -now!.score) < 16 || first!.score > 90_000 || (second && winLoss(first!.score, second.score) < 8)) return undefined;
      const good = await destaca(r, e, 3);
      if (!good) return undefined;
      const after = play(pos, r.l![0]!);
      if (!legalMoves(after).includes(first!.move)) return { ...good, a: [[first!.move], first!.score] };
      // Si la amenaza sigue siendo legal, ya no debe funcionar.
      const [reply] = await e.analyse(fenOf(play(after, first!.move)), 1);
      return -reply!.score < first!.score - 80 ? { ...good, a: [[first!.move], first!.score] } : undefined;
    },
  },
  estructura: {
    cupos: { aislado: 45, doblados: 45, retrasado: 45 },
    mira(m) {
      if (m.ply < 24 || m.ply % 7 !== 0) return undefined;
      const c = m.ply % 2 ? 'white' : 'black';
      const found = { aislado: aislados(m.pos, c), doblados: doblados(m.pos, c), retrasado: retrasados(m.pos, c) };
      const hits = Object.entries(found).filter(([, l]) => l.length > 0);
      if (hits.length === 1 && hits[0]![1].length <= 2) return { t: hits[0]![0], s: c, q: hits[0]![1] };
      return undefined;
    },
    analiza: async (r) => r,
  },
  rupturas: jugada({ centro: 50, lado: 70 }, (m) => {
    if (!sana(m) || m.ply < 20 || role(m.pos, origen(m.uci)) !== 'pawn' || captura(m.pos, m.uci)) return undefined;
    const hit = tocaPeones(m.pos, destino(m.uci), m.pos.turn);
    return hit.length > 0 && filaDe(destino(m.uci), m.pos.turn) >= 4 ? { t: 'de'.includes(m.uci[0]!) ? 'centro' : 'lado', q: hit } : undefined;
  }),
  tipicas: jugada({ aislado: 30, carlsbad: 30, colgantes: 24, cerrada: 30, erizo: 24, simetrica: 24 }, (m) => {
    if (!sana(m) || m.ply < 18 || m.ply > 50 || peones(m.pos, 'white').length < 5) return undefined;
    const s = estructuraDe(m.pos);
    return s && { t: s.tipo, s: s.de };
  }, 4),
  criticos: {
    libre: true, porPartida: 2, margen: 30, cupos: { cambia: 160 },
    mira(m) { return m.elo < 2300 && m.ply >= 20 && Math.abs(m.eval) <= 150 && m.eval - m.despues >= 180 && !legalMoves(m.pos).some((u) => u.length > 4) && m.previas.length >= 4 ? { t: 'cambia', q: [m.inicio, m.previas.join(' ')] } : undefined; },
    async analiza(r, e) {
      const pos = load(r.fen);
      const j = await todas(pos, e);
      const best = mejorDe(j);
      const played = r.l![0]!;
      if (Math.abs(j[best]![0]) > 170 || winLoss(j[best]![0], j[played]![0]) < 22 || buenas(j).length > 3 || !fallo({ ...r, j })) return undefined;
      // Las jugadas anteriores no debían ser errores: el momento crítico es uno solo.
      let here = load(r.q![0]!);
      const before = r.q![1]!.split(' ');
      const values: number[] = [];
      for (const u of before) { const [x] = await e.analyse(fenOf(here), 1); values.push(here.turn === 'white' ? x!.score : -x!.score); here = play(here, u); }
      const start = pos.turn === 'white' ? j[best]![0] : -j[best]![0];
      const all = [...values, start];
      if (all.some((v, i) => i > 0 && Math.abs(v - all[i - 1]!) > 70)) return undefined;
      return { ...r, j };
    },
  },
  compensa: {
    cupos: { si: 60, no: 60 },
    mira(m) {
      if (m.pos.isCheck() || m.ply < 20 || Math.abs(m.eval - m.despues) > 30) return undefined;
      const lead = material(m.pos, m.pos.turn) - material(m.pos, opposite(m.pos.turn));
      if (lead > -1 || lead < -3) return undefined;
      return m.eval >= -35 && m.eval < 150 ? { t: 'si' } : m.eval <= -120 && m.eval >= -500 ? { t: 'no' } : undefined;
    },
    async analiza(r, e) {
      const pos = load(r.fen);
      const [best] = await e.analyse(fenOf(pos), 1);
      const recovers = legalMoves(pos).some((u) => captura(pos, u) && saldo(pos, u) >= 1);
      // Si puede recuperar el material enseguida no es compensación.
      if (recovers || captura(pos, best!.move)) return undefined;
      const ok = r.t === 'si' ? best!.score >= -40 && best!.score < 200 : best!.score <= -110 && best!.score > -600;
      return ok ? { ...r, j: { [best!.move]: [best!.score, best!.reply ?? null] }, q: Object.values(factores(pos)).map((v) => v.toFixed(1)) } : undefined;
    },
  },
  reloj: {
    porPartida: 3, margen: 90, cupos: { piensa: 60, pronto: 60 },
    mira(m) {
      if (m.ply < 16 || Math.abs(m.eval) > 200 || m.ply % 4 > 1) return undefined;
      const conPrevia = { fen: fenOf(m.previas.slice(0, -1).reduce(play, load(m.inicio))), previa: m.previas.at(-1)! };
      return { t: m.ply % 4 === 0 ? 'piensa' : 'pronto', ...conPrevia };
    },
    async analiza(r, e) {
      const pos = posicionDe(r);
      const n = legalMoves(pos).length;
      if (n < 3) return undefined;
      const j = await todas(pos, e);
      const values = Object.values(j).map(([v]) => v).sort((a, b) => b - a);
      const best = mejorDe(j);
      const gap = winLoss(values[0]!, values[1]!);
      if (r.t === 'piensa') {
        // Decide la partida, hay opciones naturales que fallan y la buena no es una recaptura.
        const recapture = r.previa !== undefined && destino(best) === destino(r.previa) && captura(pos, best);
        return gap >= 12 && !recapture && !pos.isCheck() && Math.abs(values[0]!) < 300 ? { ...r, j } : undefined;
      }
      const recapture = r.previa !== undefined && destino(best) === destino(r.previa) && captura(pos, best) && gap >= 15;
      const calm = values.filter((v) => winLoss(values[0]!, v) < 5).length >= 8;
      return recapture ? { ...r, j, s: 'recaptura' } : calm ? { ...r, j, s: 'parejas' } : undefined;
    },
  },
  incierto: {
    cupos: { varias: 130 },
    mira(m) { return sana(m) && m.ply >= 20 && m.ply % 5 === 0 ? { t: 'varias' } : undefined; },
    async analiza(r, e) {
      const pos = load(r.fen);
      const j = await todas(pos, e);
      const ok = buenas(j);
      if (ok.length < 4 || ok.length > 12 || Math.abs(j[mejorDe(j)]![0]) > 150) return undefined;
      const best = j[mejorDe(j)]![0];
      // Una jugada que parece natural y no lo es: activa una pieza o avanza un peón, pero cede algo concreto.
      const bad = Object.keys(j).filter((u) => !captura(pos, u) && winLoss(best, j[u]![0]) >= 18 && winLoss(best, j[u]![0]) < 60 && filaDe(destino(u), pos.turn) > filaDe(origen(u), pos.turn));
      if (bad.length === 0) return undefined;
      return { ...r, j, s: bad[0]! };
    },
  },
  transforma: {
    porPartida: 2, margen: 60, cupos: { devuelve: 60, cambia: 70 },
    mira(m) {
      if (m.pos.isCheck() || m.ply < 24 || m.eval < 170 || m.eval > 800 || legalMoves(m.pos).some((u) => u.length > 4)) return undefined;
      const lead = material(m.pos, m.pos.turn) - material(m.pos, opposite(m.pos.turn));
      const moves = legalMoves(m.pos);
      // Se pregunta por la posición, no por lo que se jugó: el motor dirá si transformar era lo mejor.
      if (lead >= 2 && m.ply % 4 < 2 && moves.some((u) => entrega(m.pos, u) >= 1)) return { t: 'devuelve', s: String(lead) };
      return moves.some((u) => parejo(m.pos, u)) ? { t: 'cambia', s: String(lead) } : undefined;
    },
    async analiza(r, e) {
      const pos = load(r.fen);
      const fits = (u: string) => (r.t === 'cambia' ? parejo(pos, u) : entrega(pos, u) >= 1);
      const [first] = await e.analyse(fenOf(pos), 1);
      if (!fits(first!.move)) return undefined;
      const j = await todas(pos, e);
      const best = mejorDe(j);
      const ok = buenas(j);
      const others = Object.entries(j).filter(([u]) => u !== best).map(([, [v]]) => v);
      return fits(best) && ok.every(fits) && ok.length <= 3 && j[best]![0] >= 200 && j[best]![0] < 90_000 && winLoss(j[best]![0], Math.max(...others)) >= 4 ? { ...r, l: [best], j } : undefined;
    },
  },
  modelo: {
    porPartida: 3, cupos: { momento: 180 },
    mira(m) {
      if (m.elo < 2600 || m.ganador !== m.pos.turn || m.ply < 18 || m.ply > 90 || m.pos.isCheck() || m.eval < -80 || m.eval > 350 || m.eval - m.despues > 15) return undefined;
      const last = m.previas.at(-1)!;
      return destino(last) === destino(m.uci) || legalMoves(m.pos).some((u) => u.length > 4) ? undefined : { t: 'momento', s: String(m.ply), q: [m.inicio, m.previas.join(' ')] };
    },
    analiza: (r, e) => destaca(r, e, 3, 500),
  },
};
async function decideCambio(r: Real, e: Engine): Promise<Real | undefined> {
  const pos = load(r.fen);
  const j = await todas(pos, e);
  const best = mejorDe(j);
  const trade = r.s!;
  const top = j[best]![0];
  if (Math.abs(top) > 220) return undefined;
  if (r.t === 'cambia') {
    const others = Object.entries(j).filter(([u]) => u !== trade).map(([, [v]]) => v);
    return best === trade && winLoss(top, Math.max(...others)) >= 6 ? { ...r, j, q: [Object.keys(j).filter((u) => u !== trade && !captura(pos, u)).sort((a, b) => j[b]![0] - j[a]![0])[0]!] } : undefined;
  }
  return !captura(pos, best) && winLoss(top, j[trade]![0]) >= 8 ? { ...r, j, q: [best] } : undefined;
}
