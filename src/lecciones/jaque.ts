import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import { capitalize, pieceAt } from '../rules/names.ts';
import { legalMoves, load, loadLoose } from '../rules/position.ts';
import { arma, elige, entre, intenta, reparte } from '../tareas/azar.ts';
import type { Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import type { Leccion } from './types.ts';

export const quienDaJaque = (pos: Chess): string[] => [...pos.ctx().checkers].map(makeSquare);
export const reyDe = (pos: Chess): string => makeSquare(pos.board.kingOf(pos.turn)!);

type Forma = 'mover' | 'capturar' | 'interponer';
const FORMA: Record<Forma, string> = { mover: 'Mueve el rey', capturar: 'Captura la pieza que ataca', interponer: 'Interpone una pieza' };
export function formaDe(pos: Chess, uci: string): Forma {
  if (uci.startsWith(reyDe(pos))) return 'mover';
  return quienDaJaque(pos).includes(uci.slice(2, 4)) ? 'capturar' : 'interponer';
}

/** `quien|fen`: tocar la pieza que da jaque, o decir que no hay. */
const quien: Constructor = ([fen], id) => {
  const pos = load(fen!);
  const right = quienDaJaque(pos);
  const king = `rey ${pos.turn === 'white' ? 'blanco' : 'negro'}`;
  const text = right.length > 0 ? `${capitalize(pieceAt(pos, right[0]!, 'casillas'))} ataca al ${king}: es jaque.` : `Ninguna pieza ataca al ${king}. No hay jaque.`;
  return {
    id,
    titulo: `¿El ${king} está en jaque?`,
    texto: 'Si lo está, toca la pieza que lo ataca.',
    vista: { fen: fen!, foco: reyDe(pos), ocultaJaque: true },
    accion: { tipo: 'casillas', varias: false, ninguna: 'No está en jaque' },
    revisa: ([r]) => {
      if (r === 'ninguna' ? right.length === 0 : right.includes(r!)) return { bien: true, texto: text, vista: { flechas: right.map((s) => ({ desde: s, hasta: reyDe(pos), papel: 'ataca' as const })) } };
      return { bien: false, clase: 'amenaza-no-vista', texto: r === 'ninguna' ? 'Sí está atacado. Parte del rey y mira en todas las direcciones; revisa también los saltos de caballo.' : 'Esa pieza no llega hasta el rey. Revisa cómo se mueve y si algo le cierra el paso.' };
    },
    correcta: right.length > 0 ? [right[0]!] : ['ninguna'],
    solucion: { texto: text, vista: { flechas: right.map((s) => ({ desde: s, hasta: reyDe(pos), papel: 'ataca' as const })) } },
    pista: 'Parte del rey: mira filas, columnas, diagonales y saltos de caballo.',
  };
};

/** `salidas|fen`: encontrar todas las jugadas que resuelven el jaque. */
const salidas: Constructor = ([fen], id) => {
  const pos = load(fen!);
  const all = legalMoves(pos);
  const count = (f: Forma) => all.filter((u) => formaDe(pos, u) === f).length;
  const sum = `${all.length === 1 ? 'Hay una salida' : `Hay ${all.length} salidas`}: ${count('mover')} moviendo el rey, ${count('capturar')} capturando y ${count('interponer')} interponiendo.`;
  return {
    id,
    titulo: 'Encuentra todas las salidas del jaque',
    texto: `Juegan las ${pos.turn === 'white' ? 'blancas' : 'negras'}. Haz cada jugada que saque al rey del jaque. El tablero regresa después de cada una.`,
    vista: { fen: fen! },
    accion: { tipo: 'todas', ninguna: 'Ya no hay más' },
    revisa: (r) => {
      const missing = all.filter((u) => !r.includes(u));
      if (missing.length === 0) return { bien: true, texto: sum };
      const kind = formaDe(pos, missing[0]!);
      return { bien: false, clase: 'candidata-omitida', ...(kind === 'capturar' ? { repasar: 'captura' } : {}), texto: `Encontraste ${r.length} de ${all.length}. ${{ mover: 'Revisa otra vez las casillas junto al rey.', capturar: '¿Alguna pieza puede capturar a la que da jaque?', interponer: '¿Alguna pieza puede ponerse en medio?' }[kind]}` };
    },
    correcta: all,
    solucion: { texto: sum, vista: { flechas: all.map((u) => ({ desde: u.slice(0, 2), hasta: u.slice(2, 4), papel: 'ataca' as const })) } },
    pista: 'Hazte tres preguntas: ¿puede moverse el rey?, ¿puedo capturar la pieza que ataca?, ¿puedo poner algo en medio?',
  };
};

/** `forma|fen|jugada`: clasificar una salida. */
const forma: Constructor = ([fen, uci], id) => {
  const pos = load(fen!);
  const right = formaDe(pos, uci!);
  return {
    id,
    titulo: '¿Cómo sale del jaque esta jugada?',
    texto: 'La flecha muestra la jugada.',
    vista: { fen: fen!, flechas: [{ desde: uci!.slice(0, 2), hasta: uci!.slice(2, 4), papel: 'ataca' }] },
    accion: { tipo: 'opcion', opciones: (Object.keys(FORMA) as Forma[]).map((f) => ({ id: f, texto: FORMA[f] })) },
    revisa: ([r]) => (r === right
      ? { bien: true, texto: { mover: 'El rey se va a una casilla que nadie ataca.', capturar: 'Al capturar la pieza que ataca, el jaque desaparece.', interponer: 'La pieza queda en medio y corta el ataque.' }[right] }
      : { bien: false, clase: 'regla', texto: '¿Qué pieza se mueve y qué hay en la casilla a la que llega?' }),
    correcta: [right],
    solucion: { texto: `${FORMA[right]}.` },
    pista: 'Mira primero qué pieza se mueve.',
  };
};

/** `puede|fen|casilla`: decir si el rey puede ir a una casilla. */
const puede: Constructor = ([fen, to], id) => {
  const pos = load(fen!);
  const ok = pos.dests(parseSquare(reyDe(pos))!).has(parseSquare(to!)!);
  // Quién ataca la casilla cuando el rey ya no estorba.
  const board = loadLoose(fen!);
  board.board.take(parseSquare(reyDe(pos))!);
  const attackers = [...board.kingAttackers(parseSquare(to!)!, pos.turn === 'white' ? 'black' : 'white', board.board.occupied)].map(makeSquare);
  const text = ok ? `Ninguna pieza rival ataca ${to}: el rey puede ir.` : `${capitalize(pieceAt(pos, attackers[0]!, 'casillas'))} ataca ${to}. Sería ilegal.`;
  const flechas = attackers.map((s) => ({ desde: s, hasta: to!, papel: 'ataca' as const }));
  return {
    id,
    titulo: `¿El rey puede ir a ${to}?`,
    texto: `Es el rey ${pos.turn === 'white' ? 'blanco' : 'negro'} y le toca jugar.`,
    vista: { fen: fen!, foco: to },
    accion: { tipo: 'opcion', opciones: [{ id: 'si', texto: 'Sí puede' }, { id: 'no', texto: 'No, esa casilla está atacada' }] },
    revisa: ([r]) => ((r === 'si') === ok ? { bien: true, texto: text, vista: { flechas } } : { bien: false, clase: ok ? 'regla' : 'amenaza-no-vista', texto: ok ? 'Revisa cada pieza rival: ninguna llega a esa casilla.' : 'Una pieza rival llega a esa casilla. Imagina que el rey ya está ahí y busca de dónde lo atacan.' }),
    correcta: [ok ? 'si' : 'no'],
    solucion: { texto: text, vista: { flechas } },
    pista: 'Imagina al rey en esa casilla y mira en todas las direcciones.',
  };
};

export const GUERRA = '4k3/8/pppppppp/8/8/PPPPPPPP/8/4K3 w - - 0 1';
const guerra: Constructor = ([side], id) => ({
  id,
  titulo: 'Guerra de peones',
  texto: 'Solo reyes y peones. Gana quien corone primero, o quien deje al rival sin salida de un jaque.',
  vista: { fen: GUERRA },
  accion: { tipo: 'partida', meta: { bando: side === 'n' ? 'black' : 'white', gana: 'corona', nivel: 1 } },
  revisa: ([r]) => (r === 'ganada' ? { bien: true, titulo: 'Ganaste la guerra de peones', texto: 'Coronaste primero.' } : { bien: true, titulo: 'Esta vez no coronaste primero', texto: 'No afecta tu avance. Lo importante es practicar avances, capturas y jaques en una partida corta.' }),
  correcta: ['ganada'],
  solucion: { texto: 'Avanza los peones que el rival no puede capturar.' },
});

const RIVALES = ['q', 'r', 'b', 'n'];
/** Posición al azar donde le toca al bando que recibe o no el jaque. */
export const posicion = (azar: () => number, own: string[], rivals: string[], fixed: Record<string, string> = {}): string | undefined => {
  const turn = elige(azar, ['w', 'b'] as const);
  const [mine, theirs] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  // Peones lejos de la última fila: coronar aquí solo distraería.
  const pieces = reparte(azar, [mine('k'), theirs('k'), ...own.map(mine), ...rivals.map(theirs)], fixed);
  if (Object.entries(pieces).some(([s, l]) => l.toLowerCase() === 'p' && /[1278]/.test(s))) return undefined;
  return arma(pieces, turn);
};
const varias = (azar: () => number, list: string[], min: number, max: number) => Array.from({ length: entre(azar, min, max) }, () => elige(azar, list));

const nuevaQuien = (check: boolean): Ranura => intenta((azar) => {
  const fen = posicion(azar, varias(azar, ['r', 'b', 'n', 'p'], 2, 4), varias(azar, RIVALES, 3, 4));
  return fen && quienDaJaque(load(fen)).length === (check ? 1 : 0) ? `quien|${fen}` : undefined;
}, 3000);
const nuevasSalidas = (needs: Forma[], max = 5): Ranura => intenta((azar) => {
  const fen = posicion(azar, varias(azar, ['r', 'b', 'n', 'q', 'p'], 2, 4), varias(azar, RIVALES, 1, 3));
  if (!fen) return undefined;
  const pos = load(fen);
  if (quienDaJaque(pos).length !== 1) return undefined;
  const all = legalMoves(pos);
  if (all.length === 0 || all.length > max || !needs.every((f) => all.some((u) => formaDe(pos, u) === f))) return undefined;
  return `salidas|${fen}`;
}, 8000);
const nuevaForma = (kind: Forma): Ranura => intenta((azar) => {
  const fen = posicion(azar, varias(azar, ['r', 'b', 'n', 'q'], 2, 3), varias(azar, RIVALES, 1, 3));
  if (!fen) return undefined;
  const pos = load(fen);
  const list = quienDaJaque(pos).length === 1 ? legalMoves(pos).filter((u) => formaDe(pos, u) === kind) : [];
  return list.length > 0 ? `forma|${fen}|${elige(azar, list)}` : undefined;
}, 4000);
const nuevaPuede = (ok: boolean): Ranura => intenta((azar) => {
  const fen = posicion(azar, varias(azar, ['r', 'n'], 0, 1), varias(azar, RIVALES, 2, 3));
  if (!fen) return undefined;
  const pos = load(fen);
  const king = parseSquare(reyDe(pos))!;
  const legal = pos.dests(king);
  const near = [king - 9, king - 8, king - 7, king - 1, king + 1, king + 7, king + 8, king + 9].filter((s) => s >= 0 && s < 64 && Math.abs((s % 8) - (king % 8)) <= 1 && !pos.board.occupied.has(s) && legal.has(s) === ok);
  return near.length > 0 ? `puede|${fen}|${makeSquare(elige(azar, near) as never)}` : undefined;
}, 3000);

const TRES = '4k3/8/8/8/1b6/8/8/K3R3 b - - 0 1';
export const jaque: Leccion = {
  id: 'jaque',
  tareas: { quien, salidas, forma, puede, guerra },
  pasos: [
    idea('Concepto', 'Jaque: el rey está atacado', ['Hay jaque cuando una pieza ataca al rey rival. No se captura al rey: el jaque avisa que hay que resolverlo de inmediato.', 'Aquí la torre blanca ataca al rey negro por la columna.'], { fen: '4k3/8/8/8/8/8/8/K3R3 b - - 0 1', flechas: [{ desde: 'e1', hasta: 'e8', papel: 'ataca' }] }),
    haz('quien|6k1/8/8/3b4/8/2n5/6P1/R6K w - - 0 1'),
    haz('quien|7k/5N2/8/8/2B5/8/8/K7 b - - 0 1'),
    idea('Concepto', 'Hay tres formas de salir', ['Mover el rey, capturar la pieza que ataca, o interponer una pieza: ponerla en medio para cortar el ataque.', 'Las flechas muestran una de cada una: el rey a d7, el alfil captura en e1 y el alfil se interpone en e7.'], { fen: TRES, flechas: [{ desde: 'e8', hasta: 'd7', papel: 'ataca', numero: 1 }, { desde: 'b4', hasta: 'e1', papel: 'ataca', numero: 2 }, { desde: 'b4', hasta: 'e7', papel: 'ataca', numero: 3 }] }),
    haz('forma|3rk3/8/8/8/8/2B5/8/3K4 w - - 0 1|c3d2'),
    idea('Contraste', 'Lo que no está permitido', ['Una jugada legal es la que permiten las reglas. Dejar a tu propio rey atacado es ilegal, aunque muevas otra pieza.', 'El rey tampoco puede ir a una casilla atacada. Aquí no puede bajar por la columna e: la torre seguiría atacándolo.'], { fen: '8/8/4k3/8/8/8/8/K3R3 b - - 0 1', foco: 'e5', flechas: [{ desde: 'e1', hasta: 'e6', papel: 'ataca' }] }),
    haz('puede|8/8/4k3/8/8/8/8/K3R3 b - - 0 1|e7'),
    haz(`salidas|4k3/8/8/8/1b6/8/8/K2RR3 b - - 0 1`),
    idea('Concepto', 'El caballo no se puede tapar', ['El jaque de caballo es especial: como salta, no sirve poner nada en medio.', 'Solo queda mover el rey o capturar el caballo.'], { fen: '6k1/8/5N2/8/8/8/8/K7 b - - 0 1', flechas: [{ desde: 'f6', hasta: 'g8', papel: 'ataca' }] }),
    haz('salidas|r5k1/6pp/5N2/8/8/8/8/1K3R2 b - - 0 1'),
    haz('guerra|b', 'Mini-partida'),
  ],
  bloques: {
    propia: [nuevaQuien(true), nuevaQuien(false), nuevaForma('interponer'), nuevasSalidas(['capturar'], 3), nuevaPuede(false), nuevasSalidas(['interponer'], 4), nuevaForma('capturar')],
    examen: [nuevaQuien(true), nuevasSalidas(['capturar'], 4), nuevaPuede(false), nuevasSalidas(['interponer'], 4), nuevaQuien(false), nuevasSalidas(['mover'], 4), nuevaPuede(true), nuevasSalidas(['mover', 'capturar'], 5)],
    repaso: [nuevaQuien(true), nuevasSalidas(['capturar'], 4), nuevasSalidas(['interponer'], 4)],
  },
  reglas: reglas([7, 5], [8, 7], [3, 2]),
};
