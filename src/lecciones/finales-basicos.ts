/** Etapa 3: mates completos contra el rey solo. */
import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import { caja } from '../rules/caja.ts';
import { list, quoted } from '../rules/names.ts';
import { fenOf, legalMoves, load, passTurn, play } from '../rules/position.ts';
import { arma, distancia, elige, entre, intenta } from '../tareas/azar.ts';
import type { Azar, Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import { dos, mate, primerasDeDos } from './mates.ts';
import type { Leccion } from './types.ts';

type Finales = { dama: Record<string, string[]>; torre: Record<string, string[]> };
let finales: Finales | undefined;
const carga = async () => { finales ??= (await import('../content/finales-basicos.json', { with: { type: 'json' } })).default as Finales; };
const deFinales = (pieza: keyof Finales, grupo: string): Ranura => (azar) => { const l = finales?.[pieza][grupo] ?? []; return l.length > 0 ? `${pieza}|${elige(azar, l)}` : undefined; };

const flecha = (uci: string, numero?: number) => ({ desde: uci.slice(0, 2), hasta: uci.slice(2, 4), papel: 'ataca' as const, ...(numero ? { numero } : {}) });
const mueveRey = (pos: Chess, uci: string) => pos.board.king.has(parseSquare(uci.slice(0, 2))!);
const distanciaReyes = (pos: Chess) => distancia(makeSquare(pos.board.kingOf('white')!), makeSquare(pos.board.kingOf('black')!));
/** Alguna respuesta legal del rival se lleva una pieza. */
const seLaLlevan = (pos: Chess, uci: string) => { const after = play(pos, uci); return legalMoves(after).some((r) => after.board.occupied.has(parseSquare(r.slice(2, 4))!)); };
/** Cada bando y las cuatro orillas aparecen por igual. */
const gira = (azar: Azar, squares: Record<string, string>): Record<string, string> => {
  const [flipX, flipY, swap] = [azar() < 0.5, azar() < 0.5, azar() < 0.5];
  return Object.fromEntries(Object.entries(squares).map(([s, letter]) => {
    let [x, y] = [s.charCodeAt(0) - 97, Number(s[1]) - 1];
    if (flipX) x = 7 - x;
    if (flipY) y = 7 - y;
    if (swap) [x, y] = [y, x];
    return [`${String.fromCharCode(97 + x)}${y + 1}`, letter];
  }));
};
const deBando = (azar: Azar, squares: Record<string, string>): string | undefined => {
  const white = azar() < 0.5;
  const pieces = white ? squares : Object.fromEntries(Object.entries(squares).map(([s, l]) => [s, l === l.toUpperCase() ? l.toLowerCase() : l.toUpperCase()]));
  const fen = arma(pieces, white ? 'w' : 'b');
  if (!fen) return undefined;
  const pos = load(fen);
  if (pos.isCheck() || pos.isEnd()) return undefined;
  try { return passTurn(pos).isCheck() ? undefined : fen; } catch { return undefined; }
};

/** `completo|fen|máximo|c`: dar mate al rey solo. `c` exige no perder piezas. */
const completo: Constructor = ([fen, max, keep], id) => {
  const pos = load(fen!);
  const rooks = pos.board.rook.size();
  const how = keep ? 'Una torre cierra el paso y la otra da jaque.' : rooks > 0 ? 'Rey y torre juntos: oposición, jaque y, si hace falta, una jugada de espera.' : 'Primero la caja, luego el rey y al final el mate. Cuidado con el ahogado.';
  return {
    id,
    titulo: 'Da jaque mate',
    texto: `Tienes ${max} jugadas${keep ? ' y no puedes perder ninguna pieza' : ''}. ${how}`,
    vista: { fen: fen! },
    accion: { tipo: 'partida', meta: { bando: pos.turn, gana: 'mate', maximo: Number(max), nivel: 6, ...(keep ? { conserva: true as const } : {}) } },
    revisa: ([r]) => (r === 'ganada' ? { bien: true, titulo: 'Jaque mate', texto: 'Lo diste completo, sin ayuda.' } : { bien: false, clase: 'calculo-incompleto', texto: `${how} Antes de soltar la pieza, mira qué puede hacer el rey rival.` }),
    correcta: ['ganada'],
    solucion: { texto: how },
  };
};
const nuevoCompleto = (pieces: ('Q' | 'R')[], max: number, keep = false): Ranura => intenta((azar) => {
  const center = `${elige(azar, ['c', 'd', 'e', 'f'])}${entre(azar, 3, 6)}`;
  const squares: Record<string, string> = { [center]: 'k' };
  for (const letter of ['K', ...pieces]) {
    const s = `${elige(azar, [...'abcdefgh'])}${entre(azar, 1, 8)}`;
    if (squares[s] || distancia(s, center) < 3) return undefined;
    squares[s] = letter;
  }
  const fen = deBando(azar, squares);
  return fen ? `completo|${fen}|${max}${keep ? '|c' : ''}` : undefined;
}, 3000);

// --- Escalera

/** `escalon|fen`: la jugada que empuja al rey una fila. */
const escalon: Constructor = ([fen], id, notacion) => {
  const pos = load(fen!);
  const now = caja(pos);
  const right = legalMoves(pos).filter((u) => !mueveRey(pos, u) && play(pos, u).isCheck() && caja(play(pos, u), pos.turn) < now && !seLaLlevan(pos, u));
  return {
    id,
    titulo: 'Sube un escalón',
    texto: 'Haz la jugada que empuja al rey rival hacia la orilla sin dejarlo regresar.',
    vista: { fen: fen! },
    accion: { tipo: 'jugada' },
    revisa: ([u]) => {
      if (right.includes(u!)) return { bien: true, texto: 'La otra torre cierra el paso: el rey solo puede retroceder.' };
      if (seLaLlevan(pos, u!)) return { bien: false, clase: 'amenaza-no-vista', repasar: 'casilla-segura', texto: 'Ahí el rey captura la torre.' };
      return { bien: false, clase: 'calculo-incompleto', texto: play(pos, u!).isCheck() ? 'Es jaque, pero moviste la torre que cerraba el paso.' : 'Esa jugada no empuja al rey. Busca el jaque con la torre que no está cerrando el paso.' };
    },
    correcta: [right[0]!],
    solucion: { texto: `El escalón era ${list(right.map((u) => quoted(pos, u, notacion)))}.`, vista: { flechas: right.map((u) => flecha(u)) } },
    pista: 'Una de tus torres ya impide que el rey regrese. No la muevas. Usa la otra.',
  };
};
const nuevoEscalon: Ranura = intenta((azar) => {
  const row = entre(azar, 4, 6);
  const [kx, ax, bx] = [entre(azar, 0, 7), entre(azar, 0, 7), entre(azar, 0, 7)];
  const file = (x: number) => String.fromCharCode(97 + x);
  const back = entre(azar, 1, row - 2);
  if (ax === bx || Math.abs(ax - kx) < 2 || Math.abs(bx - kx) < 2) return undefined;
  const squares: Record<string, string> = { [`${file(kx)}${row}`]: 'k', [`${file(ax)}${row - 1}`]: 'R', [`${file(bx)}${back}`]: 'R' };
  const king = `${file(entre(azar, 0, 7))}1`;
  if (squares[king]) return undefined;
  const fen = deBando(azar, gira(azar, { ...squares, [king]: 'K' }));
  if (!fen) return undefined;
  const task = escalon([fen], '', 'es');
  return task.correcta[0] ? `escalon|${fen}` : undefined;
}, 3000);
const nuevosUltimos: Ranura = intenta((azar) => {
  const file = (x: number) => String.fromCharCode(97 + x);
  const [kx, ax, bx] = [entre(azar, 0, 7), entre(azar, 0, 7), entre(azar, 0, 7)];
  if (ax === bx || Math.abs(ax - kx) < 2 || Math.abs(bx - kx) < 2) return undefined;
  const squares: Record<string, string> = { [`${file(kx)}7`]: 'k', [`${file(ax)}6`]: 'R', [`${file(bx)}${entre(azar, 1, 5)}`]: elige(azar, ['R', 'R', 'Q']) };
  const king = `${file(entre(azar, 0, 7))}${entre(azar, 1, 3)}`;
  if (squares[king]) return undefined;
  const fen = deBando(azar, gira(azar, { ...squares, [king]: 'K' }));
  if (!fen) return undefined;
  const pos = load(fen);
  // Solo si el primer paso es un escalón: jaque que lo manda a la orilla.
  const first = primerasDeDos(pos).find((u) => play(pos, u).isCheck());
  return first ? `dos|=${fen}|${first}` : undefined;
}, 3000);

export const escalera: Leccion = {
  id: 'escalera',
  tareas: { escalon, dos, completo },
  pasos: [
    idea('Concepto', 'Una torre cierra, la otra empuja', ['La torre de a5 vigila toda la fila 5: el rey no puede bajar. La otra da jaque en la fila 6 y el rey sube.', 'Así, por turnos, dos torres llevan al rey hasta la orilla. Eso es la escalera.'], { fen: '8/8/3k4/R7/7R/8/8/K7 w - - 0 1', previa: ['h4h6', 'd6d7'], flechas: [{ desde: 'a5', hasta: 'h5', papel: 'defiende' }] }),
    haz('escalon|8/8/3k4/R7/7R/8/8/K7 w - - 0 1'),
    idea('Contraste', 'Si el rey se acerca, cambia de lado', ['El rey ataca a la torre de h7. No la dejes ahí ni pierdas la fila: muévela por la misma fila hasta el otro extremo.', 'Sigue cerrando el paso, ahora desde lejos.'], { fen: '6k1/7R/R7/8/8/8/8/K7 w - - 0 1', previa: ['h7b7'] }),
    haz('dos|=8/3k4/R7/7R/8/8/8/K7 w - - 0 1|h5h7'),
    haz('completo|8/8/8/3k4/8/8/7R/K5R1 w - - 0 1|15|c', 'Mini-partida'),
  ],
  bloques: {
    propia: [nuevoEscalon, nuevosUltimos, nuevoEscalon, nuevosUltimos, nuevoCompleto(['R', 'R'], 15, true)],
    examen: [nuevoCompleto(['R', 'R'], 15, true), nuevoCompleto(['R', 'R'], 15, true), nuevoCompleto(['Q', 'R'], 15, true)],
    repaso: [nuevosUltimos, nuevoCompleto(['R', 'R'], 15, true)],
  },
  reglas: reglas([5, 4], [3, 3], [2, 2]),
};

// --- Dama

/** Por qué no conviene una jugada del final, visto solo con las reglas. */
const defecto = (pos: Chess, uci: string): string => {
  const after = play(pos, uci);
  if (after.isStalemate()) return 'Deja al rey rival sin jugadas y sin jaque: ahogado, tablas.';
  if (seLaLlevan(pos, uci)) return 'El rey rival captura tu pieza y ya no puedes ganar.';
  if (mueveRey(pos, uci)) return 'Tu rey llegará más tarde. Ahora hay algo que avanza más.';
  return after.isCheck() ? 'Es jaque, pero no encierra más al rey: la caja no se reduce.' : 'No acerca el mate: ni reduce la caja ni ayuda tu rey.';
};
/** `dama|fen|motivo|opciones`: la primera de las opciones guardadas en orden al azar. Solo una es la mejor. */
const decide = (correctaDe: (pos: Chess, moves: string[], why: string) => string, titulo: string, texto: string, pista: string, porque: Record<string, string>, logra: Record<string, string>, clasifica: (pos: Chess, uci: string) => string): Constructor => ([fen, why, moves], id, notacion) => {
  const pos = load(fen!);
  const options = moves!.split(' ');
  const right = correctaDe(pos, options, why!);
  return {
    id,
    titulo,
    texto,
    vista: { fen: fen!, flechas: options.map((u, i) => flecha(u, i + 1)) },
    accion: { tipo: 'opcion', opciones: options.map((u, i) => ({ id: u, texto: `${i + 1}. ${quoted(pos, u, notacion).replace(/[«»]/g, '')}` })) },
    revisa: ([u]) => (u === right ? { bien: true, texto: porque[why!]!, vista: { fen: fenOf(play(pos, u)), flechas: [], ultima: u } } : { bien: false, clase: play(pos, u!).isStalemate() ? 'calculo-incompleto' : 'mala-evaluacion', ...(play(pos, u!).isStalemate() ? { repasar: 'ahogado' } : {}), texto: defecto(pos, u!) }),
    correcta: [right],
    solucion: { texto: `Lo mejor es ${quoted(pos, right, notacion)}. ${porque[why!]}`, vista: { fen: fenOf(play(pos, right)), flechas: [], ultima: right } },
    pista,
    engano: options.some((u) => play(pos, u).isStalemate()),
    razon: ([u]) => ({
      pregunta: '¿Qué consigue la jugada que elegiste?',
      opciones: Object.entries(logra).map(([key, text]) => ({ id: key, texto: text })),
      correcta: clasifica(pos, u!),
      explica: `${logra[clasifica(pos, u!)]}.`,
    }),
  };
};
const conDama = decide(
  (pos, moves, why) => moves.find((u) => (why === 'mate' ? play(pos, u).isCheckmate() : why === 'rey' ? mueveRey(pos, u) : !mueveRey(pos, u) && !play(pos, u).isStalemate() && !seLaLlevan(pos, u) && caja(play(pos, u), pos.turn) < caja(pos)))!,
  '¿Cuál acerca más el mate?', 'Compara las tres flechas: tamaño de la caja, posición de tu rey y riesgo de ahogar.', 'Revisa primero si alguna ahoga o regala la dama. Después cuenta las casillas que le quedan al rey.',
  { caja: 'La caja queda más pequeña y la dama está a salvo.', rey: 'La caja ya está bien. Hace falta tu rey para apoyar a la dama.', mate: 'Es jaque mate.' },
  { mate: 'Da jaque mate', caja: 'Hace más pequeña la caja', rey: 'Acerca a mi rey para ayudar', ahoga: 'Deja al rey rival sin jugadas y sin jaque', regala: 'Pone la dama donde el rey la captura', nada: 'Nada de eso' },
  (pos, u) => {
    const after = play(pos, u);
    if (after.isCheckmate()) return 'mate';
    if (after.isStalemate()) return 'ahoga';
    if (seLaLlevan(pos, u)) return 'regala';
    if (mueveRey(pos, u)) return distanciaReyes(after) < distanciaReyes(pos) ? 'rey' : 'nada';
    return caja(after, pos.turn) < caja(pos) ? 'caja' : 'nada';
  },
);
const conTorre = decide(
  (pos, moves, why) => moves.find((u) => (why === 'rey' ? mueveRey(pos, u) : !mueveRey(pos, u) && play(pos, u).isCheck() === (why === 'jaque')))!,
  '¿Qué toca ahora?', 'Tienes un jaque, una jugada de rey y una jugada de espera. Elige la que lleva antes al mate.', 'Mira a los dos reyes. ¿Están frente a frente? ¿Llegarán a estarlo si el rival tiene que mover?',
  { jaque: 'El jaque obliga al rey rival a ceder terreno.', rey: 'La torre ya encierra al rey. Tu rey tiene que acercarse para ayudar.', espera: 'La posición ya es buena. El rival tiene que mover y empeora la suya.' },
  { jaque: 'Da jaque para que el rey rival retroceda', rey: 'Mejora el lugar de mi rey', espera: 'Le pasa el turno al rival sin dar jaque' },
  (pos, u) => (mueveRey(pos, u) ? 'rey' : play(pos, u).isCheck() ? 'jaque' : 'espera'),
);

export const mateDama: Leccion = {
  id: 'mate-dama',
  finito: true,
  datos: carga,
  tareas: { dama: conDama, mate, completo },
  pasos: [
    idea('Paso 1', 'Reduce la caja', ['La caja es la zona donde queda encerrado el rey rival. La dama la hace más pequeña desde lejos, sin necesidad de dar jaque.', 'Al ir a d5, la dama le quita una fila y una columna completas al rey.'], { fen: '8/8/5k2/8/8/8/3Q4/K7 w - - 0 1', previa: ['d2d5'] }),
    haz('dama|8/3K4/8/5k2/8/8/6Q1/8 w - - 0 1|caja|g2h3 g2e4 g2e2'),
    idea('Paso 2', 'Deja de encerrar y trae a tu rey', ['Con el rey en la orilla y alguna casilla libre, la dama ya hizo su trabajo. Si sigue apretando, puede ahogarlo.', 'Aquí la dama fue a c7: el rey no tiene jugadas y no está en jaque. Tablas.'], { fen: 'k7/8/8/8/8/8/2Q5/K7 w - - 0 1', previa: ['c2c7'] }),
    haz('dama|6k1/Q7/1K6/8/8/8/8/8 w - - 0 1|rey|a7a8 b6c5 a7f7'),
    idea('Paso 3', 'Mate con apoyo', ['La dama sola no puede dar mate. Con el rey cerca, entra apoyada junto al rey rival o por la orilla.'], { fen: 'k7/8/1K6/8/8/8/8/3Q4 w - - 0 1', previa: ['d1d8'] }),
    haz('mate|=6k1/8/6K1/8/8/8/1Q6/8 w - - 0 1'),
    haz('completo|8/8/8/4k3/8/8/Q7/K7 w - - 0 1|20', 'Mini-partida'),
  ],
  bloques: {
    propia: [deFinales('dama', 'caja'), deFinales('dama', 'mate'), deFinales('dama', 'rey'), deFinales('dama', 'caja'), nuevoCompleto(['Q'], 20)],
    examen: [nuevoCompleto(['Q'], 20), nuevoCompleto(['Q'], 20), nuevoCompleto(['Q'], 20)],
    repaso: [deFinales('dama', 'rey'), nuevoCompleto(['Q'], 20)],
  },
  reglas: reglas([5, 4], [3, 3], [2, 2]),
};

export const mateTorre: Leccion = {
  id: 'mate-torre',
  finito: true,
  datos: carga,
  tareas: { torre: conTorre, mate, completo },
  pasos: [
    idea('Concepto', 'Oposición: reyes frente a frente', ['Hay oposición cuando los reyes quedan frente a frente con una casilla en medio. Tu rey le quita las tres casillas de adelante.', 'Entonces un jaque de torre por su fila lo obliga a retroceder.'], { fen: '8/8/3k4/8/3K4/8/8/7R w - - 0 1', previa: ['h1h6'], destinos: ['c7', 'd7', 'e7'] }),
    haz('mate|=3k4/8/3K4/8/8/8/8/7R w - - 0 1'),
    idea('Concepto', 'La jugada de espera', ['Aquí dar jaque ya no ayuda: los reyes no están en oposición. Mueve la torre por la misma fila, sin cambiar nada.', 'El rival tiene que mover. Si se pone frente a tu rey, llega el jaque.'], { fen: '2k5/7R/3K4/8/8/8/8/8 w - - 0 1', previa: ['h7g7', 'c8d8', 'g7g8'] }),
    haz('torre|4R3/8/8/8/8/2K5/k7/8 w - - 0 1|espera|e8e2 c3d3 e8e1'),
    idea('Método', 'Encierra, acerca, espera, jaque', ['La torre corta el paso con una fila o columna completa. Después el rey se acerca, siempre del lado abierto de la caja.', 'Cuando haya oposición, jaque. Cuando casi la haya y te toque mover, espera. Si el rey ataca la torre, llévala lejos por la misma línea.'], { fen: '8/8/8/3k4/7R/3K4/8/8 b - - 0 1', flechas: [{ desde: 'h4', hasta: 'a4', papel: 'defiende' }] }),
    haz('torre|8/2K5/8/8/1R6/8/3k4/8 w - - 0 1|rey|b4b2 c7d6 b4g4'),
    haz('completo|8/8/8/4k3/8/8/8/R3K3 w - - 0 1|30', 'Mini-partida'),
  ],
  bloques: {
    propia: [deFinales('torre', 'jaque'), deFinales('torre', 'espera'), deFinales('torre', 'rey'), deFinales('torre', 'espera'), nuevoCompleto(['R'], 30)],
    examen: [nuevoCompleto(['R'], 30), nuevoCompleto(['R'], 30), nuevoCompleto(['R'], 30)],
    repaso: [deFinales('torre', 'espera'), nuevoCompleto(['R'], 30)],
  },
  reglas: reglas([5, 4], [3, 3], [2, 2]),
};
