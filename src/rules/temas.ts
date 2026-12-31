/** Reconoce temas tácticos solo con las reglas: sirve para elegir posiciones y para explicarlas sin afirmar de más. */
import { attacks, between, ray } from 'chessops/attacks';
import type { Chess } from 'chessops/chess';
import type { Color, Role } from 'chessops/types';
import { makeSquare, opposite, parseSquare } from 'chessops/util';
import { cambio } from './cambios.ts';
import { legalMoves, passTurn, PIECE_VALUE, play } from './position.ts';

const sq = (s: string) => parseSquare(s)!;
const worth = (role: Role) => (role === 'king' ? 100 : PIECE_VALUE[role]);
const roleAt = (pos: Chess, s: string) => pos.board.getRole(sq(s));
const isSlider = (role: Role) => role === 'bishop' || role === 'rook' || role === 'queen';
export const destino = (uci: string) => uci.slice(2, 4);
export const origen = (uci: string) => uci.slice(0, 2);

/** Casillas enemigas a las que apunta la pieza de `from`. */
export function apunta(pos: Chess, from: string): string[] {
  const piece = pos.board.get(sq(from))!;
  return [...attacks(piece, sq(from), pos.board.occupied).intersect(pos.board[opposite(piece.color)])].map(makeSquare);
}

/** Piezas que ataca con provecho la que acaba de mover: el rey, algo que vale más o algo sin defensa. */
export function horquilla(pos: Chess, uci: string): string[] {
  const after = play(pos, uci);
  const to = destino(uci);
  const mine = worth(after.board.getRole(sq(to))!);
  return apunta(after, to).filter((s) => {
    const role = roleAt(after, s)!;
    if (role === 'king' || worth(role) > mine) return true;
    return role !== 'pawn' && defensores(after, s).length === 0;
  });
}
/** Piezas del mismo bando que protegen una casilla. */
export function defensores(pos: Chess, square: string): string[] {
  const color = pos.board.getColor(sq(square))!;
  return [...pos.board[color].without(sq(square))].filter((f) => attacks(pos.board.get(f)!, f, pos.board.occupied).has(sq(square))).map(makeSquare);
}

export interface Alineada { atacante: string; delante: string; detras: string }
/** Dos piezas de `color` en la misma línea de una torre, un alfil o una dama rival, sin nada más en medio. */
export function alineadas(pos: Chess, color: Color): Alineada[] {
  const out: Alineada[] = [];
  for (const from of pos.board[opposite(color)]) {
    const piece = pos.board.get(from)!;
    if (!isSlider(piece.role)) continue;
    for (const front of attacks(piece, from, pos.board.occupied).intersect(pos.board[color])) {
      const beyond = attacks(piece, from, pos.board.occupied.without(front)).intersect(pos.board[color]).diff(attacks(piece, from, pos.board.occupied)).without(front);
      for (const back of beyond) if (ray(from, front).has(back) && between(from, back).has(front)) out.push({ atacante: makeSquare(from), delante: makeSquare(front), detras: makeSquare(back) });
    }
  }
  return out;
}
/** Clavadas: detrás está el rey o algo que vale más que la pieza de delante. */
export const clavadas = (pos: Chess, color: Color): Alineada[] => alineadas(pos, color).filter(({ delante, detras, atacante }) => {
  const [front, back, by] = [delante, detras, atacante].map((s) => roleAt(pos, s)!) as [Role, Role, Role];
  return front !== 'king' && worth(back) > worth(front) && (back === 'king' || worth(back) > worth(by));
});
export const esAbsoluta = (pos: Chess, c: Alineada) => roleAt(pos, c.detras) === 'king';
/** Enfiladas: delante está el rey o algo que vale lo mismo o más, y lo de atrás se gana. */
export const enfiladas = (pos: Chess, color: Color): Alineada[] => alineadas(pos, color).filter(({ delante, detras, atacante }) => {
  const [front, back, by] = [delante, detras, atacante].map((s) => roleAt(pos, s)!) as [Role, Role, Role];
  return (front === 'king' || (worth(front) >= worth(back) && worth(front) > worth(by))) && back !== 'pawn' && back !== 'king' && (worth(back) > worth(by) || defensores(quita(pos, delante), detras).length === 0);
});
const quita = (pos: Chess, s: string): Chess => { const next = pos.clone(); next.board.take(sq(s)); return next; };

/** Ataques que aparecen porque la pieza que movió dejó libre una línea. */
export function descubiertos(pos: Chess, uci: string): { desde: string; hasta: string }[] {
  const after = play(pos, uci);
  const out: { desde: string; hasta: string }[] = [];
  for (const from of after.board[pos.turn]) {
    const piece = after.board.get(from)!;
    if (!isSlider(piece.role) || !pos.board.get(from) || makeSquare(from) === destino(uci)) continue;
    const before = new Set(apunta(pos, makeSquare(from)));
    for (const s of apunta(after, makeSquare(from))) if (!before.has(s) && s !== destino(uci) && between(from, sq(s)).has(sq(origen(uci)))) out.push({ desde: makeSquare(from), hasta: s });
  }
  return out;
}
export const esJaqueDoble = (pos: Chess, uci: string) => { const after = play(pos, uci); return after.isCheck() && after.ctx().checkers.size() === 2; };

export type Desvio = { clase: 'captura' | 'desvia'; defensor: string; objetivo: string };
/** La primera jugada quita o aleja a quien defendía la casilla donde cae la tercera. */
export function sinDefensor(pos: Chess, line: string[]): Desvio | undefined {
  const [a, b, c] = line;
  if (!a || !b || !c) return undefined;
  const objetivo = destino(c);
  const target = pos.board.get(sq(objetivo));
  if (!target || target.color === pos.turn || objetivo === destino(a)) return undefined;
  const guards = defensores(pos, objetivo);
  if (guards.includes(destino(a))) return { clase: 'captura', defensor: destino(a), objetivo };
  if (guards.includes(origen(b)) && b.slice(2, 4) === destino(a)) {
    const after = play(play(pos, a), b);
    if (!attacks(after.board.get(sq(destino(b)))!, sq(destino(b)), after.board.occupied).has(sq(objetivo))) return { clase: 'desvia', defensor: origen(b), objetivo };
  }
  return undefined;
}

/** La pieza de `square` está atacada con ganancia y ninguna de sus jugadas la salva. Le toca a su dueño. */
export function atrapada(pos: Chess, square: string): boolean {
  if (pos.isCheck() || cambio(passTurn(pos), square) < 2) return false;
  return legalMoves(pos).filter((u) => origen(u) === square).every((u) => {
    const after = play(pos, u);
    const gained = pos.board.get(sq(destino(u))) ? PIECE_VALUE[pos.board.getRole(sq(destino(u)))!] : 0;
    return !after.isEnd() && cambio(after, destino(u)) - gained >= 2;
  });
}
export const piezasAtrapadas = (pos: Chess): string[] => (pos.isCheck() ? [] : [...pos.board[pos.turn].diff(pos.board.king).diff(pos.board.pawn)].map(makeSquare).filter((s) => atrapada(pos, s)));

/** Lo que entrega una jugada si el rival captura en su casilla de llegada. Cero o menos si no entrega nada. */
export function entrega(pos: Chess, uci: string): number {
  const after = play(pos, uci);
  if (after.isEnd()) return 0;
  const gained = pos.board.get(sq(destino(uci))) ? PIECE_VALUE[pos.board.getRole(sq(destino(uci)))!] : 0;
  return cambio(after, destino(uci)) - gained;
}

/** El rival captura en la casilla de la entrega y su rey o su pieza valiosa queda peor ahí. */
export function atraida(pos: Chess, line: string[]): { casilla: string; quien: 'rey' | 'pieza' } | undefined {
  const [a, b, c, , e] = line;
  if (!a || !b || !c || destino(a) !== destino(b) || entrega(pos, a) < 2) return undefined;
  const casilla = destino(b);
  const there = play(play(pos, a), b);
  const role = roleAt(there, casilla)!;
  if (role === 'king') return play(there, c).isCheck() ? { casilla, quien: 'rey' } : undefined;
  if (role !== 'queen' && role !== 'rook') return undefined;
  if (!apunta(play(there, c), destino(c)).includes(casilla)) return undefined;
  return e && destino(e) === casilla && worth(role) > worth(roleAt(pos, origen(a))!) - 1 ? { casilla, quien: 'pieza' } : undefined;
}
/** La primera jugada corta la línea entre un defensor y lo que cuidaba, que cae en la tercera. */
export function interferida(pos: Chess, line: string[]): { corte: string; defensor: string; objetivo: string } | undefined {
  const [a, b, c] = line;
  if (!a || !b || !c || destino(c) === destino(a)) return undefined;
  const corte = destino(a);
  const objetivo = destino(c);
  const them = opposite(pos.turn);
  const after = play(pos, a);
  if (origen(c) === corte) return undefined;
  for (const from of pos.board[them]) {
    const piece = pos.board.get(from)!;
    if (!isSlider(piece.role) || !between(from, sq(objetivo)).has(sq(corte))) continue;
    if (attacks(piece, from, pos.board.occupied).has(sq(objetivo)) && !attacks(piece, from, after.board.occupied).has(sq(objetivo))) return { corte, defensor: makeSquare(from), objetivo };
  }
  return undefined;
}
/** La primera jugada quita una pieza propia que estorbaba a la que mueve en la tercera. */
export function despejada(pos: Chess, line: string[]): { libre: string; usa: string; clase: 'linea' | 'casilla' } | undefined {
  const [a, , c] = line;
  if (!a || !c) return undefined;
  const libre = origen(a);
  const from = origen(c);
  if (from === destino(a) || from === libre || !pos.board[pos.turn].has(sq(from))) return undefined;
  if (destino(c) === libre) return { libre, usa: from, clase: 'casilla' };
  return between(sq(from), sq(destino(c))).has(sq(libre)) ? { libre, usa: from, clase: 'linea' } : undefined;
}
/** Una pieza de línea apoya la jugada a través de la pieza rival que va a recapturar. */
export function rayosX(pos: Chess, line: string[]): { desde: string; en: string; hasta: string } | undefined {
  const [a, b, c] = line;
  if (!a || !b || !c) return undefined;
  const hasta = destino(a);
  if (destino(b) !== hasta || destino(c) !== hasta || origen(c) === origen(a)) return undefined;
  const from = sq(origen(c));
  if (!pos.board[pos.turn].has(from) || !isSlider(pos.board.getRole(from)!)) return undefined;
  const middle = between(from, sq(hasta));
  return middle.has(sq(origen(b))) && middle.intersect(play(pos, a).board.occupied).size() === 1 ? { desde: origen(c), en: origen(b), hasta } : undefined;
}

export type Tema = 'horquilla' | 'clavada' | 'enfilada' | 'descubierto' | 'doble' | 'defensor' | 'desvia' | 'sacrificio';
/** Temas que las reglas confirman en la primera jugada de una línea. El primero es el que mejor la describe. */
export function temasDe(pos: Chess, line: string[]): Tema[] {
  const [u, v, w] = line;
  if (!u) return [];
  const out: Tema[] = [];
  const after = play(pos, u);
  const them = opposite(pos.turn);
  if (esJaqueDoble(pos, u)) out.push('doble');
  if (descubiertos(pos, u).some((x) => roleAt(after, x.hasta) === 'king' || (w && x.hasta === destino(w) && x.desde === origen(w)))) out.push('descubierto');
  const guard = sinDefensor(pos, line);
  if (guard) out.push(guard.clase === 'captura' ? 'defensor' : 'desvia');
  if (w && enfiladas(after, them).some((x) => x.atacante === destino(u) && x.detras === destino(w))) out.push('enfilada');
  if (w && origen(w) === destino(u)) { const f = horquilla(pos, u); if (f.length >= 2 && f.includes(destino(w))) out.push('horquilla'); }
  if (w && v && entrega(pos, u) >= 2 && destino(v) === destino(u)) out.push('sacrificio');
  if (clavadas(after, them).some((c) => c.atacante === destino(u))) out.push('clavada');
  return out;
}
