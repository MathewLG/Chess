/** Stockfish nativo, solo para elegir contenido con rapidez. Lo confirma después el Stockfish completo del paquete. */
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { lector, type Engine, type EngineLine } from '../analysis/engine.ts';

export function motorNativo(nodes: () => number, path = process.env.STOCKFISH ?? '/usr/games/stockfish'): Engine {
  const child = spawn(path);
  const send = (s: string) => child.stdin.write(`${s}\n`);
  let onLine: (line: string) => void = () => {};
  createInterface({ input: child.stdout }).on('line', (l) => onLine(l));
  send('setoption name Hash value 128');
  let queue: Promise<unknown> = Promise.resolve();
  const run = (fen: string, lines: number, mateIn?: number) => new Promise<EngineLine[]>((resolve) => {
    const busqueda = lector();
    onLine = (line) => {
      if (line.startsWith('bestmove')) return resolve(busqueda.lineas());
      busqueda.lee(line);
    };
    send(`setoption name MultiPV value ${lines}`);
    send('ucinewgame');
    send(`position fen ${fen}`);
    send(mateIn ? `go mate ${mateIn} nodes 20000000` : `go nodes ${nodes()}`);
  });
  return {
    analyse(fen, lines, mateIn) { const r = queue.then(() => run(fen, lines, mateIn)); queue = r; return r; },
    close: () => child.kill(),
  };
}
