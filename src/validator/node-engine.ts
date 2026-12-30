import { createRequire } from 'node:module';
import { lector, type Engine, type EngineLine } from '../analysis/engine.ts';

interface Stockfish {
  processCommand(command: string): void;
  terminate(): void;
}
type Load = (flavor: string, onMessage: (line: string) => void) => Stockfish;

const NODES = 1_000_000;

/** Stockfish en Node, solo para validar contenido durante el desarrollo. */
export function createNodeEngine(flavor: 'lite-single' | 'single' = 'lite-single', budget: number | (() => number) = NODES): Engine {
  const load = createRequire(import.meta.url)('stockfish') as Load;
  let onLine: (line: string) => void = () => {};
  const engine = load(flavor, (line) => onLine(line));
  let queue: Promise<unknown> = Promise.resolve();

  const run = (fen: string, lines: number, mateIn?: number) =>
    new Promise<EngineLine[]>((resolve) => {
      const busqueda = lector();
      onLine = (line) => {
        if (line.startsWith('bestmove')) return resolve(busqueda.lineas());
        busqueda.lee(line);
      };
      engine.processCommand('ucinewgame');
      engine.processCommand(`setoption name MultiPV value ${lines}`);
      engine.processCommand(`position fen ${fen}`);
      engine.processCommand(mateIn ? `go mate ${mateIn} nodes ${NODES * 20}` : `go nodes ${typeof budget === 'number' ? budget : budget()}`);
    });

  return {
    analyse(fen, lines, mateIn) {
      const result = queue.then(() => run(fen, lines, mateIn));
      queue = result;
      return result;
    },
    close: () => engine.terminate(),
  };
}
