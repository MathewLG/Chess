import type { Example } from '../curriculum/types.ts';

/** Posición didáctica con afirmaciones que el validador comprueba antes de publicar. */
export interface LessonPosition extends Example {
  fen: string;
}

/**
 * Lección «Capturar lo que está colgado». Los textos no afirman nada que no esté en `afirma`
 * o que la app no calcule con las reglas al mostrarlo.
 */
export const leccion = {
  intento: {
    fen: 'r4rk1/pp3ppp/1np5/3p4/6b1/2N5/PPP1BPPP/R4RK1 w - - 0 1',
    texto: 'El alfil de g4 está colgado. El peón de d5 está atacado, pero lo defienden dos piezas.',
    afirma: [
      { tipo: 'atacantes', casilla: 'g4', de: 'blancas', n: 1 },
      { tipo: 'atacantes', casilla: 'g4', de: 'negras', n: 0 },
      { tipo: 'atacantes', casilla: 'd5', de: 'blancas', n: 1 },
      { tipo: 'atacantes', casilla: 'd5', de: 'negras', n: 2 },
      { tipo: 'mejor-unica', jugada: 'e2g4' },
    ],
  },
  ejemplo: {
    fen: 'r3k2r/ppp2ppp/2n5/3b4/8/2N2N2/PPP2PPP/R3K2R w KQkq - 0 1',
    texto: 'El alfil de d5 no tiene defensa. El caballo de c3 lo captura gratis.',
    afirma: [
      { tipo: 'atacantes', casilla: 'c6', de: 'blancas', n: 0 },
      { tipo: 'atacantes', casilla: 'd5', de: 'blancas', n: 1 },
      { tipo: 'atacantes', casilla: 'd5', de: 'negras', n: 0 },
      { tipo: 'mejor-unica', jugada: 'c3d5' },
    ],
  },
  contrasteGratis: {
    fen: '5rk1/ppp2ppp/8/4n3/8/2N5/PPP2PPP/4R1K1 w - - 0 1',
    texto: 'El caballo de e5 está colgado.',
    afirma: [
      { tipo: 'atacantes', casilla: 'e5', de: 'negras', n: 0 },
      { tipo: 'mejor-unica', jugada: 'e1e5' },
      { tipo: 'linea', jugadas: ['e1e5'], balance: 3 },
    ],
  },
  contrasteTrampa: {
    fen: '5rk1/ppp2ppp/3p4/4n3/8/2N5/PPP2PPP/4R1K1 w - - 0 1',
    texto: 'El peón de d6 defiende al caballo. Capturarlo con la torre pierde material.',
    afirma: [
      { tipo: 'atacantes', casilla: 'e5', de: 'negras', n: 1 },
      { tipo: 'linea', jugadas: ['e1e5', 'd6e5'], balance: -2 },
    ],
  },
} satisfies Record<string, LessonPosition>;
