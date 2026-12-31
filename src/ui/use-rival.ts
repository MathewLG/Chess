import { useEffect, useRef, useState } from 'preact/hooks';
import { startEngine, type BrowserEngine } from '../analysis/browser-engine.ts';
import { chooseMove, siguientePastor } from '../analysis/rival.ts';
import { fenOf, legalMoves, load, play } from '../rules/position.ts';

export type RivalStatus = 'cargando' | 'lista' | 'pensando' | 'error';
const MIN_PAUSE = 450;

/** Partida contra Stockfish desde cualquier posición. `stop` dice si la partida ya terminó. */
export function useRival(start: string, side: 'white' | 'black', nivel: number, stop: (moves: string[]) => boolean, initial: string[] = [], apertura?: 'pastor') {
  const [moves, setMoves] = useState(initial);
  const [status, setStatus] = useState<RivalStatus>('cargando');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const engine = useRef<BrowserEngine | undefined>(undefined);
  const positions = [load(start)];
  for (const uci of moves) positions.push(play(positions.at(-1)!, uci));
  const pos = positions.at(-1)!;
  const over = stop(moves);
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

  // El rival contesta cuando le toca, también al abrir una posición donde empieza él.
  const waiting = status === 'lista' && !mine && !over;
  useEffect(() => {
    if (!waiting) return;
    setStatus('pensando');
    const planned = apertura && siguientePastor(pos);
    const pause = new Promise((done) => setTimeout(done, MIN_PAUSE));
    const count = nivel === 6 ? 1 : legalMoves(pos).length;
    const current = engine.current!;
    Promise.all([current.analyse(fenOf(pos), count, 300), pause]).then(
      ([lines]) => {
        if (engine.current !== current) return;
        setMoves((list) => [...list, planned ?? chooseMove(lines, nivel, Math.random)]);
        setStatus('lista');
      },
      (reason: Error) => {
        setError(reason.message);
        setStatus('error');
      },
    );
  }, [waiting]);

  return {
    moves, positions, pos, status, error, over, mine,
    canMove: status === 'lista' && mine && !over,
    move: (uci: string) => setMoves((list) => [...list, uci]),
    undo: (n: number) => setMoves((list) => list.slice(0, -n)),
    reset: () => setMoves(initial),
    retry: () => setAttempt((n) => n + 1),
  };
}
