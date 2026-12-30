/**
 * Repertorio propio, corto y conectado con estructuras que el curso explica.
 * Las jugadas son teoría pública; las ideas están escritas para esta app. `scripts/genera-repertorio.ts` comprueba cada una con Stockfish.
 */
export interface Apertura {
  id: string;
  nombre: string;
  bando: 'white' | 'black';
  /** Jugadas en notación inglesa, que es la que leen las librerías. */
  jugadas: string;
  /** Plan al terminar la línea. */
  plan: string;
}
export const REPERTORIO: Apertura[] = [
  { id: 'italiana', nombre: 'Italiana', bando: 'white', jugadas: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1', plan: 'Con el centro apoyado, prepara el avance del peón de dama cuando convenga.' },
  { id: 'dos-caballos', nombre: 'Italiana con dos caballos', bando: 'white', jugadas: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3', plan: 'Mismo plan que en la italiana: centro firme, rey a salvo y avance del peón de dama.' },
  { id: 'petrov', nombre: 'Petrov', bando: 'white', jugadas: 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O', plan: 'El caballo negro está adelantado: presiónalo con torre y peón.' },
  { id: 'philidor', nombre: 'Respuesta con el peón de dama en apoyo', bando: 'white', jugadas: 'e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7', plan: 'Tu peón central está más adelantado que los suyos. Saca las piezas que faltan y sostenlo.' },
  { id: 'alapin', nombre: 'Siciliana con peón de apoyo', bando: 'white', jugadas: 'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4', plan: 'Tu peón avanzado le quita casillas al rival. Desarrolla rápido antes de que lo ataque.' },
  { id: 'alapin-dama', nombre: 'Siciliana con dama al centro', bando: 'white', jugadas: 'e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3', plan: 'La dama negra salió temprano: gana tiempos desarrollando.' },
  { id: 'francesa', nombre: 'Francesa', bando: 'white', jugadas: 'e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O', plan: 'La posición es simétrica. Lleva una torre a la columna de rey, que quedó sin peones.' },
  { id: 'caro', nombre: 'Caro-Kann', bando: 'white', jugadas: 'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4', plan: 'Controla la casilla de avance de los peones negros y lleva un caballo al centro.' },
  { id: 'escandinava', nombre: 'Escandinava', bando: 'white', jugadas: 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3', plan: 'Ganaste un tiempo atacando a la dama. Aprovéchalo con desarrollo.' },
  { id: 'n-italiana', nombre: 'Contra la italiana', bando: 'black', jugadas: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O', plan: 'Posición pareja: rey a salvo y presión sobre el centro.' },
  { id: 'n-espanola', nombre: 'Contra la española', bando: 'black', jugadas: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6', plan: 'Defiende el peón central, enroca y luego avanza peones en el lado de dama.' },
  { id: 'n-escocesa', nombre: 'Contra la escocesa', bando: 'black', jugadas: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3 d5', plan: 'Disputa el centro de inmediato: tus piezas salen rápido.' },
  { id: 'n-viena', nombre: 'Contra la vienesa', bando: 'black', jugadas: 'e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bb4', plan: 'Desarrollo sencillo y presión al caballo que sostiene el centro.' },
  { id: 'n-dama', nombre: 'Contra la dama temprana', bando: 'black', jugadas: 'e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6', plan: 'Desarrolla mientras la dama rival busca dónde quedarse.' },
  { id: 'n-gambito', nombre: 'Gambito de dama declinado', bando: 'black', jugadas: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6', plan: 'Posición sólida. El alfil de dama es tu pieza difícil: búscale una salida.' },
  { id: 'n-cambio', nombre: 'Gambito de dama con cambio de peones', bando: 'black', jugadas: 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Nbd7', plan: 'Las blancas buscan el lado de dama. Tú buscas la casilla central que dejan sus peones y el lado de rey.' },
  { id: 'n-londres', nombre: 'Contra el sistema Londres', bando: 'black', jugadas: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nf3 Qb6', plan: 'Ataca el centro con el peón y presiona el lado que dejó el alfil.' },
  { id: 'n-inglesa', nombre: 'Contra la inglesa', bando: 'black', jugadas: 'c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6', plan: 'Tu peón central está adelantado y tus caballos ya salieron. Termina el desarrollo y enroca.' },
  { id: 'n-reti', nombre: 'Contra un inicio con caballo', bando: 'black', jugadas: 'Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O', plan: 'Ocupa el centro con peones y saca tus piezas detrás.' },
];
