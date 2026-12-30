import { parseInfo, type EngineLine } from './engine.ts';

const URL_MOTOR = '/motor/stockfish-19-lite-single.js';
const START_TIMEOUT = 30_000;
const THINK_MS = 400;

export interface BrowserEngine {
  /** Las mejores jugadas para quien tiene el turno, de mejor a peor. Una llamada a la vez. */
  analyse(fen: string, lines?: number, ms?: number): Promise<EngineLine[]>;
  close(): void;
}

/** Arranca Stockfish en un Web Worker. Falla si no responde a tiempo. */
export function startEngine(): Promise<BrowserEngine> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(URL_MOTOR);
    let onLine: (line: string) => void = () => {};
    let onFail: (error: Error) => void = reject;
    const timer = setTimeout(() => fail('Stockfish tardó demasiado en cargar.'), START_TIMEOUT);
    const fail = (message: string) => {
      clearTimeout(timer);
      worker.terminate();
      onFail(new Error(message));
    };
    worker.onerror = () => fail('No se pudo cargar Stockfish.');
    worker.onmessage = (event) => onLine(String(event.data));
    onLine = (line) => {
      if (line === 'uciok') worker.postMessage('isready');
      if (line !== 'readyok') return;
      clearTimeout(timer);
      resolve({
        analyse: (fen, lines = 1, ms = THINK_MS) => new Promise((done, failed) => {
          const found = new Map<number, EngineLine>();
          onFail = failed;
          onLine = (text) => {
            const info = parseInfo(text);
            if (info) found.set(info.rank, info.result);
            if (!text.startsWith('bestmove')) return;
            if (found.size > 0) done([...found.entries()].sort((a, b) => a[0] - b[0]).map(([, line]) => line));
            else failed(new Error('Stockfish no encontró jugadas.'));
          };
          worker.postMessage(`setoption name MultiPV value ${lines}`);
          worker.postMessage(`position fen ${fen}`);
          worker.postMessage(`go movetime ${ms}`);
        }),
        close: () => worker.terminate(),
      });
    };
    worker.postMessage('uci');
  });
}
