import { createRequire } from 'node:module';
import { parseInfo, type Engine, type EngineLine } from '../analysis/engine.ts';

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
      const found = new Map<number, EngineLine>();
      onLine = (line) => {
        if (line.startsWith('bestmove')) return resolve([...found.entries()].sort((a, b) => a[0] - b[0]).map(([, r]) => r));
        const info = parseInfo(line);
        if (info) found.set(info.rank, info.result);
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
