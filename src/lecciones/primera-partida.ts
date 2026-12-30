import { load } from '../rules/position.ts';
import { arma, entre, FILES, intenta, revuelve } from '../tareas/azar.ts';
import type { Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import { final, nuevoFinal } from './finales.ts';
import type { Leccion } from './types.ts';

const INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** `peones|fen`: dama contra peones. */
const peones: Constructor = ([fen], id) => ({
  id,
  titulo: 'Dama contra peones',
  texto: 'Captura todos los peones negros antes de que uno corone.',
  vista: { fen: fen! },
  accion: { tipo: 'partida', meta: { bando: 'white', gana: 'captura-peones', nivel: 2 } },
  revisa: ([r]) => (r === 'ganada' ? { bien: true, texto: 'No quedó ningún peón.' } : { bien: false, clase: 'calculo-incompleto', texto: 'Empieza por el peón más adelantado y busca jugadas de dama que ataquen a dos a la vez.' }),
  correcta: ['ganada'],
  solucion: { texto: 'La dama controla de lejos: primero el peón más cercano a coronar. No la pongas en diagonal delante de un peón.' },
});

/** `completa|bando|n`: una partida entera contra el nivel más bajo. `n` distingue una de otra. */
const completa: Constructor = ([side], id) => ({
  id,
  titulo: 'Tu primera partida completa',
  texto: 'Juega hasta el final. El resultado no importa: lo que cuenta es terminarla y reconocer cómo acabó.',
  vista: { fen: INICIAL },
  accion: { tipo: 'partida', meta: { bando: side === 'n' ? 'black' : 'white', gana: 'terminar', nivel: 1 } },
  revisa: ([r]) => (r === 'ganada' ? { bien: true, texto: 'Jugaste una partida completa y reconociste su final.' } : { bien: false, clase: 'regla', repasar: 'otras-tablas', texto: 'Hace falta terminar una partida y reconocer cómo acabó.' }),
  correcta: ['ganada'],
  solucion: { texto: 'Una partida acaba con jaque mate, con tablas o porque alguien abandona.' },
});

const nuevaPeones: Ranura = intenta((azar) => {
  const pieces: Record<string, string> = { e1: 'K', d1: 'Q', e8: 'k' };
  for (const f of revuelve(azar, [...FILES]).slice(0, entre(azar, 4, 5))) pieces[`${f}7`] = 'p';
  const fen = arma(pieces, 'w');
  return fen && !load(fen).isCheck() ? `peones|${fen}` : undefined;
});
const nuevaCompleta: Ranura = (azar) => `completa|b|${entre(azar, 1, 1_000_000)}`;

export const primeraPartida: Leccion = {
  id: 'primera-partida',
  tareas: { peones, completa, final },
  pasos: [
    idea('Concepto', 'Todo junto: una partida', ['Ya conoces todas las reglas. Gana quien da jaque mate. También se gana si el rival decide abandonar, y a veces hay tablas.', 'Esta partida duró tres jugadas: el rey negro salió demasiado pronto y recibió mate.'], { fen: INICIAL, previa: ['e2e4', 'e7e5', 'd1h5', 'e8e7', 'h5e5'] }),
    haz('final|r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 1||6'),
    idea('Concepto', 'Tres pasos en cada turno', ['Primero, mira qué hizo el rival con su última jugada. Segundo, revisa si tu rey está en jaque. Tercero, elige.', 'Más piezas no significa victoria: solo gana el jaque mate. Por ahora no se trata de jugar bien, sino de jugar completo.'], { fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 1', ultima: 'd1h5' }),
    haz('peones|4k3/p1pp2p1/8/8/8/8/8/3QK3 w - - 0 1', 'Mini-partida'),
  ],
  bloques: {
    propia: [nuevoFinal('mate', '6'), nuevoFinal('ahogado', '6'), nuevaPeones],
    examen: [nuevaCompleta],
    repaso: [nuevoFinal('ahogado', '6'), nuevoFinal('mate', '6'), nuevaPeones],
  },
  reglas: reglas([3, 2], [1, 1], [3, 2]),
};
