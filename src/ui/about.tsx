import { Page } from './shell.tsx';

/** Lleva a la versión exacta que se está usando. */
const CODIGO = `https://github.com/MathewLG/Chess${import.meta.env.VITE_COMMIT ? `/tree/${import.meta.env.VITE_COMMIT}` : ''}`;

const PARTS: { nombre: string; uso: string; licencia: string; archivo?: string; fuente: string }[] = [
  { nombre: 'Stockfish.js 19.0.2', uso: 'Analiza posiciones y responde en el tablero libre. Binario sin modificar.', licencia: 'GPL-3.0', archivo: 'stockfish', fuente: 'https://github.com/nmrugg/stockfish.js/tree/v19.0.2' },
  { nombre: 'chessops', uso: 'Reglas del ajedrez.', licencia: 'GPL-3.0-or-later', archivo: 'chessops', fuente: 'https://github.com/niklasf/chessops' },
  { nombre: 'chessground', uso: 'Tablero.', licencia: 'GPL-3.0-or-later', archivo: 'chessground', fuente: 'https://github.com/lichess-org/chessground' },
  { nombre: 'Piezas de Colin M. L. Burnett', uso: 'Juego «cburnett», incluido en chessground.', licencia: 'GPL-2.0-or-later, usada como GPL-3.0', archivo: 'chessground', fuente: 'https://github.com/lichess-org/lila/blob/master/COPYING.md' },
  { nombre: 'Ejercicios de Lichess', uso: 'Todos los problemas y las posiciones de práctica, examen y repaso. Cada solución se volvió a comprobar con Stockfish.', licencia: 'CC0', fuente: 'https://database.lichess.org/#puzzles' },
  { nombre: 'Partidas de torneo difundidas por Lichess', uso: 'Posiciones de estrategia, planes y análisis. Cada una dice de qué partida sale; se tomó la posición y se analizó de nuevo.', licencia: 'CC BY-SA 4.0', archivo: 'cc-by-sa-4.0', fuente: 'https://database.lichess.org/#broadcasts' },
  { nombre: 'chess-openings', uso: 'Nombres de las aperturas, traducidos al español para esta app.', licencia: 'CC0', fuente: 'https://github.com/lichess-org/chess-openings' },
  { nombre: 'Partidas históricas', uso: 'Jugadas, jugadores y resultados de los estudios, de «Adivina la jugada» y de las cuentas del explorador. Los comentarios son propios; no se copió ninguno.', licencia: 'Datos de hechos, sin comentarios de terceros', fuente: 'https://github.com/rozim/ChessData' },
  { nombre: 'Atkinson Hyperlegible Next', uso: 'Tipografía del Braille Institute.', licencia: 'OFL-1.1', archivo: 'atkinson-hyperlegible-next', fuente: 'https://github.com/googlefonts/atkinson-hyperlegible-next' },
  { nombre: 'Material Symbols', uso: 'Iconos de Google, sin modificar.', licencia: 'Apache-2.0', archivo: 'material-symbols', fuente: 'https://github.com/google/material-design-icons' },
  { nombre: 'Preact', uso: 'Interfaz.', licencia: 'MIT', archivo: 'preact', fuente: 'https://github.com/preactjs/preact' },
  { nombre: 'ts-fsrs', uso: 'Calcula cuándo toca repasar.', licencia: 'MIT', archivo: 'ts-fsrs', fuente: 'https://github.com/open-spaced-repetition/ts-fsrs' },
  { nombre: 'idb', uso: 'Guarda tu progreso en el dispositivo.', licencia: 'ISC', archivo: 'idb', fuente: 'https://github.com/jakearchibald/idb' },
];

export function About() {
  return (
    <Page titulo="Acerca de" seccion="ajustes" volver={{ href: '#/ajustes', texto: 'Ajustes' }}>
      <p>Maestro es software libre bajo la licencia GPL, versión 3 o posterior, sin garantía. Puedes usarlo, estudiarlo, modificarlo y compartirlo.</p>
      <p class="enlaces">
        <a href="/licencias/maestro-gpl-3.0.txt">Leer la licencia</a>
        <a href={CODIGO}>Código fuente</a>
      </p>
      <h2>Con qué está hecho</h2>
      <dl class="grupo definiciones">
        {PARTS.map((p) => (
          <div key={p.nombre}>
            <dt>{p.nombre}</dt>
            <dd>
              {p.uso} {p.licencia}.
              <span class="enlaces">
                {p.archivo && <a href={`/licencias/${p.archivo}.txt`} aria-label={`Licencia de ${p.nombre}`}>Licencia</a>}
                <a href={p.fuente} aria-label={`Fuente de ${p.nombre}`}>Fuente</a>
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </Page>
  );
}
