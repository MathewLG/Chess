import { bases } from '../content/bases.ts';
import { legalMoves, load } from '../rules/position.ts';
import { Board } from './board.tsx';
import { Message } from './block.tsx';

const destinations = (fen: string, from: string) => legalMoves(load(fen)).filter((m) => m.startsWith(from)).map((m) => m.slice(2, 4));

/** Resumen de lo que la lección da por sabido, para quien nunca ha jugado. */
export function Basics() {
  return (
    <Message titulo="Lo básico antes de empezar">
      <p>Es un resumen para consultar, no una lección: aquí no hay ejercicios. Puedes volver cuando quieras desde el inicio.</p>
      {bases.map((b) => (
        <section class="base" key={b.id}>
          <h2>{b.titulo}</h2>
          {b.parrafos.map((text) => <p key={text}>{text}</p>)}
          {b.tablero && (
            <figure>
              <Board fen={b.tablero.fen} etiqueta={b.tablero.texto} foco={b.tablero.desde} destinos={b.tablero.desde ? destinations(b.tablero.fen, b.tablero.desde) : []} />
              <figcaption>{b.tablero.texto}</figcaption>
            </figure>
          )}
        </section>
      ))}
      <a class="principal" href="#/inicio">Volver al inicio</a>
    </Message>
  );
}
