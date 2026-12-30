/** Etapa 4: temas tácticos con posiciones de partidas reales. */
import type { Chess } from 'chessops/chess';
import type { Role } from 'chessops/types';
import { winLoss } from '../../analysis/score.ts';
import { carga, posicionDe } from '../../content/reales.ts';
import type { Lote, Real } from '../../content/types.ts';
import { piecesAt, type Notation } from '../../rules/names.ts';
import { material, play } from '../../rules/position.ts';
import { clavadas, defensores, destino, entrega, esAbsoluta, origen, temasDe, type Tema } from '../../rules/temas.ts';
import type { Constructor, Razon } from '../../tareas/types.ts';
import { haz, idea, reglas } from '../comun.ts';
import { mejor } from '../metodo.ts';
import { puntos } from '../seguridad.ts';
import type { Leccion } from '../types.ts';
import { AL, capitalize, completa, de, encuentra, flecha, list, marca, mezcla, pieceAt, pregunta, quoted, rivalDe, roleAt, trae, turnoDe, UNA, vistaDe } from './comun.ts';

const fin = (pos: Chess, r: Real) => r.l!.reduce(play, pos);
/** Lo que deja la línea, contado al final. */
export const cobra = (pos: Chess, r: Real): string => {
  const end = fin(pos, r);
  if (end.isCheckmate()) return 'Termina en jaque mate.';
  const lead = (p: Chess) => material(p, pos.turn) - material(p, rivalDe(pos));
  const net = lead(end) - lead(pos);
  return net > 0 ? `Al final ganas ${puntos(net)}.` : '';
};
const PAR = (roles: Role[]) => capitalize(list([...roles].sort((a, b) => 'king queen rook bishop knight pawn'.indexOf(a) - 'king queen rook bishop knight pawn'.indexOf(b)).map((x) => AL[x])));

// --- Horquilla

const dosBlancos = (pos: Chess, r: Real, _n: Notation): Razon | undefined => {
  const right = r.q!.map((s) => roleAt(pos, s)!);
  const roles = [...new Set([...pos.board[rivalDe(pos)]].map((s) => pos.board.getRole(s)!))];
  const pairs: Role[][] = roles.flatMap((a, i) => roles.slice(i).map((b) => [a, b])).filter(([a, b]) => a !== b || (a !== 'king' && a !== 'queen' && pos.board.pieces(rivalDe(pos), a!).size() > 1));
  const same = (x: Role[]) => PAR(x) === PAR(right);
  const others = mezcla(pairs.filter((x) => !same(x)), r.id).slice(0, 3);
  return { pregunta: '¿Qué dos cosas ataca tu pieza?', opciones: mezcla([right, ...others], `${r.id}x`).map((x) => ({ id: PAR(x), texto: PAR(x) })), correcta: PAR(right), explica: `Ataca a la vez ${piecesAt(pos, r.q!, 'casillas')}.` };
};
const explicaHorquilla = (pos: Chess, r: Real, n: Notation) => `Desde ${destino(r.l![0]!)} ataca ${piecesAt(pos, r.q!, n)}. ${cobra(pos, r)}`;
const horq = encuentra({ titulo: 'Encuentra la horquilla', texto: 'Una sola jugada ataca dos cosas. ¿Cuál?', explica: explicaHorquilla, razon: dosBlancos, pista: (pos, r, n) => `Los dos blancos son ${piecesAt(pos, r.q!, n)}. ¿Desde dónde se atacan juntos?` });
const horqLinea = completa({ titulo: 'Horquilla y captura', texto: 'Ataca dos cosas y después llévate la que quede.', explica: explicaHorquilla, pista: (pos, r, n) => `Los dos blancos son ${piecesAt(pos, r.q!, n)}.` });
export const horquilla: Leccion = {
  id: 'horquilla', finito: true, datos: carga('horquilla'), tareas: { encuentra: horq, linea: horqLinea },
  pasos: [
    idea('Concepto', 'Dos ataques, una sola respuesta', ['El caballo fue a c7. Da jaque al rey y ataca la torre de a8 al mismo tiempo.', 'El rival está obligado a mover el rey. En tu siguiente turno te llevas la torre. Eso es una horquilla.'], { fen: 'r3k3/8/8/3N4/8/8/5PPP/6K1 w - - 0 1', previa: ['d5c7'], flechas: [{ desde: 'c7', hasta: 'e8', papel: 'ataca' }, { desde: 'c7', hasta: 'a8', papel: 'ataca' }] }),
    haz('linea|=2q1k3/8/8/5N2/8/8/5PPP/6K1 w - - 0 1=f5d6 e8d7 d6c8=e8 c8'),
    idea('Concepto', 'También los peones', ['El peón llegó a d4 y ataca al caballo y a la torre. Vale tan poco que cambiarlo por cualquiera de los dos es negocio.', 'Para encontrar horquillas, busca primero piezas sin defensa y reyes a los que se pueda dar jaque.'], { fen: '6k1/5ppp/8/2n1r3/8/3P3P/5PP1/5RK1 w - - 0 1', previa: ['d3d4'], flechas: [{ desde: 'd4', hasta: 'c5', papel: 'ataca' }, { desde: 'd4', hasta: 'e5', papel: 'ataca' }] }),
    haz('encuentra|=2r3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1=d5e7 g8f8 e7c8=g8 c8'),
  ],
  bloques: {
    propia: [de('encuentra', 'horquilla', ['caballo'], [0, 3]), de('linea', 'horquilla', ['dama'], [0, 3]), de('encuentra', 'horquilla', ['peon'], [0, 2]), de('linea', 'horquilla', ['caballo'], [0, 3]), de('encuentra', 'horquilla', ['otra'], [0, 2]), de('encuentra', 'horquilla', ['dama'], [0, 3])],
    examen: [de('encuentra', 'horquilla', ['caballo'], [1, 3]), de('linea', 'horquilla', ['caballo'], [1, 3]), de('encuentra', 'horquilla', ['caballo'], [2, 3]), de('encuentra', 'horquilla', ['dama'], [1, 3]), de('linea', 'horquilla', ['dama'], [2, 3]), de('encuentra', 'horquilla', ['peon'], [1, 2]), de('encuentra', 'horquilla', ['otra'], [1, 2]), de('linea', 'horquilla', ['peon', 'otra'], [1, 2])],
    repaso: [de('encuentra', 'horquilla', ['caballo'], [1, 3]), de('linea', 'horquilla', ['dama'], [2, 3]), de('encuentra', 'horquilla', ['peon'], [1, 2]), de('encuentra', 'horquilla', ['caballo'], [2, 3])],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Clavada

const describeClavada = (pos: Chess, [by, front, back]: string[], n: Notation) => `${capitalize(pieceAt(pos, by!, n))} clava ${pieceAt(pos, front!, n)} contra ${pieceAt(pos, back!, n)}.`;
const veClavada = marca({
  titulo: 'Toca la pieza clavada',
  texto: (pos) => `Una pieza de las ${rivalDe(pos) === 'white' ? 'blancas' : 'negras'} no puede moverse porque dejaría a su rey en jaque. ¿Cuál?`,
  casillas: (_, r) => [r.q![1]!],
  explica: (pos, r, n) => describeClavada(pos, r.q!, n),
  pista: 'Sigue las líneas de tus alfiles, torres y dama hasta el rey rival: ¿hay una sola pieza en medio?',
});
const usaClavada = encuentra({
  titulo: 'Aprovecha la clavada', texto: 'Hay una pieza clavada, así que algo no está tan defendido como parece.',
  explica: (pos, r, n) => `${describeClavada(pos, r.q!, n)} Por eso no puede recapturar. ${cobra(pos, r)}`,
  pista: (pos, r, n) => `${capitalize(pieceAt(pos, r.q![1]!, n))} está en la misma línea que su rey.`,
  razon: (pos, r) => ({
    pregunta: '¿Por qué funciona?',
    opciones: [{ id: 'clavada', texto: 'Quien debería recapturar está clavado contra su rey' }, { id: 'vale', texto: 'Porque mi pieza vale menos que la capturada, aunque la recapturen' }, { id: 'nada', texto: 'Porque el rival no tenía ninguna pieza cerca' }],
    correcta: 'clavada', explica: describeClavada(pos, r.q!, 'casillas'),
  }),
});
const creaClavada = encuentra({
  titulo: 'Clava una pieza', texto: 'Pon una pieza tuya en la línea correcta: la del rival no podrá irse.',
  explica: (pos, r, n) => { const after = play(pos, r.l![0]!); return `${describeClavada(after, r.q!, n)} ${cobra(pos, r)}`; },
  pista: (pos, r, n) => `Fíjate en ${pieceAt(pos, r.q![1]!, n)} y en lo que tiene detrás.`,
});
/** `mueve|clave`: ¿puede moverse la pieza clavada? */
const mueveClavada: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const pins = clavadas(pos, pos.turn);
  const pin = pins[0]!;
  const legal = [...pos.dests(squareOf(pin.delante))].length > 0;
  const absolute = esAbsoluta(pos, pin);
  return pregunta(id, {
    titulo: '¿Puede moverse la pieza marcada?', texto: `${turnoDe(pos)} Mira qué hay detrás de ella.`,
    vista: { ...vistaDe(r), foco: pin.delante },
    opciones: [{ id: 'no', texto: 'No, sería ilegal' }, { id: 'caro', texto: 'Sí, pero pierde lo que está detrás' }, { id: 'libre', texto: 'Sí, sin problema' }],
    correcta: absolute ? 'no' : 'caro', explica: `${describeClavada(pos, [pin.atacante, pin.delante, pin.detras], notacion)}${legal || !absolute ? '' : ' Apartarse dejaría a su rey en jaque.'}`,
    pista: 'Sigue la línea de la pieza rival que la ataca.', repasar: 'jaque', clase: 'regla',
  });
};
const squareOf = (s: string) => 'abcdefgh'.indexOf(s[0]!) + 8 * (Number(s[1]) - 1);
export const clavada: Leccion = {
  id: 'clavada', finito: true, datos: carga('clavada'), tareas: { ve: veClavada, usa: usaClavada, crea: creaClavada, mueve: mueveClavada },
  pasos: [
    idea('Concepto', 'No puede moverse', ['La torre de e1 apunta al rey negro, con el caballo en medio. Si el caballo se aparta, el rey queda en jaque: eso es ilegal.', 'El caballo está clavado.'], { fen: '4k3/8/3p4/4n3/8/3P4/8/4R1K1 w - - 0 1', foco: 'e5', flechas: [{ desde: 'e1', hasta: 'e8', papel: 'ataca' }] }),
    haz('mueve|=4k3/4q3/8/8/8/8/4R3/4K3 b - - 0 1'),
    idea('Concepto', 'Atácala otra vez', ['La pieza clavada no puede huir. El peón avanza a d4 y la ataca: el rival va a perder por lo menos 3 puntos a cambio de 1.', 'Capturarla enseguida con la torre no convenía: el peón de d6 la defiende.'], { fen: '4k3/8/3p4/4n3/8/3P4/8/4R1K1 w - - 0 1', previa: ['d3d4'], flechas: [{ desde: 'd4', hasta: 'e5', papel: 'ataca' }, { desde: 'e1', hasta: 'e5', papel: 'ataca' }] }),
    haz('crea|=2k5/8/3p4/8/2n5/8/3P1PPP/R5K1 w - - 0 1=a1c1 c8b7 c1c4=c1 c4 c8'),
    idea('Contraste', 'Clavada contra la dama', ['Aquí detrás del caballo está la dama, no el rey. Moverse es legal, pero el alfil se lleva la dama.', 'Por eso una pieza clavada contra otra pieza todavía puede sorprenderte: a veces se mueve con jaque o con mate.'], { fen: 'q5k1/5ppp/2n5/8/8/5B2/5PPP/6K1 b - - 0 1', foco: 'c6', flechas: [{ desde: 'f3', hasta: 'a8', papel: 'ataca' }] }),
    haz('mueve|=q5k1/5ppp/2n5/8/8/5B2/5PPP/6K1 b - - 0 1'),
  ],
  bloques: {
    propia: [de('ve', 'clavada', ['aprovecha'], [0, 4]), de('crea', 'clavada', ['crea'], [0, 2]), de('usa', 'clavada', ['aprovecha'], [1, 4]), de('ve', 'clavada', ['aprovecha'], [0, 4]), de('crea', 'clavada', ['crea', 'relativa'], [0, 2]), de('usa', 'clavada', ['aprovecha'], [1, 4])],
    examen: [de('ve', 'clavada', ['aprovecha'], [2, 4]), de('ve', 'clavada', ['aprovecha'], [2, 4]), de('usa', 'clavada', ['aprovecha'], [3, 4]), de('usa', 'clavada', ['aprovecha'], [3, 4]), de('crea', 'clavada', ['crea'], [1, 2]), de('crea', 'clavada', ['crea'], [1, 2]), de('usa', 'clavada', ['aprovecha'], [3, 4]), de('crea', 'clavada', ['crea', 'relativa'], [1, 2])],
    repaso: [de('ve', 'clavada', ['aprovecha'], [2, 4]), de('usa', 'clavada', ['aprovecha'], [3, 4]), de('crea', 'clavada', ['crea'], [1, 2]), de('usa', 'clavada', ['aprovecha'], [3, 4])],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Enfilada

const explicaEnfilada = (pos: Chess, r: Real, n: Notation) => { const [, front, back] = r.q!; const p = pieceAt(pos, front!, n); return `${capitalize(p)} tiene que apartarse y detrás queda ${pieceAt(pos, back!, n)}. ${cobra(pos, r)}`; };
const quedaDetras = (pos: Chess, r: Real): Razon => {
  const right = roleAt(pos, r.q![2]!)!;
  const others = (['queen', 'rook', 'bishop', 'knight'] as const).filter((x) => x !== right && !pos.board.pieces(rivalDe(pos), x).isEmpty()).slice(0, 2);
  return { pregunta: '¿Qué cae cuando se aparte la de delante?', opciones: [...[right, ...others].sort((a, b) => a.localeCompare(b)).map((x) => ({ id: x, texto: capitalize(UNA[x]) })), { id: 'nada', texto: 'Nada, solo gano un turno' }], correcta: right, explica: `Detrás está ${pieceAt(pos, r.q![2]!, 'casillas')}.` };
};
const enfila = encuentra({ titulo: 'Encuentra la enfilada', texto: 'Dos piezas rivales comparten línea. Ataca a la de delante.', explica: explicaEnfilada, razon: quedaDetras, pista: (pos, r, n) => `Comparten línea ${pieceAt(pos, r.q![1]!, n)} y ${pieceAt(pos, r.q![2]!, n)}.` });
const enfilaLinea = completa({ titulo: 'Enfilada y captura', texto: 'Obliga a moverse a la de delante y llévate la de atrás.', explica: explicaEnfilada, pista: (pos, r, n) => `Comparten línea ${pieceAt(pos, r.q![1]!, n)} y ${pieceAt(pos, r.q![2]!, n)}.` });
export const enfilada: Leccion = {
  id: 'enfilada', finito: true, datos: carga('enfilada', 'clavada'), tareas: { encuentra: enfila, linea: enfilaLinea, crea: creaClavada, usa: usaClavada },
  pasos: [
    idea('Concepto', 'La valiosa va delante', ['La torre dio jaque en e1. El rey tiene que apartarse y la torre de e8, que estaba detrás, queda sola.', 'Es lo contrario de la clavada: aquí la de delante es la más valiosa y está obligada a moverse.'], { fen: '4r3/8/8/4k3/8/8/8/R5K1 w - - 0 1', previa: ['a1e1'], flechas: [{ desde: 'e1', hasta: 'e8', papel: 'ataca' }] }),
    haz('linea|=q7/8/8/3k4/8/8/4B3/6K1 w - - 0 1=e2f3 d5d6 f3a8=f3 d5 a8'),
    idea('Cómo buscarla', 'Mira qué piezas comparten línea', ['Aquí el rey y la dama negros están en la misma diagonal. Basta con que tu alfil llegue a ella desde una casilla segura.', 'Hazte la pregunta en filas, columnas y diagonales cada vez que el rey rival salga de su refugio.'], { fen: '7q/8/8/4k3/8/8/8/2B3K1 w - - 0 1', flechas: [{ desde: 'c1', hasta: 'b2', papel: 'ataca', numero: 1 }, { desde: 'b2', hasta: 'h8', papel: 'ataca', numero: 2 }] }),
    haz('linea|=7q/8/8/4k3/8/8/8/2B3K1 w - - 0 1=c1b2 e5e4 b2h8=b2 e5 h8'),
  ],
  bloques: {
    propia: [de('encuentra', 'enfilada', ['rey'], [0, 2]), de('linea', 'enfilada', ['rey'], [0, 2]), de('encuentra', 'enfilada', ['pieza'], [0, 2]), de('encuentra', 'enfilada', ['rey'], [0, 2]), de('linea', 'enfilada', ['rey', 'pieza'], [0, 2]), de('crea', 'clavada', ['crea'], [0, 2])],
    examen: [de('encuentra', 'enfilada', ['rey'], [1, 2]), de('encuentra', 'enfilada', ['rey'], [1, 2]), de('linea', 'enfilada', ['rey'], [1, 2]), de('linea', 'enfilada', ['rey'], [1, 2]), de('encuentra', 'enfilada', ['pieza'], [1, 2]), de('encuentra', 'enfilada', ['pieza'], [1, 2]), de('crea', 'clavada', ['crea'], [1, 2])],
    repaso: [de('encuentra', 'enfilada', ['rey'], [1, 2]), de('linea', 'enfilada', ['rey'], [1, 2]), de('encuentra', 'enfilada', ['pieza'], [1, 2]), de('usa', 'clavada', ['aprovecha'], [3, 4])],
  },
  reglas: reglas([6, 4], [7, 6], [4, 3]),
};

// --- Descubierto

const explicaDescubierto = (pos: Chess, r: Real, n: Notation) => {
  const after = play(pos, r.l![0]!);
  if (r.t === 'doble') return `Dan jaque ${piecesAt(after, r.q!, n)}. El rey tiene que moverse. ${cobra(pos, r)}`;
  return `Al apartarse, ${pieceAt(after, r.q![0]!, n)} ataca ${pieceAt(after, r.q![1]!, n)}. ${cobra(pos, r)}`;
};
const queAbre = (pos: Chess, r: Real): Razon => {
  const after = play(pos, r.l![0]!);
  if (r.t === 'doble') return { pregunta: '¿Qué puede hacer el rival?', opciones: [{ id: 'rey', texto: 'Solo mover el rey' }, { id: 'captura', texto: 'Capturar cualquiera de las dos piezas con otra suya' }, { id: 'tapa', texto: 'Poner una pieza en medio' }], correcta: 'rey', explica: 'No se puede capturar ni tapar a las dos a la vez. El rey sí puede capturar una, si la tiene al lado y no está protegida.' };
  const right = roleAt(after, r.q![0]!)!;
  return { pregunta: '¿Qué pieza tuya quedó atacando gracias a que apartaste la otra?', opciones: (['queen', 'rook', 'bishop', 'knight'] as const).map((x) => ({ id: x, texto: capitalize(UNA[x]) })), correcta: right, explica: `La línea se abrió para ${pieceAt(after, r.q![0]!, 'casillas')}.` };
};
const abre = encuentra({ titulo: 'Abre la línea', texto: 'Una pieza tuya estorba a otra. Apártala al mejor lugar.', explica: explicaDescubierto, razon: queAbre, pista: (pos, r, n) => `La pieza que se aparta es ${pieceAt(pos, origen(r.l![0]!), n)}.` });
const abreLinea = completa({ titulo: 'Abre la línea y cobra', explica: explicaDescubierto, pista: (pos, r, n) => `La pieza que se aparta es ${pieceAt(pos, origen(r.l![0]!), n)}.` });
export const descubierto: Leccion = {
  id: 'descubierto', finito: true, datos: carga('descubierto'), tareas: { encuentra: abre, linea: abreLinea },
  pasos: [
    idea('Concepto', 'Dos ataques con una jugada', ['El caballo saltó a c3 y dejó libre la columna: ahora la torre da jaque. Y el caballo ataca la dama.', 'El rival tiene que atender el jaque. Después cae la dama. A esto se le llama ataque descubierto.'], { fen: '4k3/8/8/1q6/4N3/8/5PPP/4R1K1 w - - 0 1', previa: ['e4c3'], flechas: [{ desde: 'e1', hasta: 'e8', papel: 'ataca' }, { desde: 'c3', hasta: 'b5', papel: 'ataca' }] }),
    haz('encuentra|=4k3/8/q7/8/4N3/8/5PPP/4R1K1 w - - 0 1=e4c5 e8f7 c5a6=e1 e8'),
    idea('Concepto', 'Jaque doble', ['El caballo fue a f6. Da jaque él y también la torre. El rival no puede capturar ni tapar a los dos.', 'Solo le queda mover el rey. Por eso es de los ataques más fuertes que existen.'], { fen: '4k3/8/8/8/4N3/8/5PPP/4R1K1 w - - 0 1', previa: ['e4f6'], flechas: [{ desde: 'e1', hasta: 'e8', papel: 'ataca' }, { desde: 'f6', hasta: 'e8', papel: 'ataca' }] }),
    haz('linea|=3qkb2/3p1p2/8/8/4N3/8/5PPP/4R1K1 w - - 0 1=e4f6=e1 e8'),
  ],
  bloques: {
    propia: [de('encuentra', 'descubierto', ['jaque'], [0, 2]), de('encuentra', 'descubierto', ['ataque'], [0, 2]), de('encuentra', 'descubierto', ['doble'], [0, 2]), de('linea', 'descubierto', ['jaque'], [0, 2]), de('linea', 'descubierto', ['ataque'], [0, 2]), de('encuentra', 'descubierto', ['doble'], [0, 2])],
    examen: [de('encuentra', 'descubierto', ['jaque'], [1, 2]), de('encuentra', 'descubierto', ['jaque'], [1, 2]), de('encuentra', 'descubierto', ['ataque'], [1, 2]), de('encuentra', 'descubierto', ['ataque'], [1, 2]), de('encuentra', 'descubierto', ['doble'], [1, 2]), de('linea', 'descubierto', ['doble'], [1, 2]), de('linea', 'descubierto', ['jaque'], [1, 2]), de('linea', 'descubierto', ['ataque'], [1, 2])],
    repaso: [de('encuentra', 'descubierto', ['jaque'], [1, 2]), de('encuentra', 'descubierto', ['ataque'], [1, 2]), de('encuentra', 'descubierto', ['doble'], [1, 2]), de('linea', 'descubierto', ['jaque', 'ataque'], [1, 2])],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Defensor

const explicaDefensor = (pos: Chess, r: Real, n: Notation) => `${capitalize(pieceAt(pos, r.q![0]!, n))} cuidaba ${pieceAt(pos, r.q![1]!, n)}. ${r.t !== 'desvia' ? 'Lo capturas primero' : 'Tu jugada lo obliga a irse'} y después cobras. ${cobra(pos, r)}`;
const quienCuida = marca({
  titulo: '¿Quién la defiende?', varias: true,
  texto: (pos, r, n) => `Toca todas las piezas del rival que defienden ${pieceAt(pos, r.q![1]!, n)}. Puede ser una o varias.`,
  casillas: (pos, r) => defensores(pos, r.q![1]!), vista: (_, r) => ({ foco: r.q![1]! }),
  explica: (pos, r, n) => { const who = defensores(pos, r.q![1]!); return `${who.length > 1 ? 'La defienden' : 'La defiende'} ${piecesAt(pos, who, n)}.`; },
  pista: 'Imagina que la capturas: ¿quién podría recapturar?', repasar: 'defendida',
});
const quita = completa({
  titulo: 'Quita al defensor', texto: 'Primero ocúpate de quien defiende. Después cobra.', explica: explicaDefensor,
  pista: (pos, r, n) => `Todo depende de ${pieceAt(pos, r.q![0]!, n)}.`,
  razon: (pos, r) => ({ pregunta: '¿Qué hace tu primera jugada?', opciones: [{ id: 'captura', texto: 'Captura a la pieza que defendía' }, { id: 'desvia', texto: 'Obliga a la pieza que defendía a dejar su puesto' }, { id: 'ataca', texto: 'Ataca dos piezas a la vez' }], correcta: r.t || 'captura', explica: explicaDefensor(pos, r, 'casillas') }),
});
export const defensor: Leccion = {
  id: 'defensor', finito: true, datos: carga('defensor'), tareas: { quien: quienCuida, quita },
  pasos: [
    idea('Concepto', 'Captura al que cuida', ['El alfil de d4 solo lo defiende el caballo de c6. El alfil blanco captura ese caballo y recapturan: intercambio parejo.', 'Pero ahora nadie cuida al alfil negro y la torre se lo lleva.'], { fen: '6k1/1p3ppp/2n5/8/B2b4/8/5PPP/3R2K1 w - - 0 1', previa: ['a4c6', 'b7c6', 'd1d4'] }),
    haz('quien|=6k1/1p3ppp/2n5/8/B2b4/8/5PPP/3R2K1 w - - 0 1=a4c6 b7c6 d1d4=c6 d4'),
    idea('Concepto', 'Oblígalo a irse', ['La dama negra solo la defiende su rey. La torre se entrega en h8 con jaque: si el rey la captura, ya no cuida la dama.', 'A esto se le llama desviación. Entregaste 5 puntos y ganaste 9.'], { fen: '5qk1/5pp1/8/8/8/Q5P1/5P2/6KR w - - 0 1', previa: ['h1h8', 'g8h8', 'a3f8'] }),
    haz('quita|=6k1/5ppp/5n2/3b4/8/2B5/5PPP/3R2K1 w - - 0 1=c3f6 g7f6 d1d5=f6 d5'),
  ],
  bloques: {
    propia: [de('quien', 'defensor', ['captura'], [0, 4]), de('quita', 'defensor', ['captura'], [1, 4]), de('quita', 'defensor', ['desvia'], [1, 4]), de('quien', 'defensor', ['desvia'], [0, 4]), de('quita', 'defensor', ['captura'], [1, 4]), de('quita', 'defensor', ['desvia'], [1, 4])],
    examen: [de('quien', 'defensor', ['captura', 'desvia'], [0, 4]), de('quita', 'defensor', ['captura'], [2, 4]), de('quita', 'defensor', ['captura'], [3, 4]), de('quita', 'defensor', ['captura'], [2, 4]), de('quita', 'defensor', ['desvia'], [2, 4]), de('quita', 'defensor', ['desvia'], [3, 4]), de('quita', 'defensor', ['desvia'], [2, 4]), de('quita', 'defensor', ['captura', 'desvia'], [3, 4])],
    repaso: [de('quita', 'defensor', ['captura'], [2, 4]), de('quita', 'defensor', ['desvia'], [2, 4]), de('quita', 'defensor', ['captura'], [3, 4]), de('quita', 'defensor', ['desvia'], [3, 4])],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Pieza atrapada

const cualAtrapada = marca({
  titulo: 'Toca la pieza sin salida',
  texto: (pos) => `Las ${pos.turn === 'white' ? 'blancas' : 'negras'} acaban de mover. Una pieza del rival está atacada y no tiene adónde ir. ¿Cuál?`,
  casillas: (_, r) => [r.q![0]!],
  vista: (_, r) => ({ previa: [...(r.previa ? [r.previa] : []), r.l![0]!] }),
  explica: (pos, r, n) => `${capitalize(pieceAt(pos, r.q![0]!, n))} no tiene casillas seguras. ${cobra(pos, r)}`,
  pista: 'De cada pieza atacada, recorre todas sus casillas: ¿alguna es segura?', repasar: 'casilla-segura',
});
const encierra = encuentra({
  titulo: 'Encierra una pieza', texto: 'Una pieza del rival tiene muy pocas salidas. Déjala sin ninguna.',
  explica: (pos, r, n) => `${capitalize(pieceAt(pos, r.q![0]!, n))} se queda sin casillas seguras. ${cobra(pos, r)}`,
  pista: (pos, r, n) => `La pieza en problemas es ${pieceAt(pos, r.q![0]!, n)}.`,
  razon: (pos, r) => {
    const right = roleAt(pos, r.q![0]!)!;
    const others = (['queen', 'rook', 'bishop', 'knight'] as const).filter((x) => x !== right).slice(0, 2);
    return { pregunta: '¿Qué pieza quedó sin salida?', opciones: [right, ...others].sort().map((x) => ({ id: x, texto: capitalize(UNA[x]) })), correcta: right, explica: `Es ${pieceAt(pos, r.q![0]!, 'casillas')}.` };
  },
});
export const piezaAtrapada: Leccion = {
  id: 'pieza-atrapada', finito: true, datos: carga('atrapada'), tareas: { marca: cualAtrapada, encierra },
  pasos: [
    idea('Concepto', 'Sin camino de regreso', ['El alfil negro capturó el peón de a2. Las blancas avanzaron el peón a b3 y le cerraron la puerta.', 'Todavía no lo capturan, pero ya no tiene salida. El rey va por él.'], { fen: '6k1/5pp1/4b2p/8/8/8/PPP2PPP/2KR4 b - - 0 1', previa: ['e6a2', 'b2b3'], foco: 'a2' }),
    haz('marca|=6k1/5ppp/8/8/7n/8/5PP1/3R2K1 w - - 0 1=g2g3=h4'),
    idea('Método', 'Quita la última salida', ['Cuando una pieza del rival tenga pocas casillas, anótalas todas. Después busca la jugada que ataque la pieza y a la vez cubra la que queda.', 'Haz la misma cuenta con las tuyas antes de ir a capturar un peón lejano.'], { fen: '6k1/5pp1/7p/8/7n/8/5PP1/3R2K1 w - - 0 1', foco: 'h4', destinos: ['f3', 'f5', 'g2', 'g6'], flechas: [] }),
    haz('encierra|=6k1/p4ppp/1p6/n7/8/8/1P3PPP/6K1 w - - 0 1=b2b4=a5'),
  ],
  bloques: {
    propia: [de('marca', 'atrapada', ['marca'], [0, 2]), de('encierra', 'atrapada', ['encierra'], [0, 2]), de('encierra', 'atrapada', ['encierra'], [0, 2]), de('marca', 'atrapada', ['marca'], [0, 2]), de('encierra', 'atrapada', ['encierra'], [0, 2])],
    examen: [de('marca', 'atrapada', ['marca'], [1, 2]), de('marca', 'atrapada', ['marca'], [1, 2]), ...Array.from({ length: 5 }, () => de('encierra', 'atrapada', ['encierra'], [1, 2]))],
    repaso: [de('marca', 'atrapada', ['marca'], [1, 2]), ...Array.from({ length: 3 }, () => de('encierra', 'atrapada', ['encierra'], [1, 2]))],
  },
  reglas: reglas([5, 4], [7, 6], [4, 3]),
};

// --- Sacrificio

/** Entrega que el análisis descarta: parece fuerte y no funciona. */
const entregaFalsa = (r: Real): string | undefined => {
  const pos = posicionDe(r);
  const best = r.j![mejor(r.j!)]![0];
  return Object.keys(r.j!).filter((u) => u !== r.l![0] && winLoss(best, r.j![u]![0]) > 30 && entrega(pos, u) >= 2 && (play(pos, u).isCheck() || roleAt(pos, destino(u))))
    .sort((a, b) => Number(play(pos, b).isCheck()) - Number(play(pos, a).isCheck()))[0];
};
/** `sirve|clave|jugada`: decidir si una entrega se sostiene. */
const sirve: Constructor = ([key, uci], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const yes = uci === r.l![0];
  const reply = yes ? r.l![1]! : r.j![uci!]![1]!;
  const end = yes ? cobra(pos, r) : `El rival responde ${quoted(play(pos, uci!), reply, notacion)} y no recibes suficiente a cambio.`;
  return pregunta(id, {
    titulo: '¿Funciona esta entrega?', texto: `${turnoDe(pos)} La flecha muestra ${quoted(pos, uci!, notacion)}. Calcula antes de contestar.`,
    vista: { ...vistaDe(r), flechas: [flecha(uci!)] },
    opciones: [{ id: 'si', texto: 'Sí, recibo más de lo que doy' }, { id: 'no', texto: 'No, pierdo material sin nada a cambio' }],
    correcta: yes ? 'si' : 'no', explica: yes ? `La línea: ${quoted(pos, uci!, notacion)} y después lo que se ve en el tablero. ${end}` : end,
    falla: 'Calcula la captura del rival y busca tu siguiente jaque o captura.', clase: 'calculo-incompleto',
    pista: 'Supón que el rival captura. ¿Cuál es tu siguiente jugada?', solucion: { flechas: [flecha(uci!), flecha(reply, 'defiende')] },
  });
};
const sacrifica = completa({
  titulo: 'Haz el sacrificio', explica: (pos, r) => `Entregas ${puntos(Number(r.q?.[0] ?? 0) || entrega(pos, r.l![0]!))} y recibes más. ${cobra(pos, r)}`, prevision: true,
  pista: (pos, r, n) => `La primera jugada es de ${pieceAt(pos, origen(r.l![0]!), n)}.`,
  razon: (pos, r) => ({ pregunta: '¿Qué recibes a cambio?', opciones: [{ id: 'mate', texto: 'Jaque mate' }, { id: 'material', texto: 'Más material del que entrego' }, { id: 'nada', texto: 'Solo un ataque, sin línea segura' }], correcta: posEnd(pos, r) ? 'mate' : 'material', explica: cobra(pos, r) }),
});
const posEnd = (pos: Chess, r: Real) => fin(pos, r).isCheckmate();
const deSirve = (tipo: string, ok: boolean, parte: [number, number]) => de('sirve', 'sacrificio', [tipo], parte, (r) => `|${ok ? r.l![0] : entregaFalsa(r)}`, (r) => ok || entregaFalsa(r) !== undefined);
export const sacrificio: Leccion = {
  id: 'sacrificio', finito: true, datos: carga('sacrificio'), tareas: { sirve, sacrifica },
  pasos: [
    idea('Concepto', 'Una cuenta, no valentía', ['La dama se entregó en g8. La torre tuvo que capturarla y encerró a su propio rey. El caballo da mate en f7.', 'Un sacrificio es entregar material a cambio de algo mayor. Si no puedes decir qué recibes, no es sacrificio: es un regalo.'], { fen: 'r4r1k/6pp/7N/8/8/1Q6/6PP/7K w - - 0 1', previa: ['b3g8', 'f8g8', 'h6f7'] }),
    haz('sacrifica|=1r3r1k/6pp/7N/8/2Q5/8/6PP/7K w - - 0 1=c4g8 f8g8 h6f7'),
    idea('Contraste', 'Muchas entregas no sirven', ['La dama captura en h7 con jaque. Se ve peligroso, pero el rey la captura y no hay nada después.', 'Pregunta siempre: si aceptan, ¿cuál es mi siguiente jugada? Y si no aceptan, ¿qué gané?'], { fen: '5rk1/5ppp/8/8/8/3Q4/5PPP/6K1 w - - 0 1', previa: ['d3h7', 'g8h7'] }),
    haz('sacrifica|=2r3k1/5ppp/8/8/8/8/4R3/K3R3 w - - 0 1=e2e8 c8e8 e1e8'),
  ],
  bloques: {
    propia: [deSirve('mate', true, [0, 4]), deSirve('material', false, [0, 4]), de('sacrifica', 'sacrificio', ['mate'], [1, 4]), deSirve('mate', false, [0, 4]), de('sacrifica', 'sacrificio', ['material'], [1, 4]), de('sacrifica', 'sacrificio', ['mate'], [1, 4])],
    examen: [deSirve('mate', false, [2, 4]), deSirve('material', false, [2, 4]), deSirve('material', true, [2, 4]), de('sacrifica', 'sacrificio', ['mate'], [3, 4]), de('sacrifica', 'sacrificio', ['mate'], [3, 4]), de('sacrifica', 'sacrificio', ['material'], [3, 4]), de('sacrifica', 'sacrificio', ['material'], [3, 4]), deSirve('mate', false, [2, 4])],
    repaso: [deSirve('mate', false, [2, 4]), deSirve('material', true, [2, 4]), de('sacrifica', 'sacrificio', ['mate'], [3, 4]), de('sacrifica', 'sacrificio', ['material'], [3, 4])],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Combinaciones

const TEMA: Record<Tema, string> = { horquilla: 'Horquilla', clavada: 'Clavada', enfilada: 'Enfilada', descubierto: 'Ataque descubierto', doble: 'Jaque doble', defensor: 'Captura del defensor', desvia: 'Desviación', sacrificio: 'Sacrificio' };
const nombraTema = (pos: Chess, r: Real, right: Tema, pregunta: string, line: string[]): Razon => {
  const true_ = temasDe(pos, line);
  const others = mezcla((Object.keys(TEMA) as Tema[]).filter((t) => t !== right && !true_.includes(t)), r.id).slice(0, 3);
  return { pregunta, opciones: mezcla([right, ...others], `${r.id}t`).map((t) => ({ id: t, texto: TEMA[t] })), correcta: right, explica: `El tema es: ${TEMA[right].toLowerCase()}.` };
};
/** `mezcla|clave`: el tema no se anuncia. */
const mezclada: Constructor = (parts, id, notacion) => {
  const r = trae(parts[0]!);
  const lote = parts[0]!.split(':')[0] as Lote;
  const right: Tema = lote === 'descubierto' ? (r.t === 'doble' ? 'doble' : 'descubierto') : lote === 'defensor' ? (r.t === 'captura' ? 'defensor' : 'desvia') : lote as Tema;
  return encuentra({
    titulo: 'Encuentra la mejor jugada', texto: 'Hay algo que ganar. Busca señales: piezas sin defensa, rey expuesto, piezas en línea, defensores solos.',
    explica: (pos) => `${TEMA[right]}. ${cobra(pos, r)}`,
    pista: () => `El tema es: ${TEMA[right].toLowerCase()}.`,
    razon: (pos) => nombraTema(pos, r, right, '¿Qué tema usaste?', r.l!),
  })(parts, id, notacion);
};
const enlaza = completa({
  titulo: 'Juega la combinación', explica: (pos, r) => `Temas: ${list((r.q ?? []).map((x) => TEMA[x.split(':')[1] as Tema].toLowerCase()))}. ${cobra(pos, r)}`, prevision: true,
  pista: (_, r) => (r.q?.[0] ? `Empieza con este tema: ${TEMA[r.q[0].split(':')[1] as Tema].toLowerCase()}.` : 'Empieza por los jaques.'),
  razon: (pos, r) => {
    if (!r.q) return undefined;
    const [i, t] = r.q[1]!.split(':') as [string, Tema];
    const from = Number(i);
    return nombraTema(r.l!.slice(0, from).reduce(play, pos), r, t, `¿Qué tema hay en tu jugada número ${from / 2 + 1}?`, r.l!.slice(from));
  },
});
const mix = (lote: Lote, tipos: string[], parte: [number, number]) => de('mezcla', lote, tipos, parte);
export const combinacion: Leccion = {
  id: 'combinacion', finito: true, datos: carga('combinacion', 'horquilla', 'enfilada', 'descubierto', 'defensor'), tareas: { mezcla: mezclada, enlaza },
  pasos: [
    idea('Concepto', 'Un tema prepara el otro', ['El caballo dio jaque doble y el rey tuvo que ir al rincón. Después la dama se sacrificó para tapar la última salida, y el caballo dio mate.', 'Dos temas en cadena. A esa secuencia obligada se le llama combinación.'], { fen: 'r4rk1/5Npp/8/8/8/1Q6/6PP/7K w - - 0 1', previa: ['f7h6', 'g8h8', 'b3g8', 'f8g8', 'h6f7'] }),
    haz('enlaza|=1r3rk1/5Npp/8/8/2Q5/8/6PP/7K w - - 0 1=f7h6 g8h8 c4g8 f8g8 h6f7'),
    idea('Método', 'Señales antes que jugadas', ['Desde ahora nadie te dirá qué tema hay. Antes de calcular, recorre el tablero: ¿qué no tiene defensa?, ¿qué rey está expuesto?, ¿qué piezas comparten línea?, ¿quién defiende dos cosas?', 'Aquí hay dos señales: la torre de a8 no tiene defensa y el rey está en el centro.'], { fen: 'r3k3/8/8/3N4/8/8/5PPP/6K1 w - - 0 1', destinos: ['a8', 'e8'] }),
    haz('enlaza|=r4rk1/5Npp/8/8/8/Q7/6PP/7K w - - 0 1=f7h6 g8h8 h6f7'),
  ],
  bloques: {
    propia: [mix('horquilla', ['caballo', 'dama'], [0, 3]), mix('defensor', ['captura'], [1, 4]), mix('descubierto', ['ataque'], [0, 2]), de('enlaza', 'combinacion', ['dos'], [0, 3]), mix('enfilada', ['rey', 'pieza'], [0, 2]), de('enlaza', 'combinacion', ['dos'], [0, 3])],
    examen: [mix('horquilla', ['caballo', 'dama'], [2, 3]), mix('enfilada', ['rey', 'pieza'], [1, 2]), mix('descubierto', ['ataque', 'doble'], [1, 2]), mix('defensor', ['captura'], [2, 4]), mix('defensor', ['desvia'], [3, 4]), ...[1, 2, 1, 2].map((p) => de('enlaza', 'combinacion', ['dos'], [p, 3]))],
    repaso: [mix('defensor', ['captura', 'desvia'], [2, 4]), mix('horquilla', ['otra', 'peon'], [1, 2]), de('enlaza', 'combinacion', ['dos'], [1, 3]), de('enlaza', 'combinacion', ['dos'], [2, 3])],
  },
  reglas: reglas([6, 4], [9, 7], [4, 3]),
};
export const etapaTactica = [horquilla, clavada, enfilada, descubierto, defensor, piezaAtrapada, sacrificio, combinacion];
