import type { Chess } from 'chessops/chess';
import type { Color, Role } from 'chessops/types';
import { makeSquare, parseSquare } from 'chessops/util';
import { roleName } from '../../rules/names.ts';
import { load, playQuiet, quietDests } from '../../rules/position.ts';
import { distancia, esClara } from '../azar.ts';
import type { Constructor, Juicio } from '../types.ts';

const femenina = (role: Role) => role === 'rook' || role === 'queen';
export const conArticulo = (role: Role) => `${femenina(role) ? 'la' : 'el'} ${roleName(role)}`;
const bando = (color: Color, role: Role) => `${color === 'white' ? 'blanc' : 'negr'}${femenina(role) ? 'a' : 'o'}`;

/** Casillas a las que puede ir una pieza, según las reglas. */
export const destinosDe = (pos: Chess, square: string): string[] => [...pos.dests(parseSquare(square)!)].map(makeSquare);

const entreMedias = (a: string, b: string): string[] => {
  const [df, dr] = [b.charCodeAt(0) - a.charCodeAt(0), Number(b[1]) - Number(a[1])];
  const n = Math.max(Math.abs(df), Math.abs(dr));
  return Array.from({ length: n - 1 }, (_, i) => String.fromCharCode(a.charCodeAt(0) + (df / n) * (i + 1)) + (Number(a[1]) + (dr / n) * (i + 1)));
};

/** Por qué la pieza de `from` no puede ir a `to`. */
export function porQueNo(pos: Chess, from: string, to: string): string {
  const piece = pos.board.get(parseSquare(from)!)!;
  const target = pos.board.get(parseSquare(to)!);
  const { role, color } = piece;
  if (from === to) return 'La casilla donde ya está la pieza no cuenta como destino.';
  if (target?.color === color) return `En ${to} ya hay una pieza de tu bando, y en cada casilla cabe una sola.`;
  const [df, dr] = [Math.abs(from.charCodeAt(0) - to.charCodeAt(0)), Math.abs(Number(from[1]) - Number(to[1]))];
  const straight = df === 0 || dr === 0;
  const diagonal = df === dr;
  if (role === 'king') return distancia(from, to) > 1 ? 'El rey avanza una sola casilla, y alguna de las que marcaste está más lejos.' : `El rey no puede ir a ${to}.`;
  if (role === 'knight') return 'El caballo salta en L: dos casillas rectas y una hacia un lado. Siempre cae en una casilla del otro color.';
  if (role === 'pawn') {
    const forward = (Number(to[1]) - Number(from[1])) * (color === 'white' ? 1 : -1);
    if (forward <= 0) return 'El peón nunca retrocede ni va hacia los lados.';
    if (df === 0) return forward > 1 && !/[27]/.test(from[1]!) ? 'Solo desde su casilla de salida el peón puede avanzar dos.' : target || pos.board.get(parseSquare(entreMedias(from, to)[0] ?? to)!) ? 'El peón no puede avanzar si tiene una pieza enfrente.' : 'El peón avanza una casilla, o dos si está en su casilla de salida.';
    return 'En diagonal el peón solo se mueve para capturar, y solo una casilla.';
  }
  const fits = (role !== 'bishop' && straight) || (role !== 'rook' && diagonal);
  if (!fits) {
    return role === 'rook' ? 'La torre va recto por su fila o su columna, nunca en diagonal.'
      : role === 'bishop' ? 'El alfil solo va en diagonal, nunca recto.'
      : 'La dama va recto o en diagonal, y no dobla a media jugada.';
  }
  return `En el camino a ${to} hay una pieza. ${femenina(role) ? 'La' : 'El'} ${roleName(role)} se detiene antes: no salta.`;
}

const PISTA: Record<Role, string> = {
  king: 'Mira las ocho casillas que tocan al rey. En la orilla hay menos.',
  rook: 'Recorre cuatro caminos: arriba, abajo, izquierda y derecha. Detente donde algo estorbe.',
  bishop: 'Recorre sus cuatro diagonales, una por una, hasta la orilla o hasta donde algo estorbe.',
  queen: 'Primero marca lo que haría una torre. Después, lo que haría un alfil.',
  knight: 'Avanza dos casillas en línea recta y luego una hacia un lado. Hazlo en las cuatro direcciones.',
  pawn: 'Mira primero enfrente. Después, las dos casillas en diagonal hacia adelante.',
};

/** `destinos|fen|casilla`: marcar todas las casillas a las que puede ir una pieza. */
export const destinos: Constructor = ([fen, square], id) => {
  const pos = load(fen!);
  const { role, color } = pos.board.get(parseSquare(square!)!)!;
  const right = destinosDe(pos, square!);
  const captures = right.filter((s) => pos.board.get(parseSquare(s)!));
  const none = role === 'pawn' ? { ninguna: 'No puede moverse' } : {};
  const cuantas = right.length === 0 ? 'No puede ir a ninguna.' : right.length === 1 ? 'Solo puede ir a una casilla.' : `Son ${right.length} casillas.`;
  return {
    id,
    titulo: `Marca todos los destinos ${femenina(role) ? 'de la' : 'del'} ${roleName(role)}`,
    texto: `Es ${conArticulo(role)} ${bando(color, role)} de la casilla señalada. Toca cada casilla a la que puede ir en una jugada.`,
    vista: { fen: fen!, foco: square },
    accion: { tipo: 'casillas', varias: true, ...none },
    revisa: (r): Juicio => {
      const marked = r[0] === 'ninguna' ? [] : r;
      const extra = marked.filter((s) => !right.includes(s));
      const missing = right.filter((s) => !marked.includes(s));
      if (extra.length === 0 && missing.length === 0) return { bien: true, texto: cuantas, vista: { destinos: right } };
      if (extra.length > 0) return { bien: false, clase: 'regla', sobran: extra, texto: porQueNo(pos, square!, extra[0]!) };
      const forgotten = missing.some((s) => captures.includes(s)) && marked.length > 0;
      return { bien: false, clase: forgotten ? 'candidata-omitida' : 'regla', texto: forgotten ? 'Falta una casilla: también puede ir a donde hay una pieza rival, si la captura.' : `Lo que marcaste está bien, pero ${missing.length === 1 ? 'falta una casilla' : `faltan ${missing.length} casillas`}.` };
    },
    correcta: right.length > 0 ? right : ['ninguna'],
    solucion: { texto: right.length === 0 ? 'No puede ir a ninguna: tiene una pieza enfrente y nada que capturar.' : right.length === 1 ? 'Solo puede ir a una casilla: la que tiene círculo.' : `${cuantas} Son las que tienen círculo.`, vista: { destinos: right } },
    pista: PISTA[role],
  };
};

/** Camino más corto de una pieza cuando nadie más mueve. `undefined` si no hay. */
export function camino(pos: Chess, from: string, goal: (square: string, pos: Chess) => boolean, max = 6): string[] | undefined {
  const seen = new Set([from]);
  let front: { pos: Chess; at: string; path: string[] }[] = [{ pos, at: from, path: [] }];
  for (let depth = 0; depth < max; depth++) {
    const next: typeof front = [];
    for (const node of front) {
      const pawn = node.pos.board.pawn.has(parseSquare(node.at)!);
      for (const to of [...quietDests(node.pos, parseSquare(node.at)!)].map(makeSquare)) {
        if (seen.has(to)) continue;
        seen.add(to);
        const uci = `${node.at}${to}${pawn && /[18]/.test(to) ? 'q' : ''}`;
        const after = playQuiet(node.pos, uci);
        const path = [...node.path, uci];
        if (goal(to, after)) return path;
        next.push({ pos: after, at: to, path });
      }
    }
    front = next;
  }
  return undefined;
}

/** `ruta|fen|desde|hasta`: llegar con una pieza en el menor número de jugadas, o decir que es imposible. */
export const ruta: Constructor = ([fen, from, goal], id) => {
  const pos = load(fen!);
  const { role } = pos.board.get(parseSquare(from!)!)!;
  const best = camino(pos, from!, (s) => s === goal);
  const n = best?.length ?? 3;
  const never = role === 'bishop';
  const arrives = (moves: string[]) => {
    let at = from!;
    for (const uci of moves) if (uci.startsWith(at)) at = uci.slice(2, 4);
    return at === goal;
  };
  const color = (s: string) => (esClara(s) ? 'clara' : 'oscura');
  const name = conArticulo(role);
  return {
    id,
    titulo: never ? `¿Puede el alfil llegar a ${goal}?` : `Lleva ${name} a ${goal} en ${n} jugadas`,
    texto: never ? 'La casilla con círculo es la meta. El rival no mueve. Llega en dos jugadas, o di que es imposible.' : 'La casilla con círculo es la meta. En este ejercicio el rival no mueve.',
    vista: { fen: fen!, foco: from, destinos: [goal!] },
    accion: { tipo: 'ruta', jugadas: best ? n : 2, llego: arrives, ...(never ? { ninguna: 'Nunca puede llegar' } : {}) },
    revisa: (r) => {
      if (r[0] === 'ninguna') return best ? { bien: false, clase: 'regla', texto: 'Sí puede: las dos casillas son del mismo color.' } : { bien: true, texto: `La meta es ${color(goal!)} y el alfil está en una casilla ${color(from!)}. Nunca cambia de color.` };
      if (!best) return { bien: false, clase: 'regla', texto: `Compara los colores: el alfil está en una casilla ${color(from!)}.` };
      if (arrives(r) && r.length <= n) return { bien: true, texto: `Llegaste en ${r.length} jugadas. No existe un camino más corto.` };
      return { bien: false, clase: 'regla', texto: r.some((uci) => !uci.startsWith(from!) && !r.some((v) => v.endsWith(uci.slice(0, 2)))) ? `Mueve solo ${name}.` : `Hay un camino de ${n} jugadas. Piensa primero desde qué casillas se llega a la meta.` };
    },
    correcta: best ?? ['ninguna'],
    solucion: best
      ? { texto: `Un camino: ${[from, ...best.map((u) => u.slice(2, 4))].join(', ')}.`, vista: { flechas: best.map((u, i) => ({ desde: u.slice(0, 2), hasta: u.slice(2, 4), papel: 'ataca' as const, numero: i + 1 })) } }
      : { texto: `Es imposible. El alfil está en una casilla ${color(from!)} y la meta es ${color(goal!)}.` },
    pista: never ? 'Compara el color de las dos casillas.' : 'Empieza por el final: ¿desde qué casillas se llega a la meta en una jugada?',
  };
};

/** El rival y su rey no intervienen: ninguna pieza está atacada ni a tiro. */
export const sinContacto = (fen: string): boolean => {
  const pos = load(fen);
  return [...pos.board[pos.turn]].every((s) => pos.dests(s).intersect(pos.board.occupied).isEmpty());
};
