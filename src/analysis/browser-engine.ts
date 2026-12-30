import { parseInfo, type EngineLine } from './engine.ts';

const URL_MOTOR = '/motor/stockfish-19-lite-single.js';
const START_TIMEOUT = 30_000;
const THINK_MS = 400;

export interface BrowserEngine {
  /** Mejor jugada para quien tiene el turno. Una llamada a la vez. */
  best(fen: string): Promise<EngineLine>;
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
        best: (fen) => new Promise((done, failed) => {
          let last: EngineLine | undefined;
          onFail = failed;
          onLine = (text) => {
            last = parseInfo(text)?.result ?? last;
            if (!text.startsWith('bestmove')) return;
            if (last) done(last);
            else failed(new Error('Stockfish no encontró jugadas.'));
          };
          worker.postMessage(`position fen ${fen}`);
          worker.postMessage(`go movetime ${THINK_MS}`);
        }),
        close: () => worker.terminate(),
      });
    };
    worker.postMessage('uci');
    worker.postMessage('setoption name MultiPV value 1');
  });
}
