/** Etapas 7, 8 y 9: decisiones tranquilas tomadas de partidas de torneo. */
import type { Chess } from 'chessops/chess';
import type { Color } from 'chessops/types';
import { makeSquare, parseSquare } from 'chessops/util';
import { carga, posicionDe } from '../../content/reales.ts';
import { INICIAL, LINEAS, fenDe } from '../../content/lineas-repertorio.ts';
import type { Lote, Real } from '../../content/types.ts';
import { REPERTORIO } from '../../content/repertorio.ts';
import { roleName } from '../../rules/names.ts';
import { fenOf, legalMoves, material, passTurn, play } from '../../rules/position.ts';
import { aislados, asedio, atacan, columnaAbierta, doblados, esDebil, esPuesto, factores, filaDe, movilidad, peones, piezas, retrasados, semiabierta, type Estructura, type Factor } from '../../rules/posicional.ts';
import { destino, origen } from '../../rules/temas.ts';
import type { Constructor, Razon } from '../../tareas/types.ts';
import { haz, idea, reglas } from '../comun.ts';
import type { Leccion } from '../types.ts';
import { bandoDe, capitalize, completa, de, encuentra, flecha, laMejor, list, marca, mezcla, pregunta, quoted, rivalDe, roleAt, trae, turnoDe, vistaDe } from './comun.ts';
import { cobra } from './tactica.ts';

const COLORES = ['white', 'black'] as const;
const otro = (c: Color): Color => (c === 'white' ? 'black' : 'white');
/** De qué partida sale la posición. Lo pide la licencia y además invita a estudiarla. */
export const partidaDe = (r: Real) => (r.f ? ` De la partida ${r.f[0]} contra ${r.f[1]}, ${r.f[2]}.` : '');
export const opciones = (table: Record<string, string>) => Object.entries(table).map(([id, texto]) => ({ id, texto }));
const razonDe = (texto: string, table: Record<string, string>, right: string, explica?: string): Razon => ({ pregunta: texto, opciones: opciones(table), correcta: right, explica: explica ?? `${table[right]}.` });
const LADO = [{ id: 'white', texto: 'Las blancas' }, { id: 'black', texto: 'Las negras' }, { id: 'igual', texto: 'Están iguales' }];
const quien = (n: number) => (n > 0 ? 'white' : n < 0 ? 'black' : 'igual');
const CENTRO = ['d4', 'e4', 'd5', 'e5'];

// --- 7. Desarrollo

const EN_CASA: Record<Color, string[]> = { white: ['b1', 'g1', 'c1', 'f1'], black: ['b8', 'g8', 'c8', 'f8'] };
/** Caballos y alfiles que ya salieron, contando los que se intercambiaron como no desarrollados. */
const fuera = (pos: Chess, c: Color) => piezas(pos, c).filter((s) => ['knight', 'bishop'].includes(roleAt(pos, s)!) && !EN_CASA[c].includes(s)).length;
const cuentaDesarrollo: Constructor = ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const [w, b] = COLORES.map((c) => fuera(pos, c)) as [number, number];
  return pregunta(id, {
    titulo: '¿Quién va adelante en desarrollo?', texto: 'Cuenta los caballos y alfiles que ya salieron de su casilla inicial.', vista: { ...vistaDe(r), orientacion: 'white' }, opciones: LADO, correcta: quien(w - b),
    explica: `Blancas ${w}, negras ${b}.`, falla: 'Recorre la primera fila de cada bando: los que siguen ahí no cuentan.', pista: 'Mira primero qué caballos y alfiles siguen en su casilla inicial.', clase: 'mala-evaluacion',
  });
};
const QUE_LOGRA = { ataca: 'Desarrolla y ataca algo del rival', centro: 'Desarrolla y vigila el centro', enroque: 'Pone a salvo al rey y acerca la torre al centro', otro: 'Desarrolla sin atacar nada todavía' };
function logra(pos: Chess, u: string): keyof typeof QUE_LOGRA {
  if (roleAt(pos, origen(u)) === 'king') return 'enroque';
  const after = play(pos, u);
  const to = destino(u);
  const hits = [...after.board[rivalDe(pos)]].map(makeSquare).filter((s) => atacan(after, s, pos.turn).includes(to));
  if (hits.length > 0) return 'ataca';
  return CENTRO.some((s) => atacan(after, s, pos.turn).includes(to)) ? 'centro' : 'otro';
}
const desarrolla = encuentra({
  titulo: 'Completa tu desarrollo', texto: 'Busca la jugada que mejor saca una pieza o pone a salvo al rey.', pista: (pos) => { const n = EN_CASA[pos.turn].filter((s) => ['knight', 'bishop'].includes(roleAt(pos, s) ?? '')).length; return n > 0 ? `Todavía tienes ${n} ${n > 1 ? 'caballos o alfiles' : 'caballo o alfil'} en su casilla inicial.` : 'Tus caballos y alfiles ya salieron. Falta el rey.'; },
  explica: (pos, r) => `${QUE_LOGRA[logra(pos, r.l![0]!)]}.${partidaDe(r)}`, razon: (pos, _r, _n, u) => razonDe('¿Qué consigue además de moverse?', QUE_LOGRA, logra(pos, u)),
});
const dD = (kind: string, tipos: string[], parte: [number, number], f?: (r: Real) => boolean) => de(kind, 'desarrollo', tipos, parte, undefined, f);
const TODO_D = ['caballo', 'alfil', 'enroque'];
export const desarrollo: Leccion = {
  id: 'desarrollo', finito: true, datos: carga('desarrollo'), tareas: { cuenta: cuentaDesarrollo, saca: desarrolla },
  pasos: [
    idea('Concepto', 'Saca piezas, no solo peones', ['El desarrollo es sacar tus piezas de su casilla inicial. Encerradas no atacan ni defienden.', 'Orden que casi siempre funciona: caballos y alfiles, enroque, y al final las torres al centro.'], { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', destinos: ['b1', 'g1', 'c1', 'f1'] }),
    haz('cuenta|=r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 3'),
    idea('Método', 'Gana un tiempo', ['Un tiempo es una jugada. Si sacas una pieza atacando algo, el rival gasta la suya en defenderse: ganaste un tiempo.', 'Aquí el caballo sale y ataca el peón. Si sacas la dama temprano, pasa al revés: te la atacan y pierdes tiempos.'], { fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', flechas: [{ desde: 'g1', hasta: 'f3', papel: 'ataca' }] }),
    haz('saca|=rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 4=b1c3'),
  ],
  bloques: {
    propia: [dD('cuenta', TODO_D, [0, 3]), dD('saca', ['caballo'], [0, 3]), dD('saca', ['alfil'], [0, 3]), dD('cuenta', TODO_D, [0, 3]), dD('saca', ['enroque'], [0, 3])],
    examen: [dD('cuenta', TODO_D, [1, 3]), dD('cuenta', TODO_D, [2, 3]), dD('saca', ['caballo'], [1, 3]), dD('saca', ['caballo'], [2, 3]), dD('saca', ['alfil'], [1, 3]), dD('saca', ['alfil'], [2, 3]), dD('saca', ['enroque'], [1, 3]), dD('saca', TODO_D, [2, 3])],
    repaso: [dD('cuenta', TODO_D, [1, 3]), dD('saca', ['caballo'], [2, 3]), dD('saca', ['alfil'], [1, 3]), dD('saca', ['enroque'], [2, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 7. Centro

const controla: Constructor = ([key, square], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const [w, b] = COLORES.map((c) => atacan(pos, square!, c)) as [string[], string[]];
  const names = (l: string[]) => (l.length ? list(l.map((s) => roleName(roleAt(pos, s)!))) : 'nada');
  void notacion;
  return pregunta(id, {
    titulo: `¿Quién controla ${square}?`, texto: 'Cuenta cuántas piezas y peones de cada bando atacan esa casilla.', vista: { ...vistaDe(r), orientacion: 'white', foco: square }, opciones: LADO, correcta: quien(w.length - b.length),
    explica: `Blancas ${w.length} (${names(w)}), negras ${b.length} (${names(b)}).`, falla: 'Revisa peones, caballos, alfiles, torres, dama y rey, uno por uno.', clase: 'mala-evaluacion', repasar: 'contar', pista: 'Una pieza que ocupa la casilla no cuenta: solo las que la atacan.',
    solucion: { flechas: [...w.map((s) => ({ desde: s, hasta: square!, papel: 'ataca' as const })), ...b.map((s) => ({ desde: s, hasta: square!, papel: 'defiende' as const }))] },
  });
};
const CENTRO_COMO = { ocupa: 'Ocupa una casilla central', disputa: 'Ataca un peón central del rival', ambas: 'Las dos cosas a la vez' };
const comoCentro = (pos: Chess, r: Real, u: string): keyof typeof CENTRO_COMO => {
  const to = destino(u);
  const hit = peones(pos, rivalDe(pos)).some((s) => CENTRO.includes(s) && filaDe(s, pos.turn) === filaDe(to, pos.turn) + 1 && Math.abs(s.charCodeAt(0) - to.charCodeAt(0)) === 1);
  void r;
  return hit && CENTRO.includes(to) ? 'ambas' : hit ? 'disputa' : 'ocupa';
};
const avanza = encuentra({
  titulo: 'Pelea por el centro', texto: 'La mejor jugada es de peón.', pista: (_p, r) => (r.t === 'disputa' ? 'Busca un avance que ataque un peón central del rival.' : 'Busca un peón que pueda ocupar el centro con apoyo.'),
  explica: (pos, r) => `${CENTRO_COMO[comoCentro(pos, r, r.l![0]!)]}.${partidaDe(r)}`, razon: (pos, r, _n, u) => razonDe('¿Cómo pelea por el centro?', CENTRO_COMO, comoCentro(pos, r, u)),
});
const dC = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'centro', tipos, parte, kind === 'controla' ? (r) => `|${CENTRO[r.id.charCodeAt(0) % 4]}` : undefined);
export const centro: Leccion = {
  id: 'centro', finito: true, datos: carga('centro'), tareas: { controla, avanza },
  pasos: [
    idea('Concepto', 'Cuatro casillas valen más', ['Las cuatro casillas marcadas son el centro. Desde ahí una pieza llega rápido a cualquier parte.', 'El control del centro se gana de dos formas: ocupando con un peón, o atacando esas casillas desde lejos.'], { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', destinos: CENTRO }),
    haz('controla|=r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R b KQkq - 0 4|e5'),
    idea('Método', 'Si él lo ocupa, atácalo', ['Las negras tienen un peón en el centro. El avance marcado lo ataca y ocupa otra casilla central.', 'Un peón que ataca a otro obliga a decidir: capturar, avanzar o defender. Antes comprueba que no pierdes el tuyo.'], { fen: 'rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3', flechas: [{ desde: 'd2', hasta: 'd4', papel: 'ataca' }] }),
    haz('avanza|=rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3=d2d4'),
  ],
  bloques: {
    propia: [dC('controla', ['ocupa', 'disputa'], [0, 3]), dC('avanza', ['ocupa'], [0, 3]), dC('avanza', ['disputa'], [0, 3]), dC('controla', ['ocupa', 'disputa'], [0, 3]), dC('avanza', ['disputa'], [0, 3])],
    examen: [dC('controla', ['ocupa'], [1, 3]), dC('controla', ['disputa'], [1, 3]), dC('avanza', ['ocupa'], [1, 3]), dC('avanza', ['ocupa'], [2, 3]), dC('avanza', ['disputa'], [1, 3]), dC('avanza', ['disputa'], [2, 3]), dC('avanza', ['ocupa'], [1, 3]), dC('avanza', ['disputa'], [2, 3])],
    repaso: [dC('controla', ['ocupa', 'disputa'], [2, 3]), dC('avanza', ['ocupa'], [2, 3]), dC('avanza', ['disputa'], [1, 3]), dC('avanza', ['ocupa'], [1, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 7. Seguridad del rey

const escudoEn = (pos: Chess, c: Color, files: string) => peones(pos, c).filter((s) => files.includes(s[0]!) && filaDe(s, c) <= 3).length;
const LADOS = { corto: 'Enroque corto', largo: 'Enroque largo' };
/** Hechos que se pueden ver y que apoyan el lado elegido. */
const POR_LADO = { peones: 'En ese lado hay más peones propios cerca del rey', unico: 'El otro enroque no está disponible ahora', ataque: 'Los reyes quedan en lados distintos y tus peones pueden atacar' };
function porLado(pos: Chess, u: string): keyof typeof POR_LADO | undefined {
  const c = pos.turn;
  const long = 'c' === destino(u)[0];
  const both = legalMoves(pos).filter((m) => roleAt(pos, origen(m)) === 'king' && Math.abs(m.charCodeAt(0) - m.charCodeAt(2)) === 2).length === 2;
  const [near, far] = long ? [escudoEn(pos, c, 'abc'), escudoEn(pos, c, 'fgh')] : [escudoEn(pos, c, 'fgh'), escudoEn(pos, c, 'abc')];
  const enemy = makeSquare(pos.board.kingOf(otro(c))!)[0]!;
  const opposite = long ? 'fgh'.includes(enemy) : 'abc'.includes(enemy);
  const facts = [...(near > far ? ['peones' as const] : []), ...(!both ? ['unico' as const] : []), ...(opposite ? ['ataque' as const] : [])];
  return facts.length === 1 ? facts[0] : undefined;
}
const enrocaTarea = encuentra({
  titulo: 'Pon a salvo a tu rey', texto: '¿Hacia dónde?', pista: () => 'Mira en qué lado están completos tus peones y hacia dónde apuntan las piezas rivales.',
  explica: (_p, r) => `${LADOS[(r.t || 'corto') as 'corto' | 'largo']}.${partidaDe(r)}`, razon: (pos, _r, _n, u) => { const w = roleAt(pos, origen(u)) === 'king' ? porLado(pos, u) : undefined; return w && razonDe('¿Qué apoya ese lado?', POR_LADO, w); },
});
const comparaReyes: Constructor = ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const f = factores(pos).rey;
  const near = (c: Color) => peones(pos, c).filter((s) => Math.abs(s.charCodeAt(0) - makeSquare(pos.board.kingOf(c)!).charCodeAt(0)) <= 1 && filaDe(s, c) > filaDe(makeSquare(pos.board.kingOf(c)!), c) && filaDe(s, c) - filaDe(makeSquare(pos.board.kingOf(c)!), c) <= 2).length;
  const say = (c: Color) => `${capitalize(bandoDe(c))}: ${near(c)} peones delante y ${asedio(pos, c)} piezas rivales apuntando cerca`;
  return pregunta(id, {
    titulo: '¿Qué rey está más seguro?', texto: 'Compara los peones que tiene delante y las piezas rivales que apuntan a su zona.', vista: { ...vistaDe(r), orientacion: 'white' }, opciones: LADO.slice(0, 2), correcta: quien(f),
    explica: `${say('white')}. ${say('black')}.`, falla: 'Cuenta los peones delante de cada rey y las piezas rivales que llegan a las casillas junto a él.', pista: 'Peones delante suman. Piezas rivales apuntando restan.',
  });
};
const claros = (r: Real) => Math.abs(factores(posicionDe(r)).rey) >= 1;
const dS = (tipos: string[], parte: [number, number]) => de('enroca', 'reyseguro', tipos, parte);
const dSc = (parte: [number, number]) => de('compara', 'factores', ['rey', 'actividad', 'espacio', 'peones'], parte, undefined, claros);
export const seguridadRey: Leccion = {
  id: 'seguridad-rey', finito: true, datos: carga('reyseguro', 'factores'), tareas: { enroca: enrocaTarea, compara: comparaReyes },
  pasos: [
    idea('Concepto', 'El rey no se queda en medio', ['El centro se abre pronto y ahí un rey recibe jaques. La seguridad del rey depende de tres cosas: peones delante, piezas cerca y líneas cerradas.', 'Los tres peones marcados son los peones del enroque. Mientras no se muevan, protegen bien.'], { fen: 'r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQ - 0 6', destinos: ['f2', 'g2', 'h2'] }),
    haz('enroca|=r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQ - 0 6=e1g1'),
    idea('Método', '¿Corto o largo?', ['El corto es rápido y deja al rey más cubierto. El largo pone la torre en el centro, pero el rey queda con más huecos.', 'Si los reyes quedan en lados distintos, los dos bandos pueden lanzar peones contra el otro rey. Gana el más rápido.'], { fen: 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/4P3/2NPB3/PPPQ1PPP/R3KBNR w KQ - 0 7' }),
    haz('compara|=6k1/5ppp/8/8/8/8/q7/3Q2K1 w - - 0 1'),
  ],
  bloques: {
    propia: [dS(['corto'], [0, 3]), dSc([0, 3]), dS(['largo'], [0, 3]), dS(['corto'], [0, 3]), dSc([0, 3])],
    examen: [dS(['corto'], [1, 3]), dS(['corto'], [2, 3]), dS(['largo'], [1, 3]), dS(['largo'], [2, 3]), dSc([1, 3]), dSc([2, 3]), dS(['corto', 'largo'], [1, 3]), dSc([1, 3])],
    repaso: [dS(['corto'], [1, 3]), dS(['largo'], [2, 3]), dSc([1, 3]), dSc([2, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 7. Castigar

const SENAL = { rey: 'El rey seguía en el centro', suelta: 'Una pieza estaba sin defensa', casilla: 'Una casilla junto al rey solo la defendía él' };
/** Señal visible en la posición, si hay una sola que explique la jugada. */
function senal(pos: Chess, r: Real): keyof typeof SENAL | undefined {
  const them = rivalDe(pos);
  const k = makeSquare(pos.board.kingOf(them)!);
  const line = r.l!;
  const to = destino(line[0]!);
  const loose = line.filter((_, i) => i % 2 === 0).map(destino).some((s) => pos.board[them].has(parseSquare(s)!) && roleAt(pos, s) !== 'pawn' && atacan(pos, s, them).length === 0);
  if (loose) return 'suelta';
  const near = Math.max(Math.abs(to.charCodeAt(0) - k.charCodeAt(0)), Math.abs(Number(to[1]) - Number(k[1]))) === 1;
  if (near && atacan(pos, to, them).every((s) => s === k)) return 'casilla';
  return 'de'.includes(k[0]!) && play(pos, line[0]!).isCheck() ? 'rey' : undefined;
}
const castigo = encuentra({
  titulo: 'Aprovecha el error', texto: 'El rival acaba de descuidarse en la apertura.', explica: (pos, r) => `${senal(pos, r) ? `${SENAL[senal(pos, r)!]}. ` : ''}${cobra(pos, r)}`, pista: () => 'Busca tres señales: rey en el centro, piezas sin defensa y casillas que solo cuida el rey.',
  razon: (pos, r) => { const s = senal(pos, r); return s && razonDe('¿Qué señal lo delataba?', SENAL, s); },
});
const castigoLargo = completa({ titulo: 'Castiga hasta el final', explica: cobra });
const dX = (kind: string, tipos: string[], parte: [number, number], f?: (r: Real) => boolean) => de(kind, 'castiga', tipos, parte, undefined, f);
const larga = (r: Real) => r.l!.length >= 3;
export const castigar: Leccion = {
  id: 'castigar', finito: true, datos: carga('castiga'), tareas: { castigo, largo: castigoLargo },
  pasos: [
    idea('Concepto', 'Los errores dejan señales', ['En la apertura casi todo sigue en su casilla. Si el rival se descuida, el golpe suele llegar rápido.', 'La casilla marcada solo la defiende el rey. Es la señal más común en las primeras jugadas.'], { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4', foco: 'f7' }),
    haz('castigo|=r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4=f3f7'),
    idea('Método', 'Si no hay nada, sigue desarrollando', ['Busca jaques y capturas. Si no funcionan, no fuerces: contra una jugada lenta, tu mejor castigo es sacar otra pieza.', 'Aquí sí hay algo: el caballo negro capturó un peón y quedó sin defensa frente a la dama.'], { fen: 'rnbqkb1r/ppp2ppp/3p4/8/4n3/5N2/PPPPQPPP/RNB1KB1R w KQkq - 0 5' }),
    haz('castigo|=rnbqkb1r/ppp2ppp/3p4/8/4n3/5N2/PPPPQPPP/RNB1KB1R w KQkq - 0 5=e2e4'),
  ],
  bloques: {
    propia: [dX('castigo', ['material'], [0, 3]), dX('castigo', ['mate'], [0, 3]), dX('largo', ['material'], [0, 3], larga), dX('castigo', ['material'], [0, 3]), dX('castigo', ['material'], [0, 3])],
    examen: [dX('castigo', ['material'], [1, 3]), dX('castigo', ['material'], [2, 3]), dX('castigo', ['mate'], [1, 3]), dX('castigo', ['mate'], [2, 3]), dX('largo', ['material'], [1, 3], larga), dX('largo', ['material'], [2, 3], larga), dX('castigo', ['material'], [1, 3]), dX('castigo', ['material'], [2, 3])],
    repaso: [dX('castigo', ['material'], [1, 3]), dX('castigo', ['mate'], [2, 3]), dX('largo', ['material'], [1, 3], larga), dX('castigo', ['material'], [2, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 7. Repertorio

const aperturaDe = (r: Real) => REPERTORIO.find((a) => a.id === r.q?.[0]);
const FUNCION = { ocupa: 'Ocupa el centro con un peón', ataca: 'Ataca el centro o una pieza del rival', saca: 'Saca una pieza y se prepara para enrocar', rey: 'Pone a salvo al rey', recupera: 'Captura para recuperar lo entregado', apoya: 'Apoya o prepara el avance central' };
export function funcion(pos: Chess, u: string): keyof typeof FUNCION {
  const role = roleAt(pos, origen(u))!;
  const to = destino(u);
  if (role === 'king') return 'rey';
  if (pos.board.get(parseSquare(to)!)) return 'recupera';
  const after = play(pos, u);
  if ([...after.board[rivalDe(pos)]].map(makeSquare).some((s) => atacan(after, s, pos.turn).includes(to) && roleAt(after, s) !== 'king' && (CENTRO.includes(s) || roleAt(after, s) !== 'pawn'))) return 'ataca';
  if (role === 'pawn') return CENTRO.includes(to) ? 'ocupa' : 'apoya';
  return EN_CASA[pos.turn].includes(origen(u)) ? 'saca' : 'apoya';
}
const sigue = encuentra({
  titulo: 'Sigue tu repertorio', texto: '¿Qué jugada sigue la idea?', pista: (pos, r) => `Lo que buscas: ${FUNCION[funcion(pos, r.l![0]!)].toLowerCase()}.`,
  explica: (pos, r) => `${FUNCION[funcion(pos, r.l![0]!)]}. ${aperturaDe(r) ? `Apertura: ${aperturaDe(r)!.nombre}.` : ''}`, razon: (pos, _r, _n, u) => razonDe('¿Para qué sirve?', FUNCION, funcion(pos, u)),
});
const sorpresa = encuentra({
  titulo: 'El rival se salió del libro', texto: 'Esa jugada no era la esperada y tiene un problema. Aprovéchalo.', pista: () => 'Pregunta qué dejó sin defensa y qué ya no controla.',
  explica: (pos, r, n) => { const u = laMejor(r); return pos.board.get(parseSquare(destino(u))!) ? 'Captura lo que quedó mal defendido.' : funcion(pos, u) === 'ataca' ? 'Ataca y gana tiempo.' : `Responde con ${quoted(pos, u, n)} y queda mejor.`; },
});
const lineaRepertorio: Constructor = ([key], id, notacion) => {
  const a = REPERTORIO.find((x) => x.id === key)!;
  const line = LINEAS[a.id]!;
  const first = a.bando === 'white' ? 0 : 1;
  const start = line.slice(0, first).reduce(play, INICIAL());
  const own = line.slice(first);
  const total = own.length % 2 ? own : own.slice(0, -1);
  return completa({ titulo: a.nombre, texto: 'Juega la línea completa por ideas. El rival contestará lo más común.', explica: () => a.plan })([`=${fenDe(start)}=${total.join(' ')}`], id, notacion);
};
const lineaDe = (bando: Color) => (azar: () => number) => { const l = REPERTORIO.filter((a) => a.bando === bando); return `linea|${l[Math.floor(azar() * l.length)]!.id}`; };
const dP = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'repertorio', tipos, parte);
export const primerRepertorio: Leccion = {
  id: 'primer-repertorio', finito: true, datos: carga('repertorio'), tareas: { sigue, sorpresa, linea: lineaRepertorio },
  pasos: [
    idea('Concepto', 'Pocas aperturas, bien entendidas', ['Un repertorio es el grupo de aperturas que decides jugar siempre. Así vuelves a posiciones que ya entiendes.', 'Con blancas empezarás con el peón de rey y desarrollo rápido. Esta es la italiana: el peón marcado prepara otro avance al centro.'], { fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq - 0 4', foco: 'c3' }),
    haz('sigue|=r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3=f1c4'),
    idea('Método', 'Si no conoces la jugada', ['El rival no tiene que seguir tu libro. Cuando se salga, pregunta qué cambió: ¿dejó algo sin defensa?, ¿dejó de cuidar el centro?', 'Si no encuentras nada, vuelve a lo básico: centro, desarrollo y rey seguro.'], { fen: 'rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3' }),
    haz('linea|escandinava'),
  ],
  bloques: {
    propia: [dP('sigue', ['blancas'], [0, 3]), dP('sigue', ['negras'], [0, 3]), dP('sorpresa', ['sorpresa'], [0, 3]), lineaDe('white'), dP('sigue', ['blancas'], [0, 3]), lineaDe('black')],
    examen: [dP('sigue', ['blancas'], [1, 3]), dP('sigue', ['blancas'], [2, 3]), dP('sigue', ['negras'], [1, 3]), dP('sigue', ['negras'], [2, 3]), dP('sorpresa', ['sorpresa'], [1, 3]), dP('sorpresa', ['sorpresa'], [2, 3]), dP('sigue', ['negras'], [1, 3]), lineaDe('white'), lineaDe('black')],
    repaso: [dP('sigue', ['blancas'], [1, 3]), dP('sigue', ['negras'], [2, 3]), dP('sorpresa', ['sorpresa'], [1, 3]), lineaDe('white')],
  },
  reglas: reglas([6, 4], [9, 7], [4, 3]),
};

// --- 8. Evaluar con cinco factores

const FACTOR: Record<Factor, string> = { rey: 'La seguridad de los reyes', material: 'El material', actividad: 'La actividad de las piezas', peones: 'La calidad de los peones', espacio: 'El espacio' };
const total = (pos: Chess, c: Color) => piezas(pos, c).reduce((n, s) => n + movilidad(pos, s), 0);
const dato = (pos: Chess, f: Factor): string => ({
  rey: `Piezas que apuntan cerca de cada rey: ${asedio(pos, 'white')} contra el blanco y ${asedio(pos, 'black')} contra el negro.`,
  material: `Blancas ${material(pos, 'white')}, negras ${material(pos, 'black')}.`,
  actividad: `Casillas útiles que alcanzan las piezas: blancas ${total(pos, 'white')}, negras ${total(pos, 'black')}.`,
  peones: `Peones débiles: blancas ${flojos(pos, 'white').length}, negras ${flojos(pos, 'black').length}.`,
  espacio: `Los peones centrales de las ${bandoDe(factores(pos).espacio > 0 ? 'white' : 'black')} están más avanzados.`,
})[f];
const flojos = (pos: Chess, c: Color) => [...new Set([...aislados(pos, c), ...doblados(pos, c), ...retrasados(pos, c)])];
const evaluaTodo: Constructor = ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const f = r.t as Factor;
  const side = quien(factores(pos)[f]);
  return pregunta(id, {
    titulo: '¿Quién está mejor?', texto: `${turnoDe(pos)} Recorre los cinco factores antes de contestar.`, vista: { ...vistaDe(r), orientacion: 'white' }, opciones: LADO.slice(0, 2), correcta: side,
    explica: `Lo decide un factor: ${FACTOR[f].toLowerCase()}. ${dato(pos, f)}${partidaDe(r)}`, falla: 'Compara uno por uno: reyes, material, actividad, peones y espacio.', pista: 'Solo un factor marca la diferencia. Los otros están parecidos.',
    razon: razonDe('¿Qué factor pesa más aquí?', FACTOR, f, dato(pos, f)),
  });
};
const unFactor: Constructor = ([key, factor], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const f = factor as Factor;
  return pregunta(id, { titulo: `Compara: ${FACTOR[f].toLowerCase()}`, texto: 'Olvida lo demás por un momento. En este factor, ¿quién está mejor?', vista: { ...vistaDe(r), orientacion: 'white' }, opciones: LADO.slice(0, 2), correcta: quien(factores(pos)[f]), explica: dato(pos, f), falla: 'Cuenta por separado lo que tiene cada bando.', pista: { rey: 'Cuenta piezas que apuntan junto a cada rey.', material: 'Suma puntos.', actividad: 'Cuenta casillas libres de cada pieza.', peones: 'Busca peones solos, doblados o que se quedaron atrás.', espacio: 'Mira qué peones centrales avanzaron más.' }[f] });
};
const dE = (tipos: string[], parte: [number, number]) => de('evalua', 'factores', tipos, parte);
const dEf = (f: Factor, parte: [number, number]) => de('factor', 'factores', [f], parte, () => `|${f}`);
export const evaluarCompleto: Leccion = {
  id: 'evaluar-completo', finito: true, datos: carga('factores'), tareas: { evalua: evaluaTodo, factor: unFactor },
  pasos: [
    idea('Método', 'Cinco preguntas, siempre las mismas', ['Uno: ¿qué rey está más seguro? Dos: ¿quién tiene más material? Tres: ¿qué piezas trabajan más? Cuatro: ¿qué peones están más sanos? Cinco: ¿quién tiene más espacio?', 'El espacio es el terreno que controlan tus peones avanzados.'], { fen: 'r1bq1rk1/pp2bppp/2n1pn2/3p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 9' }),
    haz('factor|=6k1/5ppp/8/8/3N4/8/5PPP/6K1 w - - 0 1|material'),
    idea('Método', '¿Cuál pesa más?', ['Con damas y líneas abiertas, el rey manda. En un final, mandan peones y actividad.', 'También mira cuánto dura cada ventaja: un ataque se acaba pronto; un peón débil puede durar toda la partida.'], { fen: '6k1/5ppp/8/8/3N4/8/5PPP/6K1 w - - 0 1' }),
    haz('factor|=6k1/5ppp/8/8/3B4/8/5PPP/b5K1 w - - 0 1|actividad'),
  ],
  bloques: {
    propia: [dEf('actividad', [0, 3]), dE(['material'], [0, 3]), dE(['actividad'], [0, 3]), dE(['peones'], [0, 3]), dE(['espacio'], [0, 3]), dE(['rey'], [0, 3])],
    examen: [dE(['material'], [1, 3]), dE(['actividad'], [1, 3]), dE(['actividad'], [2, 3]), dE(['peones'], [1, 3]), dE(['espacio'], [1, 3]), dE(['espacio'], [2, 3]), dE(['rey'], [1, 3]), dE(['rey', 'peones'], [2, 3])],
    repaso: [dE(['actividad'], [1, 3]), dE(['peones'], [2, 3]), dE(['espacio'], [1, 3]), dE(['rey'], [2, 3])],
  },
  reglas: reglas([6, 4], [8, 6], [4, 3]),
};

// --- 8. Peor pieza

const peor = (r: Real) => r.s ?? origen(r.l![0]!);
const menosHace = marca({
  titulo: '¿Cuál es tu peor pieza?', texto: (pos) => `${turnoDe(pos)} Toca la pieza propia que menos hace.`, casillas: (_p, r) => [peor(r)], pista: 'Cuenta casillas útiles de cada pieza. No cuentes las que controla un peón rival.', clase: 'mala-evaluacion',
  explica: (pos, r) => `Era ${roleName(roleAt(pos, peor(r))!)} de ${peor(r)}: solo alcanza ${movilidad(pos, peor(r))} casilla${movilidad(pos, peor(r)) === 1 ? '' : 's'} útil${movilidad(pos, peor(r)) === 1 ? '' : 'es'}.`,
});
const MEJORA = { ataca: 'Desde ahí ataca algo del rival', abre: 'Alcanza muchas más casillas', paso: 'Es una escala hacia un lugar mejor' };
const mejoraDe = (pos: Chess, u: string): keyof typeof MEJORA => {
  const after = play(pos, u);
  const to = destino(u);
  if ([...after.board[rivalDe(pos)]].map(makeSquare).some((s) => atacan(after, s, pos.turn).includes(to))) return 'ataca';
  return movilidad(after, to) - movilidad(pos, origen(u)) >= 4 ? 'abre' : 'paso';
};
const mejoraPieza = encuentra({
  titulo: 'Mejora tu peor pieza', texto: 'No hay nada urgente. Encuentra a la que menos hace y dale trabajo.', pista: (pos, r) => `Tu peor pieza es ${roleName(roleAt(pos, peor(r))!)} de ${peor(r)}.`,
  explica: (pos, r) => { const u = r.l![0]!; return `Pasa de ${movilidad(pos, origen(u))} a ${movilidad(play(pos, u), destino(u))} casillas útiles.${partidaDe(r)}`; },
  razon: (pos, _r, _n, u) => razonDe('¿Qué gana en su nueva casilla?', MEJORA, mejoraDe(pos, u)),
});
const dW = (kind: string, parte: [number, number]) => de(kind, 'peorpieza', ['mejora'], parte);
export const peorPiezaL: Leccion = {
  id: 'peor-pieza', finito: true, datos: carga('peorpieza'), tareas: { cual: menosHace, mejora: mejoraPieza },
  pasos: [
    idea('Concepto', 'La pieza que no trabaja', ['Si no hay amenazas ni golpes, pregunta cuál es tu peor pieza. Suele ser la que menos casillas útiles alcanza.', 'El caballo del rincón llega solo a dos casillas. En el centro llegaría a ocho.'], { fen: '6k1/5ppp/8/8/8/8/5PPP/N5K1 w - - 0 1', foco: 'a1' }),
    haz('cual|=r5k1/5ppp/8/8/8/4B3/4RPPP/N5K1 w - - 0 1=a1b3'),
    idea('Método', 'Busca la ruta completa', ['Decide primero dónde quieres que esté la pieza. Luego cuenta cuántas jugadas tarda.', 'Un caballo suele necesitar dos o tres. Vale la pena si el rival no tiene nada urgente mientras tanto.'], { fen: '6k1/5ppp/8/8/8/8/5PPP/N5K1 w - - 0 1', flechas: [{ desde: 'a1', hasta: 'b3', papel: 'ataca', numero: 1 }, { desde: 'b3', hasta: 'd4', papel: 'ataca', numero: 2 }] }),
    haz('mejora|=6k1/5ppp/8/8/8/8/5PPP/N5K1 w - - 0 1=a1b3'),
  ],
  bloques: {
    propia: [dW('cual', [0, 3]), dW('mejora', [0, 3]), dW('cual', [0, 3]), dW('mejora', [0, 3]), dW('mejora', [0, 3])],
    examen: [dW('cual', [1, 3]), dW('cual', [2, 3]), dW('cual', [1, 3]), dW('mejora', [1, 3]), dW('mejora', [2, 3]), dW('mejora', [1, 3]), dW('mejora', [2, 3]), dW('mejora', [1, 3])],
    repaso: [dW('cual', [2, 3]), dW('mejora', [1, 3]), dW('mejora', [2, 3]), dW('cual', [1, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 8. Columnas

const FILAS = [...'abcdefgh'];
const queColumnas: Constructor = ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const right = FILAS.filter((f) => columnaAbierta(pos, `${f}1`)).map((f) => `${f}1`);
  const said = right.length ? `Abierta${right.length > 1 ? 's' : ''}: ${list(right.map((s) => s[0]!))}.` : 'No hay ninguna.';
  return {
    id, titulo: 'Marca las columnas abiertas', texto: 'Toca la casilla de abajo de cada columna sin peones de ningún bando.', vista: { ...vistaDe(r), orientacion: 'white' }, accion: { tipo: 'casillas', varias: true, ninguna: 'No hay columnas abiertas' },
    revisa: (x) => { const picked = [...new Set(x.filter((s) => /^[a-h][1-8]$/.test(s)).map((s) => `${s[0]}1`))]; const extra = picked.filter((s) => !right.includes(s)); const n = right.filter((s) => !picked.includes(s)).length; return extra.length + n === 0 ? { bien: true, texto: said } : { bien: false, clase: 'concepto-faltante', sobran: extra, texto: n > 0 ? `Te falta${n > 1 ? 'n' : ''} ${n}.` : 'Alguna todavía tiene un peón.' }; },
    correcta: right.length > 0 ? right : ['ninguna'], solucion: { texto: said, vista: { destinos: right.flatMap((s) => Array.from({ length: 8 }, (_, i) => `${s[0]}${i + 1}`)) } }, pista: 'Recorre las ocho columnas de izquierda a derecha.',
  };
};
const DONDE = { abierta: 'Ocupa una columna abierta', semi: 'Presiona un peón por una columna semiabierta', septima: 'Entra en la séptima fila' };
const torreActiva = encuentra({
  titulo: 'Activa tu torre', texto: 'La mejor jugada es de torre.', pista: () => 'Mira columnas abiertas, columnas donde solo quedan peones rivales y la segunda fila del rival.',
  explica: (_p, r) => `${DONDE[(r.t || 'septima') as keyof typeof DONDE]}.${partidaDe(r)}`, razon: (pos, _r, _n, u) => { const to = destino(u); const w = filaDe(to, pos.turn) === 7 ? 'septima' : columnaAbierta(pos, to) ? 'abierta' : semiabierta(pos, to, pos.turn) ? 'semi' : undefined; return w && roleAt(pos, origen(u)) === 'rook' ? razonDe('¿Qué consigue la torre?', DONDE, w) : undefined; },
});
const TODO_T = ['abierta', 'semi', 'septima'];
const dT = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'columnas', tipos, parte);
export const columnasAbiertas: Leccion = {
  id: 'columnas-abiertas', finito: true, datos: carga('columnas'), tareas: { columnas: queColumnas, torre: torreActiva },
  pasos: [
    idea('Concepto', 'Las torres necesitan caminos', ['Una columna abierta no tiene peones. Una columna semiabierta solo tiene peones del rival: tu torre los presiona.', 'Aquí la columna c está abierta y la torre blanca la controla.'], { fen: '6k1/pp3pp1/7p/8/8/8/PP3PPP/2R3K1 w - - 0 1', destinos: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'] }),
    haz('columnas|=r5k1/pp3ppp/4p3/8/8/4P3/PP3PPP/2R3K1 w - - 0 1'),
    idea('Objetivo', 'Entrar', ['Controlar una columna sirve para entrar. La meta favorita es la séptima fila: la segunda fila del rival.', 'Ahí suelen estar sus peones, y el rey queda encerrado en el borde.'], { fen: '6k1/pp3pp1/7p/8/8/8/PP3PPP/2R3K1 w - - 0 1', flechas: [{ desde: 'c1', hasta: 'c7', papel: 'ataca' }] }),
    haz('torre|=5bk1/pp3p1p/6p1/8/8/8/PP3PPP/2R3K1 w - - 0 1=c1c7'),
  ],
  bloques: {
    propia: [dT('columnas', TODO_T, [0, 3]), dT('torre', ['abierta'], [0, 3]), dT('torre', ['septima'], [0, 3]), dT('torre', ['semi'], [0, 3]), dT('columnas', TODO_T, [0, 3])],
    examen: [dT('columnas', TODO_T, [1, 3]), dT('columnas', TODO_T, [2, 3]), dT('torre', ['abierta'], [1, 3]), dT('torre', ['abierta'], [2, 3]), dT('torre', ['septima'], [1, 3]), dT('torre', ['septima'], [2, 3]), dT('torre', ['semi'], [1, 3]), dT('torre', ['semi'], [2, 3])],
    repaso: [dT('columnas', TODO_T, [1, 3]), dT('torre', ['abierta'], [2, 3]), dT('torre', ['septima'], [1, 3]), dT('torre', ['semi'], [2, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 8. Casillas débiles

/** Casillas del rival, en la mitad que importa, para preguntar por una. */
const candidataDebil = (pos: Chess, c: Color, weak: boolean) => FILAS.slice(1, 7).flatMap((f) => [5, 6].map((n) => `${f}${c === 'white' ? n : 9 - n}`)).filter((s) => !pos.board.occupied.has(parseSquare(s)!) && esDebil(pos, s, otro(c)) === weak);
const esDebilTarea: Constructor = ([key, square], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const them = otro(pos.turn);
  const weak = esDebil(pos, square!, them);
  const guards = peones(pos, them).filter((s) => Math.abs(s.charCodeAt(0) - square!.charCodeAt(0)) === 1 && filaDe(s, them) < filaDe(square!, them));
  const POR = { nadie: 'Ya no quedan peones rivales atrás en las columnas vecinas', alguno: 'Un peón rival de una columna vecina todavía puede defenderla' };
  return pregunta(id, {
    titulo: `¿Es débil ${square} para las ${bandoDe(them)}?`, texto: 'Mira solo los peones: ¿alguno puede llegar a defenderla?', vista: { ...vistaDe(r), foco: square }, opciones: [{ id: 'si', texto: 'Sí, es débil' }, { id: 'no', texto: 'No, la pueden defender' }], correcta: weak ? 'si' : 'no',
    explica: weak ? 'Ningún peón de las columnas vecinas puede llegar.' : `Puede defenderla el peón de ${list(guards)}.`, falla: 'Revisa las dos columnas vecinas y recuerda que los peones no retroceden.', clase: 'concepto-faltante', pista: 'Los peones defienden en diagonal y hacia adelante.', solucion: weak ? { foco: square } : { foco: square, destinos: guards },
    razon: razonDe('¿Por qué?', POR, weak ? 'nadie' : 'alguno'),
  });
};
const puesto = (r: Real) => r.s ?? destino(r.l![0]!);
const ocupaPuesto = encuentra({
  titulo: 'Ocupa el puesto', texto: 'Hay una casilla que ningún peón rival puede defender.', pista: () => 'Busca una casilla avanzada apoyada por un peón tuyo.', explica: (_p, r) => `La pieza llega a ${puesto(r)}, apoyada por un peón, y ningún peón rival la puede echar.${partidaDe(r)}`,
});
const marcaPuesto = marca({ titulo: 'Señala el puesto avanzado', texto: (pos) => `${turnoDe(pos)} Toca la casilla donde una pieza tuya quedaría apoyada por un peón y a salvo de peones rivales.`, casillas: (pos, r) => [puesto(r), ...legalMoves(pos).map(destino).filter((s) => s !== puesto(r) && esPuesto(pos, s, pos.turn))], explica: (_p, r) => `Una buena es ${puesto(r)}.`, pista: 'Parte de tus peones avanzados: mira las casillas que defienden.' });
const conDebil = (weak: boolean) => (r: Real) => { const pos = posicionDe(r); return candidataDebil(pos, pos.turn, weak).length > 0; };
const dQ = (weak: boolean, parte: [number, number]) => de('debil', 'debiles', ['ocupa'], parte, (r) => { const pos = posicionDe(r); const l = candidataDebil(pos, pos.turn, weak); return `|${l[r.id.charCodeAt(1) % l.length]}`; }, conDebil(weak));
const dQo = (kind: string, parte: [number, number]) => de(kind, 'debiles', ['ocupa'], parte);
export const casillasDebiles: Leccion = {
  id: 'casillas-debiles', finito: true, datos: carga('debiles'), tareas: { debil: esDebilTarea, ocupa: ocupaPuesto, puesto: marcaPuesto },
  pasos: [
    idea('Concepto', 'Los peones no regresan', ['Una casilla débil es la que ningún peón de ese bando puede ya defender. En la marcada, las negras no tienen peón en la columna c y el de la columna e ya pasó.', 'Una pieza blanca ahí, apoyada por un peón, no se va fácilmente. Eso es un puesto avanzado.'], { fen: '6k1/5ppp/p2p4/4p3/4P3/2N5/PP3PPP/6K1 w - - 0 1', foco: 'd5' }),
    haz('debil|=6k1/5ppp/p2p4/4p3/4P3/2N5/PP3PPP/6K1 w - - 0 1|d5'),
    idea('Método', 'Compara las dos columnas vecinas', ['Para comprobarlo, mira a los lados. ¿Queda algún peón rival más atrás que esa casilla? Si queda, todavía puede defenderla.', 'Aquí el peón marcado puede avanzar a c6 y defender d5: esa casilla todavía no es débil.'], { fen: '6k1/2p2ppp/p2p4/4p3/4P3/2N5/PP3PPP/6K1 w - - 0 1', foco: 'c7' }),
    haz('ocupa|=6k1/5ppp/p2p4/4p3/4P3/2N5/PP3PPP/6K1 w - - 0 1=c3d5'),
  ],
  bloques: {
    propia: [dQ(true, [0, 3]), dQ(false, [0, 3]), dQo('puesto', [0, 3]), dQo('ocupa', [0, 3]), dQo('ocupa', [0, 3])],
    examen: [dQ(true, [1, 3]), dQ(false, [2, 3]), dQ(true, [2, 3]), dQo('puesto', [1, 3]), dQo('puesto', [2, 3]), dQo('ocupa', [1, 3]), dQo('ocupa', [2, 3]), dQo('ocupa', [1, 3])],
    repaso: [dQ(true, [1, 3]), dQ(false, [2, 3]), dQo('puesto', [2, 3]), dQo('ocupa', [1, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 8. Intercambios

/** Hecho comprobable que explica el juicio de Stockfish sobre un intercambio. */
const POR_CAMBIO = { peones: 'Le deja al rival peones débiles', activa: 'Elimina una pieza rival más activa que la mía', mia: 'Entrego una pieza más activa que la del rival', recaptura: 'Al recapturar, el rival mejora una pieza o abre una línea' };
function porCambio(pos: Chess, r: Real): keyof typeof POR_CAMBIO | undefined {
  const u = r.s!;
  const after = play(pos, u);
  const reply = r.j![u]![1];
  if (!reply || destino(reply) !== destino(u)) return undefined;
  const end = play(after, reply);
  const them = rivalDe(pos);
  const mine = movilidad(pos, origen(u));
  const theirs = movilidad(pos, destino(u));
  if (r.t === 'cambia') {
    if (flojos(end, them).length > flojos(pos, them).length) return 'peones';
    return theirs - mine >= 2 ? 'activa' : undefined;
  }
  if (mine - theirs >= 2) return 'mia';
  return total(end, them) - (total(pos, them) - theirs) >= 3 ? 'recaptura' : undefined;
}
const decideCambio: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const yes = r.t === 'cambia';
  const u = r.s!;
  const why = porCambio(pos, r);
  const alt = r.q![0]!;
  return pregunta(id, {
    titulo: '¿Lo intercambias?', texto: `${turnoDe(pos)} Puedes intercambiar con ${quoted(pos, u, notacion)}. ¿Te conviene?`, vista: { ...vistaDe(r), flechas: [flecha(u)] }, opciones: [{ id: 'si', texto: 'Sí, lo intercambio' }, { id: 'no', texto: 'No, hay algo mejor' }], correcta: yes ? 'si' : 'no',
    explica: `${why ? `${POR_CAMBIO[why]}. ` : ''}${yes ? 'El intercambio era lo mejor.' : `Era mejor ${quoted(pos, alt, notacion)}.`}${partidaDe(r)}`, falla: 'Imagina el tablero sin las dos piezas. ¿Quién quedó mejor?', pista: 'Compara cuántas casillas útiles alcanza cada una de las dos piezas y quién recaptura.',
    ...(why ? { razon: razonDe('¿Qué es lo que más pesa?', POR_CAMBIO, why) } : {}), solucion: { flechas: [flecha(yes ? u : alt)] },
  });
};
const juegaCambio = encuentra({
  titulo: 'Decide y juega', texto: 'Hay un intercambio posible. ¿Lo haces o juegas otra cosa?', pista: () => 'Evalúa la posición después del intercambio como si fuera un ejercicio nuevo.',
  explica: (pos, r) => { const w = porCambio(pos, r); return `${r.t === 'cambia' ? 'Intercambiar era lo mejor' : 'Convenía conservar la pieza'}.${w ? ` ${POR_CAMBIO[w]}.` : ''}${partidaDe(r)}`; },
});
const conMotivo = (r: Real) => porCambio(posicionDe(r), r) !== undefined;
const dI = (lote: Lote, kind: string, tipos: string[], parte: [number, number], f?: (r: Real) => boolean) => de(kind, lote, tipos, parte, undefined, f);
const intercambios = (id: string, lote: Lote, no: string, pasos: Leccion['pasos']): Leccion => ({
  id, finito: true, datos: carga(lote), tareas: { decide: decideCambio, juega: juegaCambio }, pasos,
  bloques: {
    propia: [dI(lote, 'decide', ['cambia'], [0, 3], conMotivo), dI(lote, 'decide', [no], [0, 3], conMotivo), dI(lote, 'juega', ['cambia'], [0, 3]), dI(lote, 'juega', [no], [0, 3]), dI(lote, 'decide', ['cambia', no], [0, 3])],
    examen: [dI(lote, 'decide', ['cambia'], [1, 3]), dI(lote, 'decide', [no], [1, 3]), dI(lote, 'decide', ['cambia'], [2, 3]), dI(lote, 'decide', [no], [2, 3]), dI(lote, 'juega', ['cambia'], [1, 3]), dI(lote, 'juega', [no], [2, 3]), dI(lote, 'juega', ['cambia'], [2, 3]), dI(lote, 'juega', [no], [1, 3])],
    repaso: [dI(lote, 'decide', ['cambia'], [2, 3]), dI(lote, 'decide', [no], [1, 3]), dI(lote, 'juega', ['cambia'], [1, 3]), dI(lote, 'juega', [no], [2, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
});
export const alfilOCaballo = intercambios('alfil-o-caballo', 'menor', 'conserva', [
  idea('Concepto', 'Valen igual, trabajan distinto', ['Alfil y caballo son las piezas menores. El alfil quiere líneas abiertas y peones en los dos lados. El caballo quiere una casilla fija en el centro.', 'Este alfil va por casillas oscuras y casi todos sus peones están en ese color: le cierran el paso. A eso se le llama alfil malo.'], { fen: '6k1/6pp/4p3/3pP3/2pP4/2P5/5BPP/6K1 w - - 0 1', foco: 'f2' }),
  haz('decide|menor:@cambia'),
  idea('Método', 'Imagina el tablero sin las dos', ['Antes de intercambiar, borra mentalmente las dos piezas y mira cómo recaptura el rival.', '¿Le quedan peones débiles? ¿Se le abre una columna? ¿Perdiste a tu mejor pieza? La respuesta decide.'], { fen: '6k1/pp3ppp/2n5/8/B7/8/PP3PPP/6K1 w - - 0 1', flechas: [{ desde: 'a4', hasta: 'c6', papel: 'ataca' }] }),
  haz('decide|menor:@conserva'),
]);
export const cambiosEstrategicos = intercambios('cambios-estrategicos', 'cambios', 'evita', [
  idea('Concepto', 'Iguales en puntos, no en trabajo', ['Un intercambio favorable es parejo en puntos y te deja mejor. Lo que cuenta es cuál de las dos piezas trabajaba más.', 'Conserva la que ataca. Elimina la que defiende. Con menos espacio, intercambiar te libera.'], { fen: '3r2k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1' }),
  haz('decide|cambios:@cambia'),
  idea('Método', 'Tres preguntas', ['Uno: ¿cuál de las dos piezas trabaja más? Dos: ¿quién recaptura y qué mejora con eso? Tres: ¿me conviene un tablero con menos piezas?', 'Si te están atacando, casi siempre conviene. Si tú atacas, casi nunca.'], { fen: '3r2k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1' }),
  haz('decide|cambios:@evita'),
]);

// --- 8. Prevenir

const queQuiere: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const pass = passTurn(pos);
  const [threat] = r.a![0];
  const said = `Quería jugar ${quoted(pass, threat!, notacion)}.`;
  return {
    id, titulo: '¿Qué quiere el rival?', texto: `Les toca a las ${bandoDe(pos.turn)}, pero imagina que pasan. Haz la jugada que más querrían las ${bandoDe(pass.turn)}.`, vista: { ...vistaDe(r), fen: fenOf(pass), orientacion: pos.turn }, accion: { tipo: 'jugada' },
    revisa: ([x]) => (r.a![0].includes(x!) ? { bien: true, texto: said } : { bien: false, clase: 'amenaza-no-vista', texto: 'Esa no es la que más daño hace. Busca jaques, capturas y entradas en tu campo.' }),
    correcta: [threat!], solucion: { texto: said, vista: { flechas: [flecha(threat!)] } }, pista: 'Primero jaques y capturas. Después, casillas de entrada y avances de peón.',
  };
};
const FRENA = { impide: 'La jugada del rival deja de ser posible', control: 'El rival todavía puede jugarla, pero ya no le funciona' };
const frena = encuentra({
  titulo: 'Frénalo a tiempo', texto: 'El rival tiene una idea fuerte. Encuentra la jugada que se la quita.', pista: (pos, r, n) => `Su idea es ${quoted(passTurn(pos), r.a![0][0]!, n)}.`,
  explica: (pos, r, n) => `Quería ${quoted(passTurn(pos), r.a![0][0]!, n)}. ${FRENA[legalMoves(play(pos, r.l![0]!)).includes(r.a![0][0]!) ? 'control' : 'impide']}.${partidaDe(r)}`,
  razon: (pos, r, n, u) => ({ pregunta: `¿Qué pasa ahora con ${quoted(passTurn(pos), r.a![0][0]!, n)}?`, opciones: opciones(FRENA), correcta: legalMoves(play(pos, u)).includes(r.a![0][0]!) ? 'control' : 'impide', explica: 'Eso es profilaxis: quitar la idea antes de que ocurra.' }),
});
const dF = (kind: string, parte: [number, number]) => de(kind, 'prevenir', ['frena'], parte);
export const prevenir: Leccion = {
  id: 'prevenir', finito: true, datos: carga('prevenir'), tareas: { quiere: queQuiere, frena },
  pasos: [
    idea('Concepto', 'Regálale un turno', ['Imagina que pasas y al rival le toca otra vez. ¿Qué jugaría? Eso es lo que quiere.', 'Aquí las blancas querrían entrar con la torre y dar mate en la última fila.'], { fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1', flechas: [{ desde: 'b1', hasta: 'b8', papel: 'ataca' }] }),
    haz('quiere|prevenir:@frena'),
    idea('Método', 'Frena y mejora', ['Quitarle al rival su idea antes de que la juegue se llama profilaxis. La mejor versión también mejora una pieza tuya.', 'Si lo que quiere no te hace daño, no gastes tu jugada: sigue con lo tuyo.'], { fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1', flechas: [{ desde: 'h7', hasta: 'h6', papel: 'defiende' }] }),
    haz('frena|prevenir:@frena+6'),
  ],
  bloques: {
    propia: [dF('quiere', [0, 3]), dF('frena', [0, 3]), dF('quiere', [0, 3]), dF('frena', [0, 3]), dF('frena', [0, 3])],
    examen: [dF('quiere', [1, 3]), dF('quiere', [2, 3]), dF('quiere', [1, 3]), dF('frena', [1, 3]), dF('frena', [2, 3]), dF('frena', [1, 3]), dF('frena', [2, 3]), dF('frena', [1, 3])],
    repaso: [dF('quiere', [2, 3]), dF('frena', [1, 3]), dF('frena', [2, 3]), dF('quiere', [1, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 9. Estructura

const DEBIL = { aislado: 'Peón aislado: ningún peón lo puede defender', doblados: 'Peones doblados: se estorban en la misma columna', retrasado: 'Peón retrasado: no puede avanzar y es un blanco fijo' };
const marcaDebiles = marca({
  titulo: 'Marca los peones débiles', texto: (_p, r) => `Toca ${{ aislado: 'los peones aislados', doblados: 'los peones doblados', retrasado: 'el peón retrasado' }[r.t as keyof typeof DEBIL]} de las ${bandoDe(r.s as Color)}.`, casillas: (_p, r) => r.q!, varias: true, vista: () => ({ orientacion: 'white' }),
  explica: (_p, r) => `${DEBIL[r.t as keyof typeof DEBIL]}. ${r.q!.length > 1 ? 'Son' : 'Es'} ${list(r.q!)}.`, pista: 'Recorre sus peones de izquierda a derecha y compara cada uno con las columnas vecinas.',
});
const IMPLICA = { aislado: 'Hay que defenderlo con piezas, y la casilla de enfrente es ideal para bloquearlo', doblados: 'Entre los dos hacen el trabajo de uno, y el de adelante es difícil de defender', retrasado: 'Presionarlo por la columna y ocupar la casilla que tiene delante' };
const queDebilidad: Constructor = ([key], id) => {
  const r = trae(key!);
  return pregunta(id, {
    titulo: '¿Qué debilidad hay?', texto: `Mira los peones de las ${bandoDe(r.s as Color)}. Hay un solo tipo de debilidad.`, vista: { ...vistaDe(r), orientacion: 'white' }, opciones: opciones(DEBIL).map((o) => ({ ...o, texto: o.texto.split(':')[0]! })), correcta: r.t,
    explica: `${DEBIL[r.t as keyof typeof DEBIL]} (${list(r.q!)}).`, falla: 'Revisa cada peón: ¿tiene compañeros a los lados?, ¿hay otro en su columna?, ¿puede avanzar?', clase: 'concepto-faltante', pista: `Mira la columna ${r.q![0]![0]}.`, solucion: { destinos: r.q! },
    razon: { pregunta: '¿Qué implica?', opciones: opciones(IMPLICA), correcta: r.t, explica: `${IMPLICA[r.t as keyof typeof IMPLICA]}.` },
  });
};
const D3 = ['aislado', 'doblados', 'retrasado'];
const dG = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'estructura', tipos, parte);
export const estructura: Leccion = {
  id: 'estructura', finito: true, datos: carga('estructura'), tareas: { marca: marcaDebiles, cual: queDebilidad },
  pasos: [
    idea('Concepto', 'El dibujo de los peones', ['Las piezas se mueven mucho. Los peones, poco. Por eso la estructura de peones dice qué planes tienen sentido.', 'El peón marcado está aislado: no tiene compañeros en las columnas vecinas. Solo lo pueden defender piezas.'], { fen: '6k1/pp3ppp/8/3p4/8/8/PP2PPPP/6K1 w - - 0 1', foco: 'd5' }),
    haz('marca|estructura:@aislado'),
    idea('Concepto', 'Doblados y retrasados', ['Los peones doblados comparten columna y se estorban. El retrasado se quedó atrás: si avanza, un peón rival lo captura.', 'La casilla delante de un peón retrasado es débil: ahí cabe muy bien una pieza rival.'], { fen: '6k1/p4ppp/3p4/2p1p3/2P1P3/2P5/P4PPP/6K1 w - - 0 1', destinos: ['c3', 'c4'] }),
    haz('cual|estructura:@retrasado'),
  ],
  bloques: {
    propia: [dG('marca', ['aislado'], [0, 2]), dG('cual', D3, [0, 2]), dG('marca', ['doblados'], [0, 2]), dG('marca', ['retrasado'], [0, 2]), dG('cual', D3, [0, 2])],
    examen: [dG('marca', ['aislado'], [1, 2]), dG('marca', ['doblados'], [1, 2]), dG('marca', ['retrasado'], [1, 2]), dG('cual', ['aislado'], [1, 2]), dG('cual', ['doblados'], [1, 2]), dG('cual', ['retrasado'], [1, 2]), dG('cual', D3, [1, 2]), dG('marca', D3, [1, 2])],
    repaso: [dG('marca', ['aislado', 'doblados'], [1, 2]), dG('marca', ['retrasado'], [1, 2]), dG('cual', D3, [1, 2]), dG('cual', D3, [1, 2])],
  },
  reglas: reglas([5, 4], [8, 7], [4, 3]),
};

// --- 9. Plan

const META = { torre: 'Llevar una torre a una columna abierta o a la séptima fila', puesto: 'Instalar una pieza en una casilla débil del rival', peor: 'Dar trabajo a la peor pieza', frenar: 'Frenar la idea del rival antes de seguir' };
const LOTE_META: Partial<Record<Lote, keyof typeof META>> = { columnas: 'torre', debiles: 'puesto', peorpieza: 'peor', prevenir: 'frenar' };
const planTarea: Constructor = (parts, id, notacion) => {
  const goal = LOTE_META[parts[0]!.split(':')[0] as Lote]!;
  return encuentra({
    titulo: '¿Cuál es tu plan?', texto: 'Evalúa, elige una meta y juega el primer paso.', pista: () => `Una meta razonable aquí: ${META[goal].toLowerCase()}.`,
    explica: (_p, r) => `Meta: ${META[goal].toLowerCase()}.${partidaDe(r)}`, razon: () => razonDe('¿Qué meta sigue esa jugada?', META, goal),
  })(parts, id, notacion);
};
const lotesPlan = Object.keys(LOTE_META) as Lote[];
const TIPOS_PLAN: Partial<Record<Lote, string[]>> = { columnas: TODO_T, debiles: ['ocupa'], peorpieza: ['mejora'], prevenir: ['frena'] };
const dL = (lote: Lote, parte: [number, number]) => de('plan', lote, TIPOS_PLAN[lote]!, parte);
const cualquiera = (parte: [number, number]) => (azar: () => number) => dL(lotesPlan[Math.floor(azar() * lotesPlan.length)]!, parte)(azar);
export const crearPlan: Leccion = {
  id: 'crear-plan', finito: true, datos: carga(...lotesPlan), tareas: { plan: planTarea },
  pasos: [
    idea('Método', 'Qué quiero, con qué y qué hará él', ['Un plan de pocas jugadas es una meta concreta y los primeros pasos. Sale de la evaluación, no de la inspiración.', '¿Tienes una columna? Ocúpala. ¿Una casilla débil? Lleva una pieza. ¿Nada claro? Mejora tu peor pieza.'], { fen: '6k1/pp3pp1/7p/8/8/8/PP3PPP/3R2K1 w - - 0 1', flechas: [{ desde: 'd1', hasta: 'd7', papel: 'ataca' }] }),
    haz('plan|columnas:@abierta'),
    idea('Método', 'Revisa el plan en cada turno', ['Después de cada jugada del rival, pregunta si algo cambió. Un plan viejo en una posición nueva es un error frecuente.', 'Si el rival tiene una idea más rápida que la tuya, frénala primero.'], { fen: '6k1/5ppp/p2p4/4p3/4P3/2N5/PP3PPP/6K1 w - - 0 1', flechas: [{ desde: 'c3', hasta: 'd5', papel: 'ataca' }] }),
    haz('plan|debiles:@ocupa'),
  ],
  bloques: {
    propia: [dL('columnas', [0, 3]), dL('debiles', [0, 3]), dL('peorpieza', [0, 3]), dL('prevenir', [0, 3]), cualquiera([0, 3])],
    examen: [dL('columnas', [2, 3]), dL('debiles', [2, 3]), dL('peorpieza', [2, 3]), dL('prevenir', [2, 3]), dL('columnas', [1, 3]), dL('debiles', [1, 3]), dL('peorpieza', [1, 3]), dL('prevenir', [1, 3])],
    repaso: [cualquiera([1, 3]), cualquiera([2, 3]), cualquiera([1, 3]), cualquiera([2, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 9. Rupturas

const avances = (pos: Chess) => legalMoves(pos).filter((u) => roleAt(pos, origen(u)) === 'pawn' && u[0] === u[2]);
const tocados = (pos: Chess, u: string) => peones(pos, rivalDe(pos)).filter((s) => filaDe(s, pos.turn) === filaDe(destino(u), pos.turn) + 1 && Math.abs(s.charCodeAt(0) - destino(u).charCodeAt(0)) === 1);
const queRupturas: Constructor = ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const right = [...new Set(avances(pos).filter((u) => tocados(pos, u).length > 0).map(destino))];
  const said = `Son rupturas los avances a ${list(right)}. Que existan no significa que convengan ahora.`;
  return {
    id, titulo: 'Marca las rupturas posibles', texto: `${turnoDe(pos)} Toca cada casilla a la que puede avanzar un peón tuyo para atacar a un peón rival.`, vista: vistaDe(r), accion: { tipo: 'casillas', varias: true },
    revisa: (x) => { const extra = x.filter((s) => !right.includes(s)); const n = right.filter((s) => !x.includes(s)).length; return extra.length + n === 0 ? { bien: true, texto: said } : { bien: false, clase: 'candidata-omitida', sobran: extra, texto: n > 0 ? `Te falta${n > 1 ? 'n' : ''} ${n}.` : 'Alguno de esos avances no ataca a ningún peón.' }; },
    correcta: right, solucion: { texto: said, vista: { destinos: right } }, pista: `Son ${right.length}. Un peón ataca en diagonal: imagina cada avance y mira a los lados.`,
  };
};
const RUPTURA = { centro: 'El centro', dama: 'El lado de dama', rey: 'El lado de rey' };
const zonaDe = (u: string) => ('de'.includes(u[2]!) ? 'centro' : 'abc'.includes(u[2]!) ? 'dama' : 'rey');
const rompe = encuentra({
  titulo: 'Rompe en el momento justo', texto: 'Un avance de peón es lo mejor.', pista: () => 'Haz la lista de avances que atacan a un peón rival y calcula qué pasa si captura.',
  explica: (pos, r) => `Ataca el peón de ${list(tocados(pos, r.l![0]!))}: tiene que capturar, avanzar o quedarse bajo ataque.${partidaDe(r)}`, razon: (_p, _r, _n, u) => razonDe('¿Dónde abre el juego?', RUPTURA, zonaDe(u)),
});
const varias = (r: Real) => { const pos = posicionDe(r); return new Set(avances(pos).filter((u) => tocados(pos, u).length > 0).map(destino)).size >= 2; };
const dU = (kind: string, tipos: string[], parte: [number, number], f?: (r: Real) => boolean) => de(kind, 'rupturas', tipos, parte, undefined, f);
export const rupturas: Leccion = {
  id: 'rupturas', finito: true, datos: carga('rupturas'), tareas: { lista: queRupturas, rompe },
  pasos: [
    idea('Concepto', 'Un peón abre el camino', ['Cuando los peones se traban, las piezas no pasan. Una ruptura es un avance de peón que ataca a otro y obliga a decidir.', 'Aquí el avance marcado ataca un peón negro. Si captura, se abre una columna.'], { fen: '6k1/pp3ppp/2p5/3p4/1P1P4/4P3/P4PPP/6K1 w - - 0 1', flechas: [{ desde: 'b4', hasta: 'b5', papel: 'ataca' }] }),
    haz('lista|=6k1/pp3ppp/2p5/3p4/1P1P4/4P3/P4PPP/6K1 w - - 0 1'),
    idea('Método', 'Tres respuestas', ['Antes de romper, calcula tres cosas: si captura, si avanza y si no hace nada.', 'Rompe cuando tus piezas estén listas para usar las líneas que se abren. Si las suyas están mejor, espera.'], { fen: '6k1/pp3ppp/2p5/3p4/1P1P4/4P3/P4PPP/6K1 w - - 0 1' }),
    haz('rompe|rupturas:@lado'),
  ],
  bloques: {
    propia: [dU('lista', ['centro', 'lado'], [0, 3], varias), dU('rompe', ['lado'], [0, 3]), dU('rompe', ['centro'], [0, 3]), dU('lista', ['centro', 'lado'], [0, 3], varias), dU('rompe', ['lado'], [0, 3])],
    examen: [dU('lista', ['centro', 'lado'], [1, 3], varias), dU('lista', ['centro', 'lado'], [2, 3], varias), dU('rompe', ['lado'], [1, 3]), dU('rompe', ['lado'], [2, 3]), dU('rompe', ['centro'], [1, 3]), dU('rompe', ['centro'], [2, 3]), dU('rompe', ['lado'], [1, 3]), dU('rompe', ['centro'], [2, 3])],
    repaso: [dU('lista', ['centro', 'lado'], [1, 3], varias), dU('rompe', ['lado'], [2, 3]), dU('rompe', ['centro'], [1, 3]), dU('rompe', ['lado'], [1, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 9. Estructuras típicas

const TIPO: Record<Estructura, string> = { aislado: 'Peón de dama aislado', carlsbad: 'Estructura de Carlsbad', colgantes: 'Peones colgantes', cerrada: 'Centro cerrado', erizo: 'Erizo', simetrica: 'Peones simétricos con columna abierta' };
/** Plan de quien tiene la característica y plan del rival. */
export const PLANES: Record<Estructura, [string, string]> = {
  aislado: ['Buscar actividad y ataque mientras haya piezas', 'Bloquear el peón e intercambiar piezas'],
  carlsbad: ['Avanzar peones en el lado de dama para debilitar un peón', 'Usar el centro y atacar en el lado de rey'],
  colgantes: ['Mantenerlos juntos y avanzar uno en el momento justo', 'Atacarlos con torres para que uno tenga que avanzar'],
  cerrada: ['Jugar en el lado de dama, hacia donde apunta la cadena', 'Atacar en el lado de rey con el avance del peón de alfil'],
  erizo: ['Usar el espacio e impedir los avances que liberan', 'Esperar y preparar el avance del peón de caballo o del central'],
  simetrica: ['Ocupar primero la columna abierta', 'Ocupar primero la columna abierta'],
};
const reconoce: Constructor = ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const k = r.t as Estructura;
  const side = pos.turn === r.s ? 0 : 1;
  const others = mezcla((Object.keys(TIPO) as Estructura[]).filter((x) => x !== k), r.id);
  const plan = PLANES[k][side];
  const wrong = [...new Set([PLANES[k][1 - side]!, ...others.map((x) => PLANES[x][side]!)])].filter((x) => x !== plan).slice(0, 2);
  return pregunta(id, {
    titulo: '¿Qué estructura es?', texto: `${turnoDe(pos)} Mira solo los peones.`, vista: vistaDe(r), opciones: mezcla([k, ...others.slice(0, 3)], `${r.id}o`).map((x) => ({ id: x, texto: TIPO[x] })), correcta: k,
    explica: `${TIPO[k]}. Aquí quienes la tienen son las ${bandoDe(r.s as Color)}.${partidaDe(r)}`.replace('Peones simétricos con columna abierta. Aquí quienes la tienen son las blancas.', 'Los peones de los dos bandos ocupan las mismas columnas.'), falla: 'Quita las piezas con la mente. ¿Qué peones quedan en las cuatro columnas de en medio?', clase: 'concepto-faltante', pista: 'Empieza por las columnas c, d y e.',
    razon: { pregunta: `¿Qué plan les conviene a las ${bandoDe(pos.turn)}?`, opciones: mezcla([plan, ...wrong], `${r.id}p`).map((texto) => ({ id: texto, texto })), correcta: plan, explica: `${plan}.` },
  });
};
const juegaEstructura = encuentra({ titulo: 'Juega según la estructura', texto: 'Reconoce los peones, recuerda el plan y elige.', pista: (pos, r) => `${TIPO[r.t as Estructura]}. ${PLANES[r.t as Estructura][pos.turn === r.s ? 0 : 1]}.`, explica: (pos, r) => `${TIPO[r.t as Estructura]}. Plan de las ${bandoDe(pos.turn)}: ${PLANES[r.t as Estructura][pos.turn === r.s ? 0 : 1].toLowerCase()}.${partidaDe(r)}` });
const T6 = ['aislado', 'carlsbad', 'colgantes', 'cerrada', 'erizo', 'simetrica'];
const dY = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'tipicas', tipos, parte);
export const estructurasTipicas: Leccion = {
  id: 'estructuras-tipicas', finito: true, datos: carga('tipicas'), tareas: { reconoce, juega: juegaEstructura },
  pasos: [
    idea('Concepto', 'Si conoces el dibujo, conoces el plan', ['Aperturas distintas llegan a las mismas estructuras. Esta es la de Carlsbad: las blancas avanzan el peón de b para atacar el de c6.', 'Las negras miran al otro lado: el centro y el rey.'], { fen: '6k1/pp3ppp/2p5/3p4/3P4/4P3/PP3PPP/6K1 w - - 0 1', flechas: [{ desde: 'b2', hasta: 'b4', papel: 'ataca', numero: 1 }, { desde: 'b4', hasta: 'b5', papel: 'ataca', numero: 2 }] }),
    haz('reconoce|tipicas:@carlsbad'),
    idea('Concepto', 'Peones que valen por su actividad', ['Peón de dama aislado: quien lo tiene ataca; el rival bloquea e intercambia. Peones colgantes: dos vecinos sin compañeros; fuertes si avanzan bien, débiles si los frenan.', 'Erizo: un bando tiene espacio y el otro espera replegado el momento de avanzar. Centro cerrado: cada quien juega en un lado.'], { fen: '6k1/pp3ppp/4p3/8/3P4/8/PP3PPP/6K1 w - - 0 1', foco: 'd4' }),
    haz('reconoce|tipicas:@aislado'),
  ],
  bloques: {
    propia: [dY('reconoce', ['aislado'], [0, 2]), dY('juega', ['aislado', 'carlsbad'], [0, 2]), dY('reconoce', ['colgantes', 'erizo'], [0, 2]), dY('reconoce', ['cerrada', 'simetrica'], [0, 2]), dY('juega', T6, [0, 2])],
    examen: [dY('reconoce', ['aislado'], [1, 2]), dY('reconoce', ['carlsbad'], [1, 2]), dY('reconoce', ['colgantes', 'erizo'], [1, 2]), dY('reconoce', ['cerrada'], [1, 2]), dY('reconoce', ['simetrica'], [1, 2]), dY('juega', ['aislado', 'cerrada'], [1, 2]), dY('juega', ['carlsbad', 'erizo'], [1, 2]), dY('juega', T6, [1, 2])],
    repaso: [dY('reconoce', T6, [1, 2]), dY('reconoce', T6, [1, 2]), dY('juega', T6, [1, 2]), dY('juega', T6, [1, 2])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 9. Ataque al rey

const cuentaAtaque: Constructor = ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const n = asedio(pos, rivalDe(pos));
  const nums = [...new Set([n, n + 1, n - 1, n + 2].filter((x) => x >= 0))].slice(0, 3).sort();
  return pregunta(id, { titulo: 'Cuenta tus atacantes', texto: `${turnoDe(pos)} ¿Cuántas piezas tuyas, sin contar peones ni rey, atacan al rey rival o alguna casilla junto a él?`, vista: { ...vistaDe(r), foco: makeSquare(pos.board.kingOf(rivalDe(pos))!) }, opciones: nums.map((x) => ({ id: String(x), texto: String(x) })), correcta: String(n), explica: `Son ${n}. Con menos de tres, normalmente conviene traer más antes de sacrificar.`, falla: 'Mira las casillas que rodean al rey y busca qué piezas tuyas las alcanzan.', clase: 'mala-evaluacion', pista: 'Recorre dama, torres, alfiles y caballos, en ese orden.' });
};
const inicia = encuentra({
  titulo: 'Lanza el ataque', texto: 'Está justificado. Encuentra cómo empieza.', pista: () => 'Jaques, capturas junto al rey y jugadas que suman otra pieza.', explica: cobra,
  razon: (pos, r) => razonDe('¿Cómo empieza?', { jaque: 'Con un jaque', captura: 'Eliminando un defensor o un peón junto al rey', suma: 'Con una jugada tranquila que suma otra pieza' }, play(pos, r.l![0]!).isCheck() ? 'jaque' : pos.board.get(parseSquare(destino(r.l![0]!))!) ? 'captura' : 'suma'),
});
const hastaElFinal = completa({ titulo: 'Lleva el ataque hasta el final', explica: cobra });
const dA = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'ataque', tipos, parte);
export const ataqueRey: Leccion = {
  id: 'ataque-rey', finito: true, datos: carga('ataque'), tareas: { cuenta: cuentaAtaque, inicia, final: hastaElFinal },
  pasos: [
    idea('Método', 'Cuenta antes de atacar', ['Un ataque no depende del valor, sino de la cantidad de piezas. Cuenta las tuyas que llegan a la zona del rey y las que él tiene para defender.', 'Aquí dama, alfil y caballo atacan y nadie defiende: hay mayoría de atacantes.'], { fen: '6k1/5ppp/8/6NQ/8/3B4/5PPP/6K1 w - - 0 1', foco: 'g8' }),
    haz('cuenta|=6k1/5ppp/8/6N1/8/3B4/5PPP/3Q2K1 w - - 0 1'),
    idea('Método', 'Que cada jugada obligue', ['Los sacrificios funcionan si el rival no tiene tiempo de traer defensores. Por eso cada paso debe ser un jaque, una captura o una amenaza directa.', 'Si falta una pieza, tráela primero. Una jugada tranquila que suma otra pieza suele ser la más fuerte.'], { fen: '6k1/5ppp/8/6N1/8/3B4/5PPP/3Q2K1 w - - 0 1', flechas: [{ desde: 'd3', hasta: 'h7', papel: 'ataca' }] }),
    haz('inicia|=5rk1/5ppp/8/6N1/8/3Q4/5PPP/6K1 w - - 0 1=d3h7'),
  ],
  bloques: {
    propia: [dA('cuenta', ['mate', 'gana'], [0, 3]), dA('inicia', ['mate'], [0, 3]), dA('inicia', ['gana'], [0, 3]), dA('final', ['mate'], [0, 3]), dA('final', ['gana'], [0, 3])],
    examen: [dA('cuenta', ['mate', 'gana'], [1, 3]), dA('cuenta', ['mate', 'gana'], [2, 3]), dA('inicia', ['mate'], [1, 3]), dA('inicia', ['gana'], [2, 3]), dA('inicia', ['gana'], [1, 3]), dA('final', ['mate'], [1, 3]), dA('final', ['mate'], [2, 3]), dA('final', ['gana'], [2, 3])],
    repaso: [dA('cuenta', ['mate', 'gana'], [1, 3]), dA('inicia', ['gana'], [2, 3]), dA('final', ['mate'], [1, 3]), dA('inicia', ['mate'], [2, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};
export const etapaPosicional = [desarrollo, centro, seguridadRey, castigar, primerRepertorio, evaluarCompleto, peorPiezaL, columnasAbiertas, casillasDebiles, alfilOCaballo, cambiosEstrategicos, prevenir, estructura, crearPlan, rupturas, estructurasTipicas, ataqueRey];
