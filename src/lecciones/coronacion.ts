import { makeSquare, parseSquare } from 'chessops/util';
import { capitalize, pieceAt } from '../rules/names.ts';
import { load, playQuiet, reyLimita } from '../rules/position.ts';
import { arma, distancia, elige, entre, FILES, intenta, reparte } from '../tareas/azar.ts';
import { camino } from '../tareas/generadores/mover.ts';
import type { Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import type { Leccion } from './types.ts';

const ultima = (s: string) => /[18]/.test(s);

/** Camino más corto hasta coronar entre todos los peones del bando que juega. */
function mejor(fen: string): string[] | undefined {
  const pos = load(fen);
  const paths = [...pos.board.pieces(pos.turn, 'pawn')].map((s) => camino(pos, makeSquare(s), ultima)).filter((p) => p !== undefined);
  return paths.sort((a, b) => a.length - b.length)[0];
}

/** `corona|fen`: coronar en el menor número de jugadas y elegir dama. */
const corona: Constructor = ([fen], id) => {
  const pos = load(fen!);
  const best = mejor(fen!)!;
  const n = best.length;
  const own = pieceAt(pos, best[0]!.slice(0, 2), 'casillas');
  return {
    id,
    titulo: n === 1 ? 'Corona en una jugada' : `Corona en ${n} jugadas`,
    texto: `Juegan las ${pos.turn === 'white' ? 'blancas, hacia arriba' : 'negras, hacia abajo'}. El rival no mueve. Al coronar, elige la pieza que alcanza más casillas.`,
    vista: { fen: fen! },
    accion: { tipo: 'ruta', jugadas: n, llego: (moves) => moves.at(-1)!.length === 5 },
    revisa: (r) => {
      const last = r.at(-1)!;
      if (last.length !== 5) return { bien: false, clase: 'candidata-omitida', repasar: 'peon', texto: 'No alcanzó. Si el camino recto está cerrado, busca una captura en diagonal.' };
      if (last[4] !== 'q') return { bien: false, clase: 'mala-evaluacion', texto: 'Coronaste, pero esa pieza alcanza menos casillas que la dama. Casi siempre conviene la dama.' };
      return { bien: true, texto: `El peón se convirtió en dama en ${last.slice(2, 4)}. Podrías tener dos o más damas a la vez.` };
    },
    correcta: best,
    solucion: { texto: `${capitalize(own)} corona en ${best.at(-1)!.slice(2, 4)}.`, vista: { flechas: best.map((u, i) => ({ desde: u.slice(0, 2), hasta: u.slice(2, 4), papel: 'ataca' as const, ...(n > 1 ? { numero: i + 1 } : {}) })) } },
    pista: `Fíjate en ${own}.`,
  };
};

const nueva = (jugadas: number, conCaptura: boolean): Ranura => intenta((azar) => {
  const turn = elige(azar, ['w', 'b'] as const);
  const [mine, theirs] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const up = turn === 'w' ? 1 : -1;
  const f = entre(azar, 0, 7);
  const goal = turn === 'w' ? 8 : 1;
  const start = goal - up * jugadas;
  const pieces: Record<string, string> = { [`${FILES[f]}${start}`]: mine('p') };
  // Con captura: una pieza cierra el camino recto y otra se puede capturar al lado.
  if (conCaptura) {
    const at = entre(azar, 1, jugadas);
    const side = elige(azar, [-1, 1].filter((d) => FILES[f + d]));
    const letter = (row: number) => theirs(elige(azar, /[18]/.test(String(row)) ? ['r', 'n', 'b'] : ['r', 'n', 'b', 'p']));
    const row = start + up * at;
    pieces[`${FILES[f]}${row}`] = letter(row);
    pieces[`${FILES[f + side]}${row}`] = letter(row);
  }
  // Un segundo peón más lejano, para que haya que comparar.
  const other = entre(azar, 0, 7);
  if (Math.abs(other - f) > 2) pieces[`${FILES[other]}${start - up}`] ??= mine('p');
  const full = reparte(azar, [mine('k'), theirs('k')], pieces);
  const kings = Object.keys(full).filter((s) => full[s]!.toLowerCase() === 'k');
  if (distancia(kings[0]!, kings[1]!) < 3) return undefined;
  const fen = arma(full, turn);
  if (!fen || reyLimita(load(fen))) return undefined;
  const best = mejor(fen);
  if (best?.length !== jugadas) return undefined;
  if (best.some((u) => u[0] !== u[2]) !== conCaptura) return undefined;
  // Coronar no debe tocar al rey rival: eso se enseña en la lección siguiente.
  let pos = load(fen);
  for (const uci of best) {
    pos = playQuiet(pos, uci);
    const view = pos.clone();
    view.turn = turn === 'w' ? 'black' : 'white';
    if (view.isCheck() || reyLimita(pos)) return undefined;
  }
  return pos.board.get(parseSquare(best.at(-1)!.slice(2, 4))!) ? `corona|${fen}` : undefined;
}, 5000);

export const coronacion: Leccion = {
  id: 'coronacion',
  tareas: { corona },
  pasos: [
    idea('Concepto', 'El premio del peón', ['El peón no retrocede, pero si llega a la última fila se convierte en otra pieza de su bando: dama, torre, alfil o caballo. Eso es coronar.', 'Ocurre en la misma jugada. Mira al peón convertirse en dama.'], { fen: '8/4P3/7k/8/8/8/8/K7 w - - 0 1', previa: ['e7e8q'] }),
    haz('corona|8/2P5/7k/8/8/8/8/K7 w - - 0 1'),
    idea('Concepto', 'Casi siempre, dama', ['Se elige dama porque alcanza más casillas. No importa si la tuya sigue en el tablero: puedes tener dos o más.', 'Las blancas ya tienen una dama y coronaron otra.'], { fen: '8/1P5k/8/8/8/8/3Q4/K7 w - - 0 1', previa: ['b7b8q'] }),
    haz('corona|8/8/8/8/k7/8/5p2/3K4 b - - 0 1'),
    idea('Contraste', 'También se corona capturando', ['Si el camino recto está cerrado, el peón puede entrar en diagonal con una captura.', 'Este peón de c7 puede avanzar a c8 o capturar en d8. En los dos casos corona.'], { fen: '3r4/2P5/7k/8/8/8/8/K7 w - - 0 1', foco: 'c7', destinos: ['c8', 'd8'] }),
    haz('corona|3rb3/4P3/7k/8/8/8/8/K7 w - - 0 1'),
  ],
  bloques: {
    propia: [nueva(1, false), nueva(2, true), nueva(1, true), nueva(3, false), nueva(2, true)],
    examen: [nueva(1, true), nueva(2, false), nueva(2, true), nueva(3, true), nueva(1, true)],
    repaso: [nueva(2, true), nueva(1, true), nueva(3, true)],
  },
  reglas: reglas([5, 4], [5, 4], [3, 2]),
};
