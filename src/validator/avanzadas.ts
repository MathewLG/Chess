/** Qué posición sirve para cada lección de las etapas 4 y 5, y qué debe confirmar Stockfish antes de publicarla. */
import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import type { Engine } from '../analysis/engine.ts';
import { winLoss } from '../analysis/score.ts';
import { buenas, posicionDe } from '../content/reales.ts';
import type { Avanzado, Real } from '../content/types.ts';
import { fenOf, legalMoves, material, matesInOne, play } from '../rules/position.ts';
import { patrones, type Patron } from '../rules/patrones.ts';
import { atraida, clavadas, despejada, interferida, rayosX, descubiertos, destino, enfiladas, entrega, esAbsoluta, esJaqueDoble, horquilla, origen, piezasAtrapadas, sinDefensor, temasDe } from '../rules/temas.ts';
import { mejorCuenta, respuestas, todas, type Fila } from './reales.ts';

export interface Receta {
  cupos: Record<string, number>;
  /** Temas de Lichess que valen la pena mirar: basta uno. */
  temas: string[];
  dificultad: [number, number];
  /** Votos mínimos en Lichess, de -100 a 100. Sin valor, 85. */
  votos?: number;
  regla: (f: Fila) => Real | undefined;
  analiza: (r: Real, e: Engine) => Promise<Real | undefined>;
}

const at = (pos: Chess, s: string) => pos.board.get(parseSquare(s)!);
const rival = (pos: Chess) => (pos.turn === 'white' ? 'black' as const : 'white' as const);
const noPromotion = (pos: Chess) => !legalMoves(pos).some((u) => u.length > 4);
const ventaja = (pos: Chess, color: 'white' | 'black') => material(pos, color) - material(pos, color === 'white' ? 'black' : 'white');
const tras = (f: Fila, t: string, extra: Partial<Real> = {}): Real => ({ id: f.id, fen: f.fen, previa: f.jugadas[0]!, t, l: f.jugadas.slice(1), ...extra });
const antes = (f: Fila, t: string, extra: Partial<Real> = {}): Real => ({ id: f.id, fen: f.fen, t, ...extra });
/** Lo que cambia el material para quien resuelve entre el inicio y el final de la línea. */
export const ganancia = (pos: Chess, line: string[]) => ventaja(line.reduce(play, pos), pos.turn) - ventaja(pos, pos.turn);
const ROL: Record<string, string> = { knight: 'caballo', queen: 'dama', pawn: 'peon', bishop: 'otra', rook: 'otra', king: 'otra' };

/** Primera jugada única o casi, y una línea en la que cada jugada propia es claramente la mejor. */
async function solucion(r: Real, e: Engine, exige = 15, minimo = 100): Promise<Real | undefined> {
  const pos = posicionDe(r);
  const line = r.l!;
  const j = await todas(pos, e);
  const ok = buenas(j);
  const best = Math.max(...Object.values(j).map(([v]) => v));
  if (ok.length > 2 || !ok.includes(line[0]!) || best < minimo) return undefined;
  const rest = Object.entries(j).filter(([u]) => !ok.includes(u)).map(([, [v]]) => v);
  if (rest.length === 0 || winLoss(best, Math.max(...rest)) < exige) return undefined;
  let here = play(pos, line[0]!);
  for (let i = 1; i < line.length; i++) {
    if (i % 2 === 0) {
      const [first, second] = await e.analyse(fenOf(here), 2);
      const mate = play(here, line[i]!).isCheckmate();
      if (!mate && (first!.move !== line[i] || (second && winLoss(first!.score, second.score) < 8))) return { ...r, j, l: line.slice(0, i) };
    }
    here = play(here, line[i]!);
  }
  return { ...r, j };
}
const conRespuestas = async (r: Real | undefined, e: Engine): Promise<Real | undefined> => (r ? { ...r, r: await respuestas(posicionDe(r), [r.l![0]!], e) } : undefined);
/** La línea completa sobrevivió: la lección necesita verla hasta el final. */
const entera = async (r: Real, e: Engine) => { const s = await solucion(r, e, 12); return s && s.l!.length === r.l!.length ? s : undefined; };

/** El final de la línea es un mate con una de las figuras pedidas. El tipo lleva la figura y si es en una jugada o en más. */
const figura = (cuales: Partial<Record<Patron, [una: number, varias: number]>>, temas: string[]): Receta => ({
  cupos: Object.fromEntries(Object.entries(cuales).flatMap(([k, [una, varias]]) => [[`${k}-una`, una], [`${k}-varias`, varias]])),
  temas, dificultad: [800, 2100], votos: 80,
  regla(f) {
    const line = f.jugadas.slice(1);
    if (line.length > 7 || line.some((u) => u.length > 4)) return undefined;
    const seen = patrones(line.reduce(play, f.despues)).filter((p) => p in cuales);
    return seen.length === 1 ? tras(f, `${seen[0]}-${line.length === 1 ? 'una' : 'varias'}`) : undefined;
  },
  analiza: entera,
});
/** Ataque que termina en mate o en ganancia clara, con el rey rival donde la lección lo pide. */
const contraRey = (temas: string[], donde: (rey: string, pos: Chess, line: string[]) => boolean, dificultad: [number, number] = [1200, 2300]): Receta => ({
  cupos: { mate: 80, gana: 70 }, temas, dificultad,
  regla(f) {
    const pos = f.despues;
    const line = f.jugadas.slice(1);
    if (line.length < 3 || line.length > 9 || pos.isCheck() || !noPromotion(pos)) return undefined;
    const king = makeSquare(pos.board.kingOf(rival(pos))!);
    if (!donde(king, pos, line)) return undefined;
    const end = line.reduce(play, pos);
    return end.isCheckmate() ? tras(f, 'mate') : ganancia(pos, line) >= 2 && mejorCuenta(end) < 2 ? tras(f, 'gana') : undefined;
  },
  async analiza(r, e) {
    const s = await solucion(r, e);
    if (!s || s.l!.length < 3) return undefined;
    const line = s.l!.length % 2 ? s.l! : s.l!.slice(0, -1);
    // Si se recortó la línea, lo que queda todavía cumple lo que anuncia el tipo.
    return (r.t === 'mate' ? s.l!.length === r.l!.length : ganancia(posicionDe(r), line) >= 2) ? { ...s, l: line } : undefined;
  },
});
/** Final en el que cada bando tiene solo reyes, peones y las piezas que acepta `son`. `salva` es la posición donde alguien falló de verdad: había una jugada que mantenía el equilibrio. */
const final = (temas: string[], son: (pos: Chess) => boolean): Receta => ({
  cupos: { gana: 90, salva: 60 }, temas, dificultad: [1000, 2300], votos: 70,
  regla(f) {
    const salva = f.rating % 3 !== 0;
    const pos = salva ? f.antes : f.despues;
    if (!son(pos) || pos.isCheck() || legalMoves(pos).length < 5) return undefined;
    return salva ? antes(f, 'salva') : tras(f, 'gana');
  },
  async analiza(r, e) {
    if (r.t === 'gana') return solucion(r, e, 20, 200);
    const j = await todas(posicionDe(r), e);
    const best = Object.keys(j).reduce((a, b) => (j[b]![0] > j[a]![0] ? b : a));
    const s = Math.abs(j[best]![0]) <= 60 ? await solucion({ ...r, l: [best] }, e, 25, -60) : undefined;
    return s && buenas(s.j!)[0] === best && buenas(s.j!).length === 1 ? s : undefined;
  },
});
const solo = (pos: Chess, roles: ('bishop' | 'knight' | 'rook' | 'queen')[]) => pos.board.occupied.diff(pos.board.king).diff(pos.board.pawn).diff(roles.reduce((s, r) => s.union(pos.board[r]), pos.board.king)).isEmpty();
const cuantas = (pos: Chess, role: 'bishop' | 'knight' | 'rook' | 'queen') => (['white', 'black'] as const).map((c) => pos.board[c].intersect(pos.board[role]).size());
const ambos = (pos: Chess, role: 'bishop' | 'knight' | 'rook' | 'queen') => solo(pos, [role]) && cuantas(pos, role).every((n) => n === 1);

export const RECETAS: Record<Avanzado, Receta> = {
  horquilla: {
    cupos: { caballo: 70, dama: 50, peon: 40, otra: 40 }, temas: ['fork'], dificultad: [900, 1700],
    regla(f) {
      const pos = f.despues;
      const [u, , w] = f.jugadas.slice(1);
      if (!w || pos.isCheck() || !noPromotion(pos)) return undefined;
      const hit = horquilla(pos, u!);
      return hit.length === 2 && hit.includes(destino(w)) && origen(w) === destino(u!) ? tras(f, ROL[at(pos, origen(u!))!.role]!, { q: hit }) : undefined;
    },
    analiza: solucion,
  },
  clavada: {
    cupos: { crea: 60, aprovecha: 80, relativa: 30 }, temas: ['pin'], dificultad: [900, 1800],
    regla(f) {
      const pos = f.despues;
      const [u, , w] = f.jugadas.slice(1);
      if (pos.isCheck() || !noPromotion(pos)) return undefined;
      const now = clavadas(pos, rival(pos));
      const next = clavadas(play(pos, u!), rival(pos)).filter((c) => c.atacante === destino(u!) && !now.some((n) => n.delante === c.delante));
      // Crea la clavada y después se lleva la pieza clavada.
      if (next.length === 1 && w && destino(w) === next[0]!.delante) return tras(f, esAbsoluta(pos, next[0]!) ? 'crea' : 'relativa', { q: [next[0]!.atacante, next[0]!.delante, next[0]!.detras] });
      const pinned = now.filter((c) => esAbsoluta(pos, c));
      if (pinned.length !== 1) return undefined;
      const [c] = pinned;
      // La pieza clavada parece defender la casilla de llegada y no puede.
      const guard = at(play(pos, u!), destino(u!)) && !legalMoves(play(pos, u!)).some((x) => origen(x) === c!.delante && destino(x) === destino(u!));
      const seems = clavadaVigila(pos, c!.delante, u!);
      return guard && seems && at(pos, destino(u!)) ? tras(f, 'aprovecha', { q: [c!.atacante, c!.delante, c!.detras] }) : undefined;
    },
    analiza: solucion,
  },
  enfilada: {
    cupos: { rey: 70, pieza: 40 }, temas: ['skewer'], dificultad: [800, 1900],
    regla(f) {
      const pos = f.despues;
      const [u, , w] = f.jugadas.slice(1);
      if (!w || pos.isCheck()) return undefined;
      const found = enfiladas(play(pos, u!), rival(pos)).filter((x) => x.atacante === destino(u!) && x.detras === destino(w));
      return found.length === 1 ? tras(f, at(pos, found[0]!.delante)!.role === 'king' ? 'rey' : 'pieza', { q: [found[0]!.atacante, found[0]!.delante, found[0]!.detras] }) : undefined;
    },
    analiza: solucion,
  },
  descubierto: {
    cupos: { jaque: 60, ataque: 50, doble: 45 }, temas: ['discoveredAttack', 'doubleCheck', 'discoveredCheck'], dificultad: [900, 1900],
    regla(f) {
      const pos = f.despues;
      const [u, , w] = f.jugadas.slice(1);
      if (pos.isCheck() || !noPromotion(pos)) return undefined;
      if (esJaqueDoble(pos, u!)) return tras(f, 'doble', { q: play(pos, u!).ctx().checkers.size() === 2 ? [destino(u!), ...descubiertos(pos, u!).filter((d) => at(play(pos, u!), d.hasta)?.role === 'king').map((d) => d.desde)] : [] });
      const seen = descubiertos(pos, u!);
      const king = seen.find((d) => at(play(pos, u!), d.hasta)?.role === 'king');
      if (king) return tras(f, 'jaque', { q: [king.desde, king.hasta] });
      const prey = w && seen.find((d) => d.hasta === destino(w) && d.desde === origen(w));
      return prey ? tras(f, 'ataque', { q: [prey.desde, prey.hasta] }) : undefined;
    },
    analiza: solucion,
  },
  defensor: {
    cupos: { captura: 80, desvia: 80 }, temas: ['capturingDefender', 'deflection'], dificultad: [1000, 1900],
    regla(f) {
      const line = f.jugadas.slice(1);
      if (!noPromotion(f.despues)) return undefined;
      const d = sinDefensor(f.despues, line);
      return d ? tras(f, d.clase, { q: [d.defensor, d.objetivo], l: line.slice(0, Math.max(3, line.length)) }) : undefined;
    },
    async analiza(r, e) { const s = await solucion(r, e); return s && s.l!.length >= 3 ? s : undefined; },
  },
  atrapada: {
    cupos: { encierra: 80, marca: 60 }, temas: ['trappedPiece'], dificultad: [900, 2000],
    regla(f) {
      const pos = f.despues;
      const line = f.jugadas.slice(1);
      if (pos.isCheck() || !noPromotion(pos)) return undefined;
      const after = play(pos, line[0]!);
      const caught = piezasAtrapadas(after);
      if (caught.length !== 1 || !line.some((u, i) => i > 1 && i % 2 === 0 && destino(u) === caught[0] || (i === 1 && origen(u) === caught[0]))) return undefined;
      return tras(f, f.rating % 3 === 0 ? 'marca' : 'encierra', { q: caught });
    },
    analiza: solucion,
  },
  sacrificio: {
    cupos: { mate: 90, material: 90 }, temas: ['sacrifice'], dificultad: [1100, 2000],
    regla(f) {
      const pos = f.despues;
      const line = f.jugadas.slice(1);
      if (line.length < 3 || line.length > 5 || !noPromotion(pos)) return undefined;
      const given = entrega(pos, line[0]!);
      // Se ve la entrega: el rival captura la pieza que acaba de llegar.
      if (given < 2 || destino(line[1]!) !== destino(line[0]!)) return undefined;
      const end = line.reduce(play, pos);
      if (end.isCheckmate()) return tras(f, 'mate', { q: [String(given)] });
      const net = ganancia(pos, line);
      return net >= 1 && mejorCuenta(end) <= net - 1 ? tras(f, 'material', { q: [String(given), String(net)] }) : undefined;
    },
    analiza: entera,
  },
  combinacion: {
    cupos: { dos: 170 }, temas: ['long', 'veryLong'], dificultad: [1200, 2100],
    regla(f) {
      const pos = f.despues;
      const line = f.jugadas.slice(1);
      if (line.length < 5 || line.length > 7 || line.some((u) => u.length > 4)) return undefined;
      const seen: string[] = [];
      let here = pos;
      for (let i = 0; i < line.length; i += 2) {
        const t = temaDe(here, line.slice(i));
        if (t && !seen.some((s) => s.endsWith(t))) seen.push(`${i}:${t}`);
        here = line.slice(i, i + 2).reduce(play, here);
      }
      return seen.length >= 2 ? tras(f, 'dos', { q: seen }) : undefined;
    },
    analiza: entera,
  },

  refuta: {
    cupos: { falla: 100, sirve: 60 }, temas: ['short', 'long', 'oneMove'], dificultad: [1100, 1900],
    regla(f) {
      if (f.antes.isCheck() || !noPromotion(f.antes) || !noPromotion(f.despues) || f.temas.has('hangingPiece') && f.rating < 1300) return undefined;
      return f.rating % 2 ? antes(f, 'falla', { s: f.jugadas[0]!, l: f.jugadas.slice(1) }) : antes(f, 'sirve');
    },
    async analiza(r, e) {
      const pos = posicionDe(r);
      const j = await todas(pos, e);
      const best = Object.keys(j).reduce((a, b) => (j[b]![0] > j[a]![0] ? b : a));
      if (Math.abs(j[best]![0]) > 350) return undefined;
      const uci = r.t === 'falla' ? r.s! : best;
      if (r.t === 'falla' && winLoss(j[best]![0], j[uci]![0]) < 25) return undefined;
      // Una jugada natural: la que sirve también captura, da jaque o avanza hacia el rival.
      const rr = await respuestas(pos, [uci], e);
      const lines = await e.analyse(fenOf(play(pos, uci)), 3);
      if (rr[uci]!.length > (r.t === 'falla' ? 1 : 2)) return undefined;
      return { ...r, s: uci, r: rr, j: { [uci]: [j[uci]![0], lines[0]!.move], [best]: j[best]! } };
    },
  },
  quieta: {
    cupos: { si: 70, no: 80 }, temas: ['short', 'long'], dificultad: [1000, 1800],
    regla(f) { return f.rating % 2 ? { ...antes(f, 'si') } : { id: f.id, fen: f.fen, previa: f.jugadas[0]!, t: 'no' }; },
    async analiza(r, e) {
      const pos = posicionDe(r);
      const lines = await e.analyse(fenOf(pos), 2);
      const [a] = lines;
      const count = ventaja(pos, pos.turn) * 100;
      if (r.t === 'si') {
        if (pos.isCheck() || mejorCuenta(pos) > 0 || matesInOne(pos).length > 0 || Math.abs(a!.score - count) > 90 || !noPromotion(pos)) return undefined;
        const other = await e.analyse(fenOf(sinTurno(pos)), 1);
        if (Math.abs(other[0]!.score + count) > 140 || mejorCuenta(sinTurno(pos)) > 0) return undefined;
      } else if (a!.score < count + 300 || a!.score > 90_000 && a!.mate! > 2) return undefined;
      return { ...r, j: { [a!.move]: [a!.score, a!.reply ?? null] } };
    },
  },
  intermedia: {
    cupos: { intermedia: 110 }, temas: ['intermezzo'], dificultad: [1000, 2200],
    regla(f) {
      const pos = f.despues;
      const took = f.jugadas[0]!;
      const first = f.jugadas[1]!;
      // El rival acaba de capturar, se podía recapturar y lo mejor es otra cosa.
      if (!at(f.antes, destino(took)) || pos.isCheck() || !noPromotion(pos)) return undefined;
      const back = legalMoves(pos).filter((u) => destino(u) === destino(took));
      return back.length > 0 && destino(first) !== destino(took) ? tras(f, 'intermedia', { q: back }) : undefined;
    },
    analiza: solucion,
  },
  compara: {
    cupos: { par: 150 }, temas: ['short', 'long', 'quietMove', 'defensiveMove'], dificultad: [1300, 2200],
    regla(f) { return f.antes.isCheck() || !noPromotion(f.antes) ? undefined : antes(f, 'par', { s: f.jugadas[0]! }); },
    async analiza(r, e) {
      const pos = posicionDe(r);
      const j = await todas(pos, e);
      const best = Object.keys(j).reduce((a, b) => (j[b]![0] > j[a]![0] ? b : a));
      const loss = winLoss(j[best]![0], j[r.s!]![0]);
      if (best === r.s || Math.abs(j[best]![0]) > 300 || loss < 18 || loss > 60) return undefined;
      // Tres jugadas de cada línea para poder mostrarlas y evaluarlas.
      const tail = async (u: string) => { const out = [u]; let here = play(pos, u); for (let i = 0; i < 3 && !here.isEnd(); i++) { const [x] = await e.analyse(fenOf(here), 1); out.push(x!.move); here = play(here, x!.move); } return out.join(' '); };
      return { ...r, q: [await tail(best), await tail(r.s!)], j: { [best]: j[best]!, [r.s!]: j[r.s!]! } };
    },
  },
  ramas: {
    cupos: { tres: 120, dos: 100 }, temas: ['mateIn2', 'mateIn3'], dificultad: [1000, 2000],
    regla(f) {
      const pos = f.despues;
      if (matesInOne(pos).length > 0 || !noPromotion(pos)) return undefined;
      const [u] = f.jugadas.slice(1);
      const after = play(pos, u!);
      const replies = legalMoves(after);
      if (f.temas.has('mateIn3')) return f.jugadas.length === 6 ? tras(f, 'tres') : undefined;
      if (replies.length < 2 || replies.length > 4) return undefined;
      const mates = replies.map((x) => matesInOne(play(after, x)));
      // Cada respuesta pide un mate distinto: por eso hay que revisar todas las ramas.
      return mates.every((m) => m.length > 0) && new Set(mates.map((m) => m[0])).size === replies.length ? tras(f, 'dos', { q: replies }) : undefined;
    },
    analiza: entera,
  },
  tranquila: {
    cupos: { tranquila: 110 }, temas: ['quietMove'], dificultad: [1300, 2200],
    regla(f) {
      const pos = f.despues;
      const [u] = f.jugadas.slice(1);
      if (pos.isCheck() || !noPromotion(pos) || at(pos, destino(u!)) || play(pos, u!).isCheck() || at(pos, origen(u!))!.role === 'king') return undefined;
      return tras(f, 'tranquila');
    },
    analiza: solucion,
  },
  castiga: {
    cupos: { material: 90, mate: 40 }, temas: ['opening'], dificultad: [900, 1900],
    regla(f) {
      const line = f.jugadas.slice(1);
      // Todavía es apertura: quedan casi todas las piezas.
      if (f.despues.board.occupied.size() < 26 || line.length < 1 || line.length > 7) return undefined;
      const end = line.reduce(play, f.despues);
      if (end.isCheckmate()) return tras(f, 'mate');
      return ganancia(f.despues, line) >= 2 ? tras(f, 'material') : undefined;
    },
    analiza: solucion,
  },
  ataque: {
    cupos: { mate: 80, gana: 70 }, temas: ['kingsideAttack', 'exposedKing', 'attackingF2F7'], dificultad: [1300, 2300],
    regla(f) {
      const line = f.jugadas.slice(1);
      if (line.length < 3 || line.length > 9 || f.despues.isCheck()) return undefined;
      const end = line.reduce(play, f.despues);
      return end.isCheckmate() ? tras(f, 'mate') : ganancia(f.despues, line) >= 2 ? tras(f, 'gana') : undefined;
    },
    analiza: solucion,
  },
  defensa: {
    cupos: { salva: 80, unica: 70 }, votos: 50, temas: ['equality'], dificultad: [1500, 2500],
    regla(f) {
      if (f.despues.isCheck() && legalMoves(f.despues).length < 3) return undefined;
      return f.temas.has('equality') ? tras(f, f.temas.has('defensiveMove') ? 'unica' : 'salva') : undefined;
    },
    analiza: async (r, e) => { const d = await solucion(r, e, 15, -90); const best = d && Math.max(...Object.values(d.j!).map(([v]) => v)); return best !== undefined && best < 100 ? d : undefined; },
  },
  reyactivo: {
    cupos: { peones: 80, piezas: 50 }, temas: ['pawnEndgame', 'rookEndgame', 'bishopEndgame', 'knightEndgame'], dificultad: [1100, 2100],
    regla(f) {
      const pos = f.despues;
      const [u] = f.jugadas.slice(1);
      if (pos.isCheck() || at(pos, origen(u!))!.role !== 'king' || at(pos, destino(u!))) return undefined;
      return tras(f, f.temas.has('pawnEndgame') ? 'peones' : 'piezas');
    },
    analiza: (r, e) => solucion(r, e, 15, -30),
  },
  simplifica: {
    cupos: { cambio: 120 }, temas: ['endgame'], dificultad: [1100, 2200],
    regla(f) {
      const pos = f.despues;
      const line = f.jugadas.slice(1);
      if (line.length < 3 || pos.isCheck()) return undefined;
      const [u, v] = line;
      const piece = (s: string) => at(pos, s)?.role;
      const big = (r?: string) => r !== undefined && r !== 'pawn' && r !== 'king';
      // Un intercambio parejo de piezas que deja menos piezas y una ventaja clara.
      if (!big(piece(origen(u!))) || !big(piece(destino(u!))) || destino(v!) !== destino(u!)) return undefined;
      const gave = entrega(pos, u!);
      return gave >= 0 && Math.abs(ganancia(pos, line.slice(0, 2))) <= 2 ? tras(f, 'cambio') : undefined;
    },
    analiza: solucion,
  },
  largo: {
    cupos: { largo: 160, maestro: 160 }, temas: ['veryLong', 'long'], dificultad: [1800, 3000],
    regla(f) {
      const line = f.jugadas.slice(1);
      if (line.length < 5 || line.length > 11 || line.some((u) => u.length > 4)) return undefined;
      return f.rating >= 2300 ? tras(f, 'maestro') : f.rating < 2150 ? tras(f, 'largo') : undefined;
    },
    async analiza(r, e) { const s = await solucion(r, e, 12); return s && s.l!.length >= 5 ? s : undefined; },
  },
  atraccion: {
    cupos: { rey: 90, pieza: 50 }, temas: ['attraction'], dificultad: [1000, 2100],
    regla(f) {
      const line = f.jugadas.slice(1);
      if (!noPromotion(f.despues) || line.length > 7) return undefined;
      const x = atraida(f.despues, line);
      return x ? tras(f, x.quien, { q: [x.casilla] }) : undefined;
    },
    analiza: entera,
  },
  interferencia: {
    cupos: { corta: 120 }, temas: ['interference'], dificultad: [1000, 2400], votos: 75,
    regla(f) {
      const pos = f.despues;
      const line = f.jugadas.slice(1);
      const x = noPromotion(pos) ? interferida(pos, line) : undefined;
      if (!x) return undefined;
      const third = line.slice(0, 2).reduce(play, pos);
      // Lo que cuidaba el defensor cae de verdad: se captura una pieza o es mate.
      return (at(third, x.objetivo) && at(third, x.objetivo)!.role !== 'pawn') || play(third, line[2]!).isCheckmate() ? tras(f, 'corta', { q: [x.corte, x.defensor, x.objetivo] }) : undefined;
    },
    analiza: entera,
  },
  despeje: {
    cupos: { linea: 90, casilla: 50 }, temas: ['clearance'], dificultad: [1000, 2300], votos: 75,
    regla(f) {
      const line = f.jugadas.slice(1);
      if (!noPromotion(f.despues) || line.length > 7) return undefined;
      const x = despejada(f.despues, line);
      return x ? tras(f, x.clase, { q: [x.libre, x.usa] }) : undefined;
    },
    analiza: entera,
  },
  rayosx: {
    cupos: { mate: 60, gana: 60 }, temas: ['xRayAttack'], dificultad: [900, 2300], votos: 70,
    regla(f) {
      const line = f.jugadas.slice(1);
      const x = noPromotion(f.despues) ? rayosX(f.despues, line) : undefined;
      return x ? tras(f, line.reduce(play, f.despues).isCheckmate() ? 'mate' : 'gana', { q: [x.desde, x.en, x.hasta] }) : undefined;
    },
    analiza: entera,
  },
  corona: {
    cupos: { avanza: 70, abre: 60, otra: 40 }, temas: ['promotion', 'underPromotion'], dificultad: [900, 2200], votos: 75,
    regla(f) {
      const pos = f.despues;
      const line = f.jugadas.slice(1);
      const i = line.findIndex((u, n) => n % 2 === 0 && u.length > 4);
      if (i < 0 || line.length > 7 || pos.isCheck()) return undefined;
      if (!line[i]!.endsWith('q')) return tras(f, 'otra', { q: [destino(line[i]!), line[i]![4]!] });
      if (i === 0) return undefined;
      return tras(f, at(pos, origen(line[0]!))!.role === 'pawn' ? 'avanza' : 'abre', { q: [destino(line[i]!), 'q'] });
    },
    async analiza(r, e) { const s = await solucion(r, e); return s && s.l!.some((u, n) => n % 2 === 0 && u.length > 4) && s.l!.length % 2 === 1 ? s : undefined; },
  },
  coz: figura({ coz: [50, 90] }, ['smotheredMate']),
  torrealfil: figura({ opera: [20, 40], morphy: [18, 36], pillsbury: [18, 36] }, ['operaMate', 'morphysMate', 'pillsburysMate']),
  torrecaballo: figura({ arabe: [18, 36], anastasia: [18, 36], gancho: [18, 36] }, ['arabianMate', 'anastasiaMate', 'hookMate']),
  alfiles: figura({ boden: [25, 50], vecinos: [25, 50] }, ['bodenMate', 'doubleBishopMate']),
  damasola: figura({ charreteras: [18, 36], paloma: [18, 36], golondrina: [16, 30] }, ['epauletteMate', 'dovetailMate', 'swallowtailMate']),
  septima: figura({ septima: [50, 70] }, ['blindSwineMate', 'mateIn2']),
  peondebil: contraRey(['attackingF2F7'], (_, pos, line) => destino(line[0]!) === (pos.turn === 'white' ? 'f7' : 'f2') && at(pos, destino(line[0]!))?.role === 'pawn', [900, 2100]),
  reycentro: contraRey(['exposedKing', 'middlegame', 'opening'], (k, pos) => 'de'.includes(k[0]!) && pos.board.occupied.size() >= 18 && pos.board.queen.intersect(pos.board[pos.turn]).nonEmpty()),
  enroquecorto: contraRey(['kingsideAttack'], (k, pos) => 'gh'.includes(k[0]!) && k[1] === (pos.turn === 'white' ? '8' : '1') && pos.board.occupied.size() >= 16, [1400, 2400]),
  enroquelargo: contraRey(['queensideAttack'], (k, pos) => 'abc'.includes(k[0]!) && k[1] === (pos.turn === 'white' ? '8' : '1') && pos.board.occupied.size() >= 14),
  finpeones: final(['pawnEndgame'], (pos) => solo(pos, [])),
  fintorres: final(['rookEndgame'], (pos) => ambos(pos, 'rook')),
  finalfiles: { ...final(['bishopEndgame'], (pos) => ambos(pos, 'bishop')), cupos: { gana: 90, salva: 50 } },
  fincaballos: { ...final(['knightEndgame'], (pos) => ambos(pos, 'knight')), cupos: { gana: 90, salva: 50 } },
  findamas: { ...final(['queenEndgame'], (pos) => ambos(pos, 'queen')), cupos: { gana: 90, salva: 50 } },
};

const sinTurno = (pos: Chess): Chess => { const next = pos.clone(); next.turn = rival(pos); next.epSquare = undefined; return next; };
/** La pieza de `square` capturaría en la casilla de llegada si no estuviera clavada. */
function clavadaVigila(pos: Chess, square: string, uci: string): boolean {
  const after = play(pos, uci).clone();
  after.board.take(after.board.kingOf(after.turn)!);
  return after.dests(parseSquare(square)!, { ...after.ctx(), king: undefined, mustCapture: false, variantEnd: false }).has(parseSquare(destino(uci))!);
}
/** Tema de la primera jugada de una línea, si las reglas lo confirman. */
export const temaDe = (pos: Chess, line: string[]): string | undefined => temasDe(pos, line)[0];
