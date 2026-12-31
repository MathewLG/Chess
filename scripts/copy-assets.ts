/** Copia a `public/` el binario de Stockfish sin modificar y las licencias que viajan con la app. */
import { copyFileSync, mkdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const copies = {
  'node_modules/stockfish/bin/stockfish-19-lite-single.js': 'motor/stockfish-19-lite-single.js',
  'node_modules/stockfish/bin/stockfish-19-lite-single.wasm': 'motor/stockfish-19-lite-single.wasm',
  'LICENSE': 'licencias/maestro-gpl-3.0.txt',
  'node_modules/stockfish/Copying.txt': 'licencias/stockfish.txt',
  'node_modules/chessops/LICENSE.txt': 'licencias/chessops.txt',
  'node_modules/@lichess-org/chessground/LICENSE': 'licencias/chessground.txt',
  'node_modules/preact/LICENSE': 'licencias/preact.txt',
  'node_modules/ts-fsrs/LICENSE': 'licencias/ts-fsrs.txt',
  'node_modules/idb/LICENSE': 'licencias/idb.txt',
  'licencias/cc-by-sa-4.0.txt': 'licencias/cc-by-sa-4.0.txt',
  'licencias/material-symbols.txt': 'licencias/material-symbols.txt',
  'node_modules/@fontsource-variable/atkinson-hyperlegible-next/LICENSE': 'licencias/atkinson-hyperlegible-next.txt',
};
for (const folder of ['motor', 'licencias']) mkdirSync(new URL(`public/${folder}/`, root), { recursive: true });
for (const [from, to] of Object.entries(copies)) copyFileSync(new URL(from, root), new URL(`public/${to}`, root));
