/** Lecciones que amplían las etapas 4, 6, 7 y 9: más temas tácticos, figuras de mate, ataque al rey y finales de partidas reales. */
import type { Chess } from 'chessops/chess';
import type { Role } from 'chessops/types';
import { carga, posicionDe } from '../../content/reales.ts';
import type { Lote, Real } from '../../content/types.ts';
import { apoyo, patrones, type Patron } from '../../rules/patrones.ts';
import type { Notation } from '../../rules/names.ts';
import { fenOf, play } from '../../rules/position.ts';
import { defensores, destino } from '../../rules/temas.ts';
import type { Constructor, Ranura, Razon } from '../../tareas/types.ts';
import { haz, idea, reglas } from '../comun.ts';
import type { Leccion } from '../types.ts';
import { capitalize, completa, de, encuentra, list, marca, mezcla, pieceAt, pregunta, quoted, roleAt, trae, UNA, vistaDe } from './comun.ts';
import { cobra } from './tactica.ts';

type Datos = Pick<Leccion, 'id' | 'pasos' | 'tareas'> & { lote: Lote; bloques: Leccion['bloques']; pide?: [propia: number, examen: number, repaso: number] };
/** Las reglas de dominio salen del tamaño de cada bloque. */
const leccion = ({ lote, pide, ...l }: Datos): Leccion => {
  const { propia, examen, repaso } = l.bloques;
  return { ...l, finito: true, datos: carga(lote), reglas: reglas([propia.length, pide?.[0] ?? propia.length - 2], [examen.length, pide?.[1] ?? examen.length - 2], [repaso.length, pide?.[2] ?? repaso.length - 1]) };
};
const flechas = (...pares: string[]) => pares.map((p) => ({ desde: p.slice(0, 2), hasta: p.slice(2, 4), papel: 'ataca' as const }));
/** Pregunta por el tipo de una pieza: tres opciones y la correcta. */
const cualPieza = (texto: string, right: Role, explica: string, roles: Role[] = ['queen', 'rook', 'bishop', 'knight']): Razon => ({
  pregunta: texto, opciones: roles.map((x) => ({ id: x, texto: capitalize(UNA[x]) })), correcta: right, explica,
});
/** Bloques de una lección con dos tipos de posición: práctica, examen y repaso no comparten ninguna. */
const bloques = (lote: Lote, propia: [string, string][], examen: [string, string][], repaso: [string, string][]): Leccion['bloques'] => {
  const make = (list: [string, string][], resto: number[]): Ranura[] => list.map(([kind, t], i) => de(kind, lote, t.split(' '), [resto[i % resto.length]!, 4], undefined, (r) => !['linea', 'final'].includes(kind) || r.l!.length >= 3));
  return { propia: make(propia, [0]), examen: make(examen, [1, 2, 3]), repaso: make(repaso, [2, 3, 1]) };
};

// --- Atracción

const atrae = (pos: Chess, r: Real) => r.l!.slice(0, 2).reduce(play, pos);
const explicaAtrae = (pos: Chess, r: Real, n: Notation) => `Entregas una pieza para llevar ${pieceAt(atrae(pos, r), r.q![0]!, n)} a esa casilla. ${cobra(pos, r)}`;
const quienVino = (pos: Chess, r: Real): Razon => { const role = roleAt(atrae(pos, r), r.q![0]!)!; return cualPieza('¿Qué pieza del rival atrajiste?', role, `Fue ${UNA[role]}. En su casilla anterior tu siguiente jugada no servía.`, ['king', 'queen', 'rook']); };
export const atraccion = leccion({
  id: 'atraccion', lote: 'atraccion',
  tareas: {
    encuentra: encuentra({ titulo: 'Tráela a la mala casilla', texto: 'Hay una entrega que obliga a una pieza a ir a donde te conviene.', explica: explicaAtrae, razon: quienVino, pista: (pos, r, n) => `La primera jugada es de ${pieceAt(pos, r.l![0]!.slice(0, 2), n)}.` }),
    linea: completa({ titulo: 'Atrae y cobra', explica: explicaAtrae, prevision: true, pista: (pos, r, n) => `La primera jugada es de ${pieceAt(pos, r.l![0]!.slice(0, 2), n)}.` }),
  },
  pasos: [
    idea('Concepto', 'Haz que venga', ['La torre se entrega en h8 con jaque. El rey la captura, y en esa casilla el caballo lo ataca junto con la dama.', 'A obligar a una pieza a ir a una casilla mala se le llama atracción. Entregaste 5 puntos y ganaste 9.'], { fen: '3q2k1/6p1/8/4N3/8/8/5PP1/6KR w - - 0 1', previa: ['h1h8', 'g8h8', 'e5f7'], flechas: flechas('f7h8', 'f7d8') }),
    haz('linea|=6k1/6p1/3q4/4N3/8/8/5PP1/6KR w - - 0 1=h1h8 g8h8 e5f7 h8g8 f7d6=h8'),
    idea('Método', 'Pregunta qué jugada te falta', ['Imagina la jugada que quisieras hacer y pregunta: ¿dónde tendría que estar su rey para que funcione? Después busca con qué entrega lo llevas ahí.', 'Así ganó Réti a Tartakower en 1910: entregó la dama en d8 y después dio jaque con dos piezas a la vez.'], { fen: 'rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 1', previa: ['d3d8', 'e8d8', 'd2g5'], flechas: flechas('g5d8', 'd1d8') }),
    haz('linea|=rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 1=d3d8 e8d8 d2g5 d8c7 g5d8=d8'),
  ],
  bloques: bloques('atraccion',
    [['encuentra', 'rey'], ['linea', 'rey'], ['encuentra', 'pieza'], ['linea', 'pieza'], ['encuentra', 'rey'], ['linea', 'rey pieza']],
    [['encuentra', 'rey'], ['encuentra', 'pieza'], ['linea', 'rey'], ['linea', 'pieza'], ['linea', 'rey'], ['encuentra', 'pieza'], ['linea', 'rey'], ['linea', 'pieza']],
    [['encuentra', 'rey'], ['linea', 'pieza'], ['linea', 'rey'], ['encuentra', 'pieza']]),
});

// --- Interferencia

const explicaCorta = (pos: Chess, r: Real, n: Notation) => `${capitalize(pieceAt(pos, r.q![1]!, n))} cuidaba ${r.q![2]} a través de ${r.q![0]}. Tu jugada se puso en medio. ${cobra(pos, r)}`;
export const interferencia = leccion({
  id: 'interferencia', lote: 'interferencia',
  tareas: {
    encuentra: encuentra({ titulo: 'Corta la línea', texto: 'Una pieza de línea cuida algo desde lejos. Ponte en medio.', explica: explicaCorta, pista: (pos, r, n) => `Quien cuida desde lejos es ${pieceAt(pos, r.q![1]!, n)}.`, razon: (pos, r) => { const role = roleAt(pos, r.q![1]!)!; return cualPieza('¿A qué pieza le cortaste la línea?', role, `Fue ${UNA[role]}, que estaba en ${r.q![1]}.`, ['queen', 'rook', 'bishop']); } }),
    linea: completa({ titulo: 'Corta la línea y cobra', explica: explicaCorta, pista: (pos, r, n) => `Quien cuida desde lejos es ${pieceAt(pos, r.q![1]!, n)}.` }),
  },
  pasos: [
    idea('Concepto', 'Ponte en medio', ['La torre negra cuida su caballo desde el otro lado del tablero. El caballo blanco saltó a d5 con jaque y tapó esa línea.', 'Si el rey se mueve, el caballo negro queda solo. Si la torre captura en d5, un peón la recaptura. A esto se le llama interferencia.'], { fen: '8/4kpp1/8/r6n/4P3/2N5/5PP1/6KR w - - 0 1', previa: ['c3d5'], flechas: flechas('h1h5', 'd5e7') }),
    haz('linea|=8/4kpp1/8/r6n/4P3/2N5/5PP1/6KR w - - 0 1=c3d5 e7d6 h1h5=d5 a5 h5'),
    idea('Método', 'Busca defensas lejanas', ['Las torres, los alfiles y las damas defienden desde lejos, pero dependen de que nadie estorbe. Entre más larga la línea, más casillas para cortarla.', 'La pieza que se atraviesa tiene que obligar: con jaque, con captura o con una amenaza mayor. Si no, el rival solo la quita.'], { fen: '8/4kpp1/8/r6n/4P3/2N5/5PP1/6KR w - - 0 1', flechas: [{ desde: 'a5', hasta: 'h5', papel: 'defiende' }], destinos: ['b5', 'c5', 'd5', 'e5', 'f5', 'g5'] }),
    haz('encuentra|interferencia:@corta'),
  ],
  bloques: bloques('interferencia',
    [['encuentra', 'corta'], ['encuentra', 'corta'], ['linea', 'corta'], ['encuentra', 'corta'], ['linea', 'corta']],
    [['encuentra', 'corta'], ['encuentra', 'corta'], ['encuentra', 'corta'], ['linea', 'corta'], ['linea', 'corta'], ['linea', 'corta'], ['encuentra', 'corta']],
    [['encuentra', 'corta'], ['linea', 'corta'], ['encuentra', 'corta'], ['linea', 'corta']]),
});

// --- Despeje

const explicaDespeja = (pos: Chess, r: Real, n: Notation) => `Al salir de ${r.q![0]}, dejaste libre el camino para ${pieceAt(pos, r.q![1]!, n)}. ${cobra(pos, r)}`;
const quienPasa = (pos: Chess, r: Real): Razon => { const role = roleAt(pos, r.q![1]!)!; return cualPieza('¿Qué pieza tuya aprovecha el lugar que dejaste?', role, `Es ${UNA[role]}, que estaba en ${r.q![1]}.`, ['queen', 'rook', 'bishop', 'knight', ...(role === 'pawn' || role === 'king' ? [role] : [])]); };
export const despeje = leccion({
  id: 'despeje', lote: 'despeje',
  tareas: {
    encuentra: encuentra({ titulo: 'Quita lo que estorba', texto: 'Una pieza tuya ocupa el lugar o la línea que otra necesita.', explica: explicaDespeja, razon: quienPasa, pista: (_, r) => `La pieza que estorba está en ${r.q![0]}.` }),
    linea: completa({ titulo: 'Despeja y remata', explica: explicaDespeja, prevision: true, pista: (_, r) => `La pieza que estorba está en ${r.q![0]}.` }),
  },
  pasos: [
    idea('Concepto', 'Tu propia pieza estorba', ['La dama da mate si llega a la columna de la torre, pero la torre ocupa el lugar. Entonces la torre se entrega con jaque.', 'El rey la captura, la dama llega con otro jaque y en la siguiente da mate. A esto se le llama despeje.'], { fen: '5rk1/6p1/6P1/8/8/8/1PK5/3Q3R w - - 0 1', previa: ['h1h8', 'g8h8', 'd1h1', 'h8g8', 'h1h7'] }),
    haz('linea|=5rk1/6p1/6P1/8/8/8/1PK5/3Q3R w - - 0 1=h1h8 g8h8 d1h1 h8g8 h1h7=h1 d1'),
    haz('linea|=3q3r/1pk5/8/8/8/6p1/6P1/5RK1 b - - 0 1=h8h1 g1h1 d8h8 h1g1 h8h2=h8 d8'),
    idea('Método', 'Imagina el tablero sin una pieza', ['Cuando una idea falla porque algo tuyo está en medio, no la descartes. Imagina que esa pieza no existe: ¿ganarías?', 'Si la respuesta es sí, busca cómo quitarla sin regalar un turno: con jaque, con captura o con amenaza.'], { fen: '5rk1/6p1/6P1/8/8/8/1PK5/3Q3R w - - 0 1', flechas: flechas('d1h1') }),
    haz('encuentra|despeje:@linea'),
  ],
  bloques: bloques('despeje',
    [['encuentra', 'linea'], ['encuentra', 'casilla'], ['linea', 'linea'], ['linea', 'casilla'], ['encuentra', 'linea'], ['linea', 'linea']],
    [['encuentra', 'linea'], ['encuentra', 'casilla'], ['encuentra', 'linea'], ['linea', 'linea'], ['linea', 'casilla'], ['linea', 'linea'], ['encuentra', 'casilla'], ['linea', 'linea']],
    [['encuentra', 'linea'], ['linea', 'casilla'], ['linea', 'linea'], ['encuentra', 'casilla']]),
});

// --- Rayos X

const explicaRayos = (pos: Chess, r: Real, n: Notation) => `${capitalize(pieceAt(pos, r.q![0]!, n))} apoya ${r.q![2]} a través de ${pieceAt(pos, r.q![1]!, n)}. ${cobra(pos, r)}`;
export const rayosX = leccion({
  id: 'rayos-x', lote: 'rayosx',
  tareas: {
    apoya: marca({ titulo: 'El apoyo escondido', texto: (_, r) => `Quieres capturar en ${r.q![2]}. Toca la pieza tuya que apoya esa casilla a través de una pieza del rival.`, casillas: (_, r) => [r.q![0]!], explica: explicaRayos, pista: 'Recorre la línea hacia atrás, aunque haya una pieza rival en el camino.' }),
    linea: completa({ titulo: 'Aprovecha el apoyo escondido', explica: explicaRayos, pista: (_, r) => `La casilla importante es ${r.q![2]}.`, razon: (pos, r) => cualPieza('¿Qué pieza tuya apoyaba la jugada a través de una rival?', roleAt(pos, r.q![0]!)!, `${capitalize(pieceAt(pos, r.q![0]!, 'casillas'))}.`, ['queen', 'rook', 'bishop']) }),
  },
  pasos: [
    idea('Concepto', 'Apoyo a través de una pieza', ['La dama blanca captura la torre de d8. Parece un regalo: la dama negra puede recapturar.', 'Pero al hacerlo sale de la columna, y la torre de d1 estaba esperando detrás. A ese apoyo que atraviesa una pieza se le llama rayos X.'], { fen: '3r2k1/5ppp/2p5/3q4/7Q/8/5PPP/3R2K1 w - - 0 1', previa: ['h4d8', 'd5d8', 'd1d8'] }),
    haz('linea|=1r4k1/5ppp/2p5/1q6/5Q2/8/5PPP/1R4K1 w - - 0 1=f4b8 b5b8 b1b8=b1 b5 b8'),
    idea('Método', 'No te detengas en la primera pieza', ['Al contar atacantes de una casilla, sigue la línea detrás de cada torre, alfil y dama. Las piezas de atrás también cuentan, tuyas y del rival.', 'Haz lo mismo con las defensas del rival: a veces una casilla está más protegida de lo que parece.'], { fen: '1r4k1/5ppp/2p5/1q6/5Q2/8/5PPP/1R4K1 w - - 0 1', flechas: flechas('b1b8') }),
    haz('apoya|rayosx:@gana'),
  ],
  bloques: bloques('rayosx',
    [['apoya', 'mate gana'], ['linea', 'mate'], ['linea', 'gana'], ['apoya', 'mate gana'], ['linea', 'mate gana']],
    [['apoya', 'mate gana'], ['linea', 'mate'], ['linea', 'gana'], ['linea', 'mate'], ['linea', 'gana'], ['apoya', 'gana mate'], ['linea', 'mate gana']],
    [['apoya', 'mate gana'], ['linea', 'mate'], ['linea', 'gana'], ['linea', 'mate gana']]),
});

// --- El peón que corona

const EN: Record<string, string> = { q: 'Dama', r: 'Torre', b: 'Alfil', n: 'Caballo' };
const explicaCorona = (pos: Chess, r: Real) => `El peón llega a ${r.q![0]} y se convierte en ${EN[r.q![1]!]!.toLowerCase()}. ${cobra(pos, r)}`;
const enQue = (_: Chess, r: Real): Razon => ({ pregunta: '¿En qué conviene convertir el peón en esta línea?', opciones: ['q', 'r', 'b', 'n'].map((x) => ({ id: x, texto: EN[x]! })), correcta: r.q![1]!, explica: r.q![1] === 'q' ? 'La dama es lo mejor aquí, como casi siempre.' : `Aquí la dama no era lo mejor: ${EN[r.q![1]!]!.toLowerCase()} consigue más.` });
export const peonCorona = leccion({
  id: 'peon-corona', lote: 'corona',
  tareas: {
    encuentra: encuentra({ titulo: 'Ayuda al peón', texto: 'Un peón tuyo puede llegar al final. Encuentra cómo.', explica: explicaCorona, razon: enQue, pista: (_, r) => `La casilla de llegada es ${r.q![0]}.` }),
    linea: completa({ titulo: 'Lleva el peón al final', explica: explicaCorona, pista: (_, r) => `La casilla de llegada es ${r.q![0]}.` }),
  },
  pasos: [
    idea('Concepto', 'A un paso de ser dama', ['Un peón a una casilla del final vale mucho más que un punto. Las piezas del rival viven atadas a detenerlo.', 'La torre negra bloquea el camino. La blanca se entrega al lado: si la captura, el peón también captura, se vuelve dama y da mate.'], { fen: '3r2k1/3P1ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', previa: ['e1e8', 'd8e8', 'd7e8q'] }),
    haz('linea|=2r3k1/2P2ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1=d1d8 c8d8 c7d8q=d8 q'),
    idea('Concepto', 'La dama no siempre es lo mejor', ['Si el peón se vuelve dama, el rival conserva la suya. Si se vuelve caballo, da jaque y ataca la dama al mismo tiempo.', 'Antes de elegir, revisa las dos cosas que la dama no hace: saltar como caballo y evitar un ahogado.'], { fen: '8/4P1k1/3q4/8/8/8/5PP1/6K1 w - - 0 1', previa: ['e7e8n'], flechas: flechas('e8g7', 'e8d6') }),
    haz('encuentra|=8/1k1P4/4q3/8/8/8/5PP1/6K1 w - - 0 1=d7d8n=d8 n'),
  ],
  bloques: bloques('corona',
    [['encuentra', 'avanza'], ['encuentra', 'abre'], ['encuentra', 'otra'], ['linea', 'avanza'], ['linea', 'abre'], ['linea', 'otra']],
    [['encuentra', 'avanza'], ['encuentra', 'abre'], ['encuentra', 'otra'], ['linea', 'avanza'], ['linea', 'abre'], ['linea', 'otra'], ['encuentra', 'avanza'], ['linea', 'abre']],
    [['encuentra', 'abre'], ['linea', 'avanza'], ['encuentra', 'otra'], ['linea', 'abre']]),
});

// --- Figuras de mate

const NOMBRE: Record<Patron, string> = {
  coz: 'Mate de la coz', opera: 'Mate de la ópera', morphy: 'Mate de Morphy', pillsbury: 'Mate de Pillsbury', arabe: 'Mate árabe', anastasia: 'Mate de Anastasia', gancho: 'Mate del gancho',
  boden: 'Mate de Boden', vecinos: 'Mate de los alfiles vecinos', charreteras: 'Mate de las charreteras', paloma: 'Mate de la cola de paloma', golondrina: 'Mate de la golondrina', septima: 'Mate de las dos torres',
};
const QUE: Record<Patron, string> = {
  coz: 'El caballo da jaque y las propias piezas del rey le tapan todas las salidas.',
  opera: 'La torre da mate junto al rey, en su última fila, y el alfil la protege.',
  morphy: 'El alfil da el jaque al rey del rincón y la torre le cierra la columna de al lado.',
  pillsbury: 'La torre da el jaque por la columna del rey y el alfil le quita el rincón.',
  arabe: 'El rey está en el rincón, la torre lo toca y el caballo la protege.',
  anastasia: 'La torre o la dama da jaque por la orilla y el caballo le quita las casillas de al lado.',
  gancho: 'La torre toca al rey, el caballo la protege y un peón protege al caballo.',
  boden: 'Los dos alfiles atacan en diagonales que se cruzan.',
  vecinos: 'Los dos alfiles atacan en diagonales vecinas, una al lado de la otra.',
  charreteras: 'La dama o la torre ataca de frente y dos piezas propias tapan los costados del rey.',
  paloma: 'La dama ataca pegada en diagonal y dos piezas propias tapan las casillas que ella no alcanza.',
  golondrina: 'La dama ataca pegada de frente y dos piezas propias tapan las casillas de atrás.',
  septima: 'Dos torres juntas en la fila de los peones rivales: una da el jaque y la otra la protege.',
};
const figuraDe = (r: Real) => (r.t ? r.t.split('-')[0] : patrones(r.l!.reduce(play, posicionDe(r)))[0]) as Patron;
const dice = (r: Real) => `${NOMBRE[figuraDe(r)]}. ${QUE[figuraDe(r)]}`;
const familia = (r: Real, cuales: Patron[]) => mezcla(cuales, r.id).map((p) => ({ id: p, texto: NOMBRE[p] }));
const cualFigura = (cuales: Patron[]): Constructor => ([key], id) => {
  const r = trae(key!);
  const end = r.l!.reduce(play, posicionDe(r));
  const right = figuraDe(r);
  return pregunta(id, { titulo: '¿Qué figura es?', texto: 'El rey acaba de recibir mate. ¿Cómo se llama esta figura?', opciones: familia(r, cuales), correcta: right, explica: QUE[right], vista: { ...vistaDe(r), fen: fenOf(end), previa: [], ultima: r.l!.at(-1)! }, pista: 'Mira quién da el jaque, quién la protege y quién tapa las salidas.', falla: 'Mira otra vez quién da el jaque y quién cierra cada salida.', clase: 'concepto-faltante', solucion: { flechas: apoyo(end).slice(0, 2).map((s) => ({ desde: s, hasta: destino(r.l!.at(-1)!), papel: 'defiende' as const })) } });
};
const tareasFigura = (cuales: Patron[], razon?: (r: Real) => Razon): Leccion['tareas'] => {
  const why = (r: Real): Razon => razon?.(r) ?? { pregunta: '¿Qué figura formaste?', opciones: familia(r, cuales), correcta: figuraDe(r), explica: QUE[figuraDe(r)] };
  const hint = (_: Chess, r: Real) => (cuales.length > 1 ? `Busca esta figura: ${QUE[figuraDe(r)].toLowerCase()}` : 'Primero los jaques. ¿Qué salida le queda al rey?');
  return {
    mate: encuentra({ titulo: 'Da mate', texto: 'Hay mate en una jugada.', explica: (_, r) => dice(r), razon: (_, r) => why(r), pista: hint }),
    linea: completa({ titulo: 'Lleva al rey a la figura', texto: 'Hay mate en pocas jugadas. Calcula hasta el final.', explica: (_, r) => dice(r), pista: hint }),
    ...(cuales.length > 1 ? { figura: cualFigura(cuales) } : {}),
  };
};
const tipos = (cuales: Patron[], cuanto: 'una' | 'varias') => cuales.map((p) => `${p}-${cuanto}`).join(' ');

export const mateCoz = leccion({
  id: 'mate-coz', lote: 'coz',
  tareas: tareasFigura(['coz'], () => ({ pregunta: '¿Por qué no puede escapar el rey?', opciones: [{ id: 'propias', texto: 'Sus propias piezas ocupan todas las casillas de al lado' }, { id: 'ataque', texto: 'Tus piezas atacan todas las casillas de al lado' }, { id: 'clavada', texto: 'La pieza que lo defendería está clavada' }], correcta: 'propias', explica: 'El caballo salta y nadie puede ponerse en medio. Las piezas del propio rey lo encierran.' })),
  pasos: [
    idea('Concepto', 'Encerrado por los suyos', ['El caballo da jaque desde f7. El rey no puede moverse: la torre y los peones negros le tapan todo.', 'Se llama mate de la coz porque el caballo golpea desde lejos, como una patada. Nadie puede ponerse en medio de un salto.'], { fen: '6rk/6pp/7N/8/8/8/6PP/7K w - - 0 1', previa: ['h6f7'], flechas: flechas('f7h8') }),
    haz('mate|=1n4rk/6pp/8/6N1/8/8/6PP/7K w - - 0 1=g5f7'),
    idea('Método', 'Primero enciérralo', ['Casi nunca está encerrado desde el principio. El remate clásico es: jaque con dos piezas a la vez, el rey va al rincón, y la dama se entrega pegada a él.', 'La torre tiene que capturarla y ocupa la última salida. Ahora lo haces con negras.'], { fen: '7k/6pp/1q6/8/8/8/5nPP/R4RK1 b - - 0 1', orientacion: 'black', previa: ['f2h3', 'g1h1', 'b6g1', 'f1g1'] }),
    haz('linea|=7k/6pp/1q6/8/8/8/5nPP/R4RK1 b - - 0 1=f2h3 g1h1 b6g1 f1g1 h3f2'),
  ],
  bloques: bloques('coz',
    [['mate', 'coz-una'], ['linea', 'coz-varias'], ['mate', 'coz-una'], ['linea', 'coz-varias'], ['linea', 'coz-varias']],
    [['mate', 'coz-una'], ['linea', 'coz-varias'], ['linea', 'coz-varias'], ['mate', 'coz-una'], ['linea', 'coz-varias'], ['linea', 'coz-varias'], ['linea', 'coz-varias']],
    [['mate', 'coz-una'], ['linea', 'coz-varias'], ['linea', 'coz-varias'], ['linea', 'coz-varias']]),
});

/** Bloques de una lección con varias figuras: reconocerlas, dar el mate y llegar a él. */
const bloquesFigura = (lote: Lote, cuales: Patron[]) => {
  const u = tipos(cuales, 'una'); const v = tipos(cuales, 'varias');
  return bloques(lote,
    [['figura', u], ['mate', u], ['linea', v], ['figura', v], ['mate', u], ['linea', v]],
    [['figura', u], ['mate', u], ['linea', v], ['figura', v], ['mate', u], ['linea', v], ['linea', v], ['linea', v]],
    [['mate', u], ['linea', v], ['figura', v], ['linea', v]]);
};
const TA: Patron[] = ['opera', 'morphy', 'pillsbury'];
export const mateTorreAlfil = leccion({
  id: 'mate-torre-alfil', lote: 'torrealfil', tareas: tareasFigura(TA),
  pasos: [
    idea('Concepto', 'El mate de la ópera', ['En 1858 Morphy jugó en un palco de la Ópera de París. Entregó la dama para abrir la columna, y la torre dio mate protegida por el alfil.', 'La torre toca al rey en su última fila. El alfil la protege y cubre la casilla de enfrente del rey.'], { fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1', previa: ['b3b8', 'd7b8', 'd1d8'], flechas: flechas('g5d8') }),
    haz('mate|=4k3/5ppp/8/6B1/8/8/5PPP/3R2K1 w - - 0 1=d1d8'),
    idea('Concepto', 'Si falta el peón junto al rey', ['Sin ese peón, la torre domina la columna y el alfil la diagonal larga hasta el rincón. Entre los dos cierran todo.', 'Si el jaque lo da el alfil, es el mate de Morphy. Si lo da la torre, es el de Pillsbury. Aquí ves el segundo.'], { fen: '5rk1/5p1p/8/8/8/2B5/5P2/R6K w - - 0 1', previa: ['a1g1'], flechas: flechas('g1g8', 'c3h8') }),
    haz('mate|=7k/7p/8/5p2/8/8/3B1P1P/6RK w - - 0 1=d2c3'),
    haz('linea|=4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1=b3b8 d7b8 d1d8'),
  ],
  bloques: bloquesFigura('torrealfil', TA),
});
const TC: Patron[] = ['arabe', 'anastasia', 'gancho'];
export const mateTorreCaballo = leccion({
  id: 'mate-torre-caballo', lote: 'torrecaballo', tareas: tareasFigura(TC),
  pasos: [
    idea('Concepto', 'El mate árabe', ['El rey está en el rincón. La torre lo toca y el caballo la protege. El mismo caballo cubre la única salida que quedaba.', 'Es una de las figuras más antiguas que se conocen.'], { fen: '7k/R7/5N2/8/8/8/5PPP/6K1 w - - 0 1', previa: ['a7h7'], flechas: flechas('f6h7', 'f6g8') }),
    haz('mate|=k7/7R/2N5/8/8/8/5PPP/6K1 w - - 0 1=h7a7'),
    idea('Concepto', 'El mate de Anastasia', ['El rey está en la orilla. El caballo le quita dos casillas y su propio peón le tapa la tercera. La torre da mate por la orilla, desde lejos.', 'El nombre viene de una novela alemana de 1803.'], { fen: '8/4N1pk/8/8/R7/8/5PP1/6K1 w - - 0 1', previa: ['a4h4'], flechas: flechas('e7g8', 'e7g6') }),
    haz('mate|=8/kp1N4/8/8/7R/8/5PP1/6K1 w - - 0 1=h4a4'),
    idea('Concepto', 'El mate del gancho', ['La torre toca al rey, el caballo protege a la torre y un peón protege al caballo. Los tres forman una cadena.', 'Los peones negros tapan las demás salidas.'], { fen: '5k2/5pp1/5N2/6P1/8/8/8/4R1K1 w - - 0 1', previa: ['e1e8'], flechas: flechas('f6e8', 'g5f6') }),
    haz('figura|=5k2/5pp1/5N2/6P1/8/8/8/4R1K1 w - - 0 1=e1e8'),
  ],
  bloques: bloquesFigura('torrecaballo', TC),
});
const AA: Patron[] = ['boden', 'vecinos'];
export const mateAlfiles = leccion({
  id: 'mate-alfiles', lote: 'alfiles', tareas: tareasFigura(AA),
  pasos: [
    idea('Concepto', 'Diagonales que se cruzan', ['El rey se enrocó largo. Un alfil le quita dos casillas desde f4 y el otro da mate desde a6.', 'Las dos diagonales se cruzan sobre el rey. Se llama mate de Boden.'], { fen: '2kr4/p2p4/8/8/5B2/8/4BPPP/6K1 w - - 0 1', previa: ['e2a6'], flechas: flechas('a6c8', 'f4b8') }),
    haz('mate|=4rk2/4p2p/8/8/2B5/8/PPPB4/1K6 w - - 0 1=d2h6'),
    idea('Concepto', 'Diagonales vecinas', ['El rey está en el rincón. Un alfil le quita h7 y el otro da el jaque por la diagonal de al lado.', 'Juntos barren dos diagonales pegadas. Una sola pieza propia junto al rey basta para que no escape.'], { fen: '6bk/8/8/8/8/3B4/3B1PPP/6K1 w - - 0 1', previa: ['d2c3'], flechas: flechas('c3h8', 'd3h7') }),
    haz('figura|=6bk/8/8/8/8/3B4/3B1PPP/6K1 w - - 0 1=d2c3'),
  ],
  bloques: bloquesFigura('alfiles', AA),
});
const DS: Patron[] = ['charreteras', 'paloma', 'golondrina'];
export const mateDamaSola = leccion({
  id: 'mate-dama-figuras', lote: 'damasola', tareas: tareasFigura(DS),
  pasos: [
    idea('Concepto', 'Las charreteras', ['La dama ataca de frente. Las dos torres negras le tapan los costados a su propio rey, como adornos en los hombros de un uniforme.', 'Esos adornos se llaman charreteras.'], { fen: '3rkr2/8/8/8/6Q1/8/5PPP/6K1 w - - 0 1', previa: ['g4e6'], flechas: flechas('e6e8') }),
    haz('mate|=3rkr2/8/8/8/2Q5/8/5PPP/6K1 w - - 0 1=c4e6'),
    idea('Concepto', 'La cola de paloma y la golondrina', ['La dama pegada al rey le quita casi todo. Solo quedan dos casillas que no alcanza, y ahí están las propias piezas negras.', 'Si la dama está en diagonal, es la cola de paloma. Si está de frente, es la golondrina. Aquí ves la primera.'], { fen: '5b2/5kp1/8/3P4/4Q3/8/5PPP/6K1 w - - 0 1', previa: ['e4e6'], foco: 'e6' }),
    haz('mate|=3r1r2/4k3/8/3P4/6Q1/8/5PPP/6K1 w - - 0 1=g4e6'),
    haz('figura|=5b2/5kp1/8/3P4/4Q3/8/5PPP/6K1 w - - 0 1=e4e6'),
  ],
  bloques: bloquesFigura('damasola', DS),
});
export const mateSeptima = leccion({
  id: 'mate-septima', lote: 'septima',
  tareas: tareasFigura(['septima'], (r) => ({ pregunta: '¿Quién protege a la torre que da el mate?', opciones: [{ id: 'rook', texto: 'La otra torre' }, { id: 'king', texto: 'El rey' }, { id: 'nadie', texto: 'Nadie, está fuera del alcance del rey' }], correcta: 'rook', explica: QUE[figuraDe(r)] })),
  pasos: [
    idea('Concepto', 'Dos torres en la fila de los peones', ['La fila donde empezaron los peones del rival es la mejor para tus torres. Dos ahí encierran al rey en su última fila.', 'Una torre da jaque, el rey va al rincón, la otra ayuda, y el mate llega solo.'], { fen: '5rk1/1R1R4/8/8/8/8/5PPP/6K1 w - - 0 1', previa: ['d7g7', 'g8h8', 'g7h7', 'h8g8', 'b7g7'] }),
    haz('mate|=5rk1/1R5R/8/8/8/8/5PPP/6K1 w - - 0 1=b7g7'),
    idea('Método', 'Las torres se turnan', ['Da jaque con la torre más cercana al rey, no con la lejana. Así la otra conserva la fila y llega a protegerla.', 'Si no hay mate, dos torres en esa fila suelen capturar todos los peones o dar jaque sin fin.'], { fen: '5rk1/1R1R4/8/8/8/8/5PPP/6K1 w - - 0 1', flechas: flechas('d7g7') }),
    haz('linea|=5rk1/1R1R4/8/8/8/8/5PPP/6K1 w - - 0 1=d7g7 g8h8 g7h7 h8g8 b7g7'),
  ],
  bloques: bloques('septima',
    [['mate', 'septima-una'], ['linea', 'septima-varias'], ['mate', 'septima-una'], ['linea', 'septima-varias'], ['linea', 'septima-varias']],
    [['mate', 'septima-una'], ['linea', 'septima-varias'], ['linea', 'septima-varias'], ['mate', 'septima-una'], ['linea', 'septima-varias'], ['linea', 'septima-varias'], ['linea', 'septima-varias']],
    [['mate', 'septima-una'], ['linea', 'septima-varias'], ['linea', 'septima-varias'], ['linea', 'septima-varias']]),
});

// --- Ataques contra el rey

const queLogra = (pos: Chess, r: Real): Razon => ({ pregunta: '¿Qué consigue la línea completa?', opciones: [{ id: 'mate', texto: 'Jaque mate' }, { id: 'gana', texto: 'Material' }, { id: 'nada', texto: 'Solo molestar al rey' }], correcta: r.t || (r.l!.reduce(play, pos).isCheckmate() ? 'mate' : 'gana'), explica: cobra(pos, r) });
const inicia = (texto: string) => encuentra({ titulo: 'Empieza el ataque', texto, explica: (pos, r) => cobra(pos, r), razon: queLogra, pista: (pos, r, n) => `Empieza ${pieceAt(pos, r.l![0]!.slice(0, 2), n)}.` });
const termina = completa({ titulo: 'Lleva el ataque hasta el final', explica: (pos, r) => cobra(pos, r), prevision: true, pista: (pos, r, n) => `Empieza ${pieceAt(pos, r.l![0]!.slice(0, 2), n)}.` });
const ataque = (lote: Lote, kinds: [primero: string, segundo: string, tercero: string]) => {
  const [a, b, c] = kinds;
  return bloques(lote,
    [[a, 'mate gana'], [b, 'mate'], [c, 'gana'], [b, 'gana'], [c, 'mate']],
    [[a, 'mate gana'], [b, 'mate'], [c, 'gana'], [b, 'gana'], [c, 'mate'], [c, 'mate gana'], [b, 'mate gana'], [c, 'mate']],
    [[a, 'mate gana'], [c, 'mate'], [b, 'gana'], [c, 'gana']]);
};
const rivalKing = (pos: Chess) => (pos.turn === 'white' ? 'f7' : 'f2');
export const puntoDebil = leccion({
  id: 'punto-debil', lote: 'peondebil',
  tareas: {
    cuidan: marca({ titulo: '¿Quién lo cuida?', varias: true, texto: (pos) => `Toca todas las piezas del rival que cuidan el peón de ${rivalKing(pos)}.`, casillas: (pos) => defensores(pos, rivalKing(pos)), explica: (pos, _, n) => { const who = defensores(pos, rivalKing(pos)); return `${who.length > 1 ? 'Lo cuidan' : 'Solo lo cuida'} ${list(who.map((s) => pieceAt(pos, s, n)))}.`; }, pista: 'El rey también cuenta como defensor.', repasar: 'defendida' }),
    inicia: inicia('El peón junto al rey está débil. Aprovéchalo.'), final: termina,
  },
  pasos: [
    idea('Concepto', 'El peón que solo cuida el rey', ['Al empezar, el peón de f7 y el de f2 solo los cuida su rey. Por eso muchos ataques tempranos apuntan ahí.', 'No es un truco para ganar en cuatro jugadas. Es una debilidad real que dura hasta que el rey se enroca.'], { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', destinos: ['f7', 'f2'] }),
    haz('cuidan|=r2qkbnr/ppp1pppp/2np4/8/2B1P1b1/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1=c4f7'),
    idea('Método', 'Entregar para sacar al rey', ['El alfil captura en f7 con jaque. Si el rey lo captura, el caballo salta a g5 con otro jaque y descubre a la dama, que ataca al alfil de g4.', 'Cuenta el material: das un alfil y recuperas otro, más un peón. Y el rey negro ya no se puede enrocar.'], { fen: 'r2qkbnr/ppp1pppp/2np4/8/2B1P1b1/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1', previa: ['c4f7', 'e8f7', 'f3g5'], flechas: flechas('g5f7', 'd1g4') }),
    haz('final|=r2qkbnr/ppp1pppp/2np4/8/2B1P1b1/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1=c4f7 e8f7 f3g5 f7e8 d1g4'),
  ],
  bloques: ataque('peondebil', ['cuidan', 'inicia', 'final']),
});
export const reyCentro = leccion({
  id: 'rey-centro', lote: 'reycentro', tareas: { inicia: inicia('El rey rival sigue en el centro. No le des tiempo.'), final: termina },
  pasos: [
    idea('Concepto', 'Abre líneas mientras siga ahí', ['El rey negro no alcanzó a enrocarse. Morphy no esperó: la torre se entregó en d7 para que la otra llegara con más fuerza.', 'Con el rey en el centro, cada columna sin peones es un camino hacia él. Si le das unos turnos, se enroca y se te va la oportunidad.'], { fen: '3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 0 1', previa: ['d1d7', 'd8d7', 'h1d1'], flechas: flechas('d1d7', 'b5d7') }),
    haz('final|=3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 0 1=d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8'),
    idea('Método', 'Trae la última pieza', ['Antes de rematar, pregunta qué pieza tuya todavía no participa. Muchas veces la jugada más fuerte no es un jaque: es sumar esa pieza.', 'El rival con el rey en el centro no puede juntar sus torres para defenderse. Tú sí puedes atacar con todo.'], { fen: '4kb1r/p2rqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2K4R w k - 0 1', flechas: flechas('h1d1') }),
    haz('inicia|reycentro:@mate'),
  ],
  bloques: bloques('reycentro',
    [['inicia', 'mate'], ['inicia', 'gana'], ['final', 'mate'], ['inicia', 'gana'], ['final', 'gana']],
    [['inicia', 'mate'], ['inicia', 'gana'], ['final', 'mate'], ['final', 'gana'], ['inicia', 'gana'], ['final', 'mate'], ['inicia', 'mate'], ['final', 'mate gana']],
    [['inicia', 'mate'], ['final', 'gana'], ['inicia', 'gana'], ['final', 'mate']]),
});
export const enroqueCorto = leccion({
  id: 'ataque-enroque-corto', lote: 'enroquecorto', tareas: { inicia: inicia('El rey rival está enrocado corto. Encuentra por dónde entrar.'), final: termina },
  pasos: [
    idea('Concepto', 'El punto h7', ['Cuando ningún caballo negro cuida h7, el alfil puede entregarse ahí. Si el rey lo captura, el caballo salta a g5 con jaque y la dama llega por h5.', 'Esta entrega se conoce desde hace unos cuatro siglos. Funciona solo si el rey no encuentra refugio: hay que calcularla siempre.'], { fen: 'rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1', previa: ['d3h7', 'g8h7', 'f3g5'], flechas: flechas('g5h7', 'd1h5') }),
    haz('inicia|=rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1=d3h7'),
    idea('Método', 'Quita al guardián', ['La pieza que mejor cuida al rey enrocado corto es el caballo de f6 (o de f3, si es blanco). Cuida h7 y tapa la columna.', 'Muchos ataques empiezan por cambiarlo, clavarlo o echarlo con un peón. Después busca qué peón junto al rey se quedó sin defensa.'], { fen: 'r1bq1rk1/pppn1ppp/4pn2/3p4/1b1P4/2NBPN2/PPP2PPP/R1BQ1RK1 w - - 0 1', foco: 'f6', flechas: [{ desde: 'f6', hasta: 'h7', papel: 'defiende' }] }),
    haz('final|enroquecorto:@mate'),
  ],
  bloques: ataque('enroquecorto', ['inicia', 'inicia', 'final']),
});
export const enroqueLargo = leccion({
  id: 'ataque-enroque-largo', lote: 'enroquelargo', tareas: { inicia: inicia('El rey rival está en el lado largo. Encuentra por dónde entrar.'), final: termina },
  pasos: [
    idea('Concepto', 'Más casillas que cuidar', ['En el enroque largo el rey cuida menos: el peón de la orilla queda lejos y hay más diagonales abiertas hacia él.', 'Aquí la dama se entrega en c6. El peón la captura, se abre la diagonal, y el alfil da el mate de Boden.'], { fen: '2kr3r/pp1n1p1q/2p5/8/5B2/2Q5/4BPPP/6K1 w - - 0 1', previa: ['c3c6', 'b7c6', 'e2a6'], flechas: flechas('a6c8', 'f4b8') }),
    haz('final|=2kr3r/pp1n1p1q/2p5/8/5B2/2Q5/4BPPP/6K1 w - - 0 1=c3c6 b7c6 e2a6'),
    idea('Método', 'Tres caminos', ['Revisa siempre los mismos tres: el peón de la orilla sin defensa, la columna c sin peones y las diagonales que llegan al rey.', 'Si los reyes se enrocaron en lados distintos, cuenta quién llega primero. Un solo turno decide.'], { fen: '2kr3r/pp1n1p1q/2p5/8/5B2/2Q5/4BPPP/6K1 w - - 0 1', destinos: ['a7', 'b7', 'c6', 'c7', 'b8'] }),
    haz('inicia|enroquelargo:@mate'),
  ],
  bloques: ataque('enroquelargo', ['inicia', 'inicia', 'final']),
});

// --- Finales de partidas reales

const COMO = [{ id: 'gana', texto: 'Quedas con ventaja clara' }, { id: 'salva', texto: 'La posición queda igualada' }, { id: 'pierde', texto: 'Sigues peor, pero resistes' }];
const comoQueda = (r: Real): string => (r.t === 'salva' ? 'Las demás jugadas pierden. Esta mantiene el equilibrio.' : 'Las demás dejan escapar la ventaja o buena parte de ella.');
const porQue = (r: Real): Razon => ({ pregunta: 'Después de la mejor jugada, ¿cómo quedas?', opciones: COMO, correcta: r.t || 'gana', explica: comoQueda(r) });
const tareasFinal: Leccion['tareas'] = {
  juega: encuentra({ titulo: 'Encuentra la jugada del final', texto: 'Una jugada es claramente mejor que las demás.', explica: (pos, r) => (r.t === 'salva' ? comoQueda(r) : `${cobra(pos, r)} ${comoQueda(r)}`), razon: (_, r) => porQue(r), pista: (pos, r, n) => `Mueve ${pieceAt(pos, r.l![0]!.slice(0, 2), n)}.` }),
  linea: completa({ titulo: 'Juega la línea completa', explica: (pos, r) => (r.t === 'salva' ? comoQueda(r) : cobra(pos, r)), pista: (pos, r, n) => `Mueve ${pieceAt(pos, r.l![0]!.slice(0, 2), n)}.` }),
  evalua: ([key], id, notacion) => {
    const r = trae(key!);
    const pos = posicionDe(r);
    return pregunta(id, { titulo: '¿Ganas o te salvas?', texto: 'Antes de buscar la jugada, evalúa: si juegas lo mejor, ¿cómo quedas?', opciones: COMO.slice(0, 2), correcta: r.t, explica: `La mejor era ${quoted(pos, r.l![0]!, notacion)}. ${comoQueda(r)}`, vista: vistaDe(r), pista: 'Mira los reyes, los peones pasados y a quién le toca.', solucion: { flechas: [{ desde: r.l![0]!.slice(0, 2), hasta: destino(r.l![0]!), papel: 'ataca' }] } });
  },
};
const finalReal = (lote: Lote) => bloques(lote,
  [['evalua', 'gana salva'], ['juega', 'gana'], ['juega', 'salva'], ['linea', 'gana'], ['juega', 'gana']],
  [['evalua', 'gana'], ['evalua', 'salva'], ['juega', 'gana'], ['juega', 'salva'], ['juega', 'gana'], ['linea', 'gana'], ['linea', 'gana'], ['juega', 'salva']],
  [['juega', 'gana'], ['juega', 'salva'], ['linea', 'gana'], ['evalua', 'gana salva']]);
export const finalesPeones = leccion({
  id: 'finales-peones', lote: 'finpeones', tareas: tareasFinal,
  pasos: [
    idea('Concepto', 'Abrirse paso', ['Tres peones contra tres, y el rey negro llega primero. Parece perdido. Pero el peón de en medio se entrega, y luego otro.', 'Al final uno queda libre y nadie lo alcanza. Entregaste dos peones para que uno llegue.'], { fen: '8/ppp5/8/PPP5/5k2/8/8/7K w - - 0 1', previa: ['b5b6', 'a7b6', 'c5c6', 'b7c6', 'a5a6'], foco: 'a6' }),
    haz('linea|=8/ppp5/8/PPP5/5k2/8/8/7K w - - 0 1=b5b6 a7b6 c5c6 b7c6 a5a6'),
    idea('Método', 'Aquí se calcula hasta el final', ['En un final de peones casi no hay jugadas parecidas: una gana y la de al lado pierde. Por eso no basta con jugar por intuición.', 'Cuenta en orden: ¿quién corona primero?, ¿alguien corona con jaque?, ¿qué rey llega a los peones?'], { fen: '8/ppp5/8/PPP5/5k2/8/8/7K b - - 0 1', flechas: flechas('b7b6') }),
    haz('juega|finpeones:@gana'),
  ],
  bloques: finalReal('finpeones'),
});
export const finalesTorres = leccion({
  id: 'finales-torres', lote: 'fintorres', tareas: tareasFinal,
  pasos: [
    idea('Concepto', 'Detrás del peón', ['La torre blanca se puso detrás de su peón pasado. Cada paso del peón le deja más casillas a ella y menos a la torre negra que lo detiene.', 'Vale para los dos bandos: también conviene ponerse detrás del peón del rival.'], { fen: '6k1/5pp1/7p/P7/8/2r5/5PPP/3R2K1 w - - 0 1', previa: ['d1a1'], flechas: flechas('a1a5') }),
    haz('juega|=6k1/5pp1/7p/P7/8/2r5/5PPP/3R2K1 w - - 0 1=d1a1'),
    idea('Método', 'La torre necesita trabajo', ['Una torre que solo defiende vale mucho menos que una que ataca. Con frecuencia conviene entregar un peón para que la tuya despierte.', 'Antes de cada jugada pregunta: ¿mi torre ataca algo?, ¿mi rey está cerca?, ¿puedo dar jaques desde lejos?'], { fen: '6k1/5pp1/7p/8/r7/8/5PPP/1R4K1 w - - 0 1', flechas: flechas('b1b8') }),
    haz('juega|fintorres:@salva'),
  ],
  bloques: finalReal('fintorres'),
});
export const finalesAlfiles = leccion({
  id: 'finales-alfiles', lote: 'finalfiles', tareas: tareasFinal,
  pasos: [
    idea('Concepto', 'Un alfil en dos lados', ['Las blancas tienen un peón libre lejos de los reyes. El alfil lo cuida desde la otra punta del tablero, sin tener que acercarse.', 'El rival tiene que atender ese peón, y mientras tanto el otro lado se queda con menos defensas.'], { fen: '6k1/5pp1/3b3p/8/P7/4B3/5PPP/6K1 w - - 0 1', flechas: flechas('e3a7'), foco: 'a4' }),
    haz('juega|finalfiles:@gana'),
    idea('Método', 'Mira los colores', ['Un alfil solo toca la mitad del tablero. Pon tus peones en el otro color, para que no le estorben, y ataca los que el rival dejó en el color del tuyo.', 'Si cada bando tiene un alfil de distinto color, el que va perdiendo suele salvarse: el suyo tapa casillas que el tuyo no puede tocar.'], { fen: '8/8/3k4/3p1b2/3P1P2/3KB3/8/8 w - - 0 1', foco: 'e3' }),
    haz('juega|finalfiles:@salva'),
  ],
  bloques: finalReal('finalfiles'),
});
export const finalesCaballos = leccion({
  id: 'finales-caballos', lote: 'fincaballos', tareas: tareasFinal,
  pasos: [
    idea('Concepto', 'El caballo llega tarde', ['El caballo camina despacio. Contra un peón de la orilla que ya avanzó, muchas veces no alcanza a detenerlo.', 'Aquí el peón ya va por la quinta fila y el caballo negro está del otro lado. Nadie lo para.'], { fen: '6k1/5pp1/6n1/P7/8/1N6/5PP1/6K1 w - - 0 1', previa: ['a5a6'], foco: 'a6' }),
    haz('juega|=6k1/5pp1/6n1/P7/8/1N6/5PP1/6K1 w - - 0 1=a5a6'),
    idea('Método', 'Piensa en horquillas', ['Con pocas piezas, el caballo sigue siendo peligroso: un jaque puede ganar el otro caballo o un peón decisivo.', 'Antes de mover el rey, revisa desde qué casillas podría darte jaque. Los finales de caballos se parecen a los de peones: el rey activo y el peón pasado deciden.'], { fen: '6k1/5pp1/6n1/P7/8/1N6/5PP1/6K1 w - - 0 1', foco: 'b3' }),
    haz('juega|fincaballos:@gana'),
  ],
  bloques: finalReal('fincaballos'),
});
export const finalesDamas = leccion({
  id: 'finales-damas', lote: 'findamas', tareas: tareasFinal,
  pasos: [
    idea('Concepto', 'El peón avanzado manda', ['Con damas en el tablero importa menos cuántos peones tienes y más qué tan lejos llegó uno. La dama sola puede acompañarlo hasta el final.', 'Aquí las negras tienen más peones, pero el blanco está a dos pasos de coronar.'], { fen: '6k1/5pp1/P2q3p/4p3/4p3/1Q5P/5PP1/6K1 w - - 0 1', foco: 'a6' }),
    haz('juega|findamas:@gana'),
    idea('Método', 'El refugio contra los jaques', ['La defensa principal es el jaque sin fin: la dama ataca al rey una y otra vez. Antes de avanzar tu peón, busca dónde se esconderá tu rey.', 'Si vas perdiendo, es al revés: busca la casilla desde la que tu dama siempre tiene otro jaque.'], { fen: '6k1/5pp1/7p/8/8/7P/1q3PP1/3Q2K1 w - - 0 1', flechas: flechas('d1d8') }),
    haz('juega|findamas:@salva'),
  ],
  bloques: finalReal('findamas'),
});

export const masTactica = [atraccion, interferencia, despeje, rayosX, peonCorona, mateCoz, mateTorreAlfil, mateTorreCaballo, mateAlfiles, mateDamaSola, mateSeptima];
export const masFinales = [finalesPeones, finalesTorres, finalesAlfiles, finalesCaballos, finalesDamas];
export const masPosicional = [puntoDebil, reyCentro, enroqueCorto, enroqueLargo];
