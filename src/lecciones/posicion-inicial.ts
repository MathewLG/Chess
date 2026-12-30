import { makeBoardFen, parseBoardFen } from 'chessops/fen';
import type { Role } from 'chessops/types';
import { parseSquare } from 'chessops/util';
import { capitalize, roleName } from '../rules/names.ts';
import { elige, entre, intenta, revuelve, SQUARES } from '../tareas/azar.ts';
import { conArticulo } from '../tareas/generadores/mover.ts';
import type { Azar, Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import type { Leccion } from './types.ts';

const INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
const COMPLETA = `${INICIO} w KQkq - 0 1`;
const inicial = () => parseBoardFen(INICIO).unwrap();
const ROLES: Role[] = ['king', 'queen', 'rook', 'bishop', 'knight', 'pawn'];
const OCUPADAS = SQUARES.filter((s) => /[1278]/.test(s));
const lado = (view: string | undefined) => (view === 'n' ? 'black' as const : 'white' as const);
const desde = (view: string | undefined) => (view === 'n' ? 'Ahora ves el tablero desde el lado de las negras.' : 'Ves el tablero desde el lado de las blancas.');

/** `falta|casillas|casilla|b/n`: decir qué pieza va en la casilla marcada. */
const falta: Constructor = ([gone, square, view], id) => {
  const board = inicial();
  const { role, color } = board.get(parseSquare(square!)!)!;
  for (const s of gone!.split(',')) board.take(parseSquare(s)!);
  const why: Record<Role, string> = {
    king: 'El rey va en medio, junto a la dama, en la casilla que ella deja libre.',
    queen: `La dama va en la casilla de su color: la ${color === 'white' ? 'blanca en clara, d1' : 'negra en oscura, d8'}.`,
    rook: 'Las torres van en las esquinas.', knight: 'Los caballos van junto a las torres.', bishop: 'Los alfiles van junto a la pareja del centro.', pawn: 'Los peones llenan la fila de enfrente.',
  };
  return {
    id,
    titulo: '¿Qué pieza va en la casilla marcada?',
    texto: `${desde(view)} ${gone!.includes(',') ? 'Faltan varias piezas.' : 'Falta una pieza.'}`,
    vista: { fen: `${makeBoardFen(board)} w - - 0 1`, orientacion: lado(view), foco: square },
    accion: { tipo: 'opcion', opciones: ROLES.map((r) => ({ id: r, texto: capitalize(roleName(r)) })) },
    revisa: ([r]) => (r === role ? { bien: true, texto: why[role], vista: { fen: COMPLETA } }
      : { bien: false, clase: 'regla', texto: role === 'king' || role === 'queen' ? 'Fíjate en el color de la casilla: la dama va en la de su color.' : 'Recuerda el orden desde la orilla: torre, caballo, alfil. Los peones van enfrente.' }),
    correcta: [role],
    solucion: { texto: `Va ${conArticulo(role)}. ${why[role]}`, vista: { fen: COMPLETA } },
    pista: 'Desde la orilla hacia el centro: torre, caballo, alfil.',
  };
};

/** `cambio|a|b|b/n`: tocar las dos piezas que están intercambiadas. */
const cambio: Constructor = ([a, b, view], id) => {
  const board = inicial();
  const [pa, pb] = [board.get(parseSquare(a!)!)!, board.get(parseSquare(b!)!)!];
  board.set(parseSquare(a!)!, pb);
  board.set(parseSquare(b!)!, pa);
  const names = `${conArticulo(pa.role)} y ${conArticulo(pb.role)}`;
  const text = `Estaban cambiadas ${names}: ${conArticulo(pa.role)} va en ${a} y ${conArticulo(pb.role)} en ${b}.`;
  return {
    id,
    titulo: 'Dos piezas están cambiadas de lugar',
    texto: `${desde(view)} Marca las dos.`,
    vista: { fen: `${makeBoardFen(board)} w - - 0 1`, orientacion: lado(view) },
    accion: { tipo: 'casillas', varias: true },
    revisa: (r) => {
      const extra = r.filter((s) => s !== a && s !== b);
      if (r.length === 2 && extra.length === 0) return { bien: true, texto: text, vista: { fen: COMPLETA } };
      return { bien: false, clase: 'regla', sobran: extra, texto: extra.length > 0 ? 'Las que tienen cruz están bien colocadas. Compara un bando con el otro: deben quedar frente a frente.' : 'Falta la otra pieza del cambio.' };
    },
    correcta: [a!, b!],
    solucion: { texto: text, vista: { foco: a, destinos: [b!] } },
    pista: 'Las piezas iguales de los dos bandos quedan en la misma columna.',
  };
};

const nuevaFalta = (view: 'b' | 'n', set: (s: string) => boolean = () => true): Ranura => intenta((azar: Azar) => {
  const square = elige(azar, OCUPADAS.filter(set));
  const gone = [square, ...revuelve(azar, OCUPADAS.filter((s) => s !== square)).slice(0, entre(azar, 1, 4))].sort();
  return `falta|${gone.join(',')}|${square}|${view}`;
});
const nuevoCambio = (view: 'b' | 'n'): Ranura => intenta((azar: Azar) => {
  const [a, b] = revuelve(azar, OCUPADAS) as [string, string];
  const board = inicial();
  const [pa, pb] = [board.get(parseSquare(a)!)!, board.get(parseSquare(b)!)!];
  return pa.role !== pb.role && pa.color === pb.color ? `cambio|${[a, b].sort().join('|')}|${view}` : undefined;
});
const central = (s: string) => /[de][18]/.test(s);
const atras = (s: string) => /[18]/.test(s) && !central(s);

export const posicionInicial: Leccion = {
  id: 'posicion-inicial',
  tareas: { falta, cambio },
  pasos: [
    idea('Concepto', 'Así empieza toda partida', ['Cada bando tiene 16 piezas: un rey, una dama, dos torres, dos alfiles, dos caballos y ocho peones. Este orden se llama posición inicial.', 'Los peones ocupan la fila de enfrente. Atrás, desde la orilla hacia el centro: torre, caballo y alfil.'], { fen: COMPLETA }),
    haz('falta|b1|b1|b'),
    idea('Concepto', 'La dama, en su color', ['En el centro van la dama y el rey. Para no confundirlos: la dama blanca va en casilla clara, d1, y la negra en casilla oscura, d8.', 'Así las dos damas quedan frente a frente, y los reyes también.'], { fen: COMPLETA, flechas: [{ desde: 'd1', hasta: 'd8', papel: 'defiende' }, { desde: 'e1', hasta: 'e8', papel: 'defiende' }] }),
    haz('cambio|d1|e1|b'),
    idea('Contraste', 'Visto desde el otro lado', ['Quien juega con negras ve el tablero así. La columna h queda a la izquierda y la casilla de abajo a la derecha sigue siendo clara.', 'Desde aquí la dama está a la derecha del rey. La regla del color no cambia: dama negra en casilla oscura.'], { fen: COMPLETA, orientacion: 'black' }),
    haz('falta|d8,e8|d8|n'),
    idea('Ejemplo', 'Las primeras jugadas', ['Al empezar, casi todo está encerrado. Solo se mueven los peones y los caballos, que saltan.', 'El caballo de g1 puede ir a f3 o a h3.'], { fen: COMPLETA, foco: 'g1', destinos: ['f3', 'h3'] }),
    haz('cambio|b8|c8|n'),
  ],
  bloques: {
    propia: [nuevaFalta('b', atras), nuevoCambio('b'), nuevaFalta('n', central), nuevoCambio('n'), nuevaFalta('b', central)],
    examen: [nuevoCambio('n'), nuevaFalta('b', central), nuevoCambio('b'), nuevaFalta('n', central), nuevaFalta('n', atras)],
    repaso: [nuevoCambio('n'), nuevaFalta('b', central), nuevaFalta('n', atras)],
  },
  reglas: reglas([5, 4], [5, 4], [3, 2]),
};
