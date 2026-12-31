import { makeFen } from 'chessops/fen';
import { useEffect, useRef, useState } from 'preact/hooks';
import { startEngine, type BrowserEngine } from '../analysis/browser-engine.ts';
import { san } from '../rules/names.ts';
import { load, material, play } from '../rules/position.ts';
import { ventaja } from '../analysis/calidad.ts';
import { Board } from './board.tsx';
import { BarraEvaluacion, Nota, useEvaluacion } from './evaluacion.tsx';
import { Dialog } from './parts.tsx';
import { useStore } from './store.ts';

/** Tablero libre contra Stockfish, a partir de la posición de un ejercicio. No cuenta para aprobar. */
export function Explore({ fen: start, onClose }: { fen: string; onClose: () => void }) {
  const { notation } = useStore();
  const side = load(start).turn;
  const [moves, setMoves] = useState<string[]>([]);
  const [status, setStatus] = useState<'cargando' | 'lista' | 'pensando' | 'error'>('cargando');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const engine = useRef<BrowserEngine | undefined>(undefined);

  const positions = [load(start)];
  const notes = moves.map((uci) => {
    const before = positions.at(-1)!;
    positions.push(play(before, uci));
    return san(before, uci, notation);
  });
  const pos = positions.at(-1)!;
  const mine = pos.turn === side;

  useEffect(() => {
    let alive = true;
    setStatus('cargando');
    startEngine().then(
      (ready) => {
        if (!alive) return ready.close();
        engine.current = ready;
        setStatus('lista');
      },
      (reason: Error) => {
        if (!alive) return;
        setError(reason.message);
        setStatus('error');
      },
    );
    return () => {
      alive = false;
      engine.current?.close();
      engine.current = undefined;
    };
  }, [attempt]);

  const move = async (uci: string) => {
    const next = play(pos, uci);
    setMoves([...moves, uci]);
    if (next.isEnd()) return;
    setStatus('pensando');
    try {
      const [reply] = await engine.current!.analyse(makeFen(next.toSetup()));
      setMoves([...moves, uci, reply!.move]);
      setStatus('lista');
    } catch (reason) {
      setMoves(moves);
      setError((reason as Error).message);
      setStatus('error');
    }
  };

  const live = useEvaluacion(positions, moves, true);
  const own = moves.length - (mine ? 2 : 1);
  const grade = own >= 0 ? live.calidad(own) : undefined;
  const balance = (position: typeof pos) => material(position, side) - material(position, side === 'white' ? 'black' : 'white');
  const change = balance(pos) - balance(positions[0]!);
  const ended = pos.isEnd();
  const message = ended ? (pos.isCheckmate() ? 'Jaque mate.' : 'La partida terminó en tablas.')
    : status === 'cargando' ? 'Cargando Stockfish. La primera vez descarga 1.8 MB.'
    : status === 'pensando' ? 'Stockfish está pensando su respuesta.'
    : status === 'error' ? `${error} Puedes cerrar y seguir con la lección, o volver a intentarlo.`
    : 'Te toca. Stockfish, un programa de ajedrez, contesta. Juega lo que quieras comprobar.';

  return (
    <Dialog titulo="Probar contra la computadora" onClose={onClose}>
      <div class="tablero-con-barra">
      <BarraEvaluacion valor={live.valor} abajo={side} />
      <Board
        fen={makeFen(pos.toSetup())}
        etiqueta="Tablero libre contra Stockfish"
        orientacion={side}
        ultima={moves.at(-1)}
        {...(status === 'lista' && mine && !ended ? { onMove: move } : {})}
      />
      </div>
      <div aria-live="polite">
        <p>{message}</p>
        <p class="renglon-evaluacion">{live.valor === undefined ? 'Calculando quién va mejor.' : `${ventaja(live.valor)}.`}{grade && <span>Tu jugada: <Nota calidad={grade} /></span>}</p>
        {notes.length > 0 && <p>Jugadas: {notes.join(notation === 'palabras' || notation === 'casillas' ? '; ' : ', ')}. Puntos ganados o perdidos: {change > 0 ? `+${change}` : change}.</p>}
      </div>
      <div class="acciones">
        {status === 'error' && <button type="button" class="principal" onClick={() => setAttempt(attempt + 1)}>Cargar Stockfish otra vez</button>}
        {moves.length > 0 && status !== 'pensando' && <button type="button" class="secundario" onClick={() => setMoves([])}>Regresar a la posición inicial</button>}
      </div>
    </Dialog>
  );
}
