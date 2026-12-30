/**
 * Repite la validación de las posiciones publicadas con el Stockfish completo, distinto del que las eligió.
 *
 *   npm run validar                 # informa y falla si hay problemas
 *   npm run validar -- --retirar    # además quita del archivo las posiciones con problemas
 */
import { fork } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { PositionSet, TrainingPosition } from '../src/content/types.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';
import { checkPosition, checkWithEngine } from '../src/validator/positions.ts';

const WORKERS = 4;
if (process.send) {
  const engine = createNodeEngine('single');
  process.on('message', async (p: TrainingPosition) => process.send!([...checkPosition(p), ...(await checkWithEngine(p, engine))]));
} else {
  const file = new URL('../src/content/capturar-gratis.json', import.meta.url);
  const set = JSON.parse(readFileSync(file, 'utf8')) as PositionSet;
  const queue = Object.values(set).flat();
  const total = queue.length;
  const problems: string[] = [];
  let alive = WORKERS;
  for (let i = 0; i < WORKERS; i++) {
    const child = fork(fileURLToPath(import.meta.url));
    const feed = () => {
      const next = queue.shift();
      if (next) return void child.send(next);
      child.kill();
      if (--alive > 0) return;
      console.log([...problems, `${total} posiciones, ${problems.length} problemas`].join('\n'));
      if (process.argv.includes('--retirar')) {
        const bad = new Set(problems.map((text) => text.split(':')[0]));
        const clean = Object.fromEntries(Object.entries(set).map(([pool, list]) => [pool, list.filter((p) => !bad.has(p.id))]));
        writeFileSync(file, `${JSON.stringify(clean).replaceAll('{"id"', '\n{"id"')}\n`);
      } else {
        process.exitCode = problems.length > 0 ? 1 : 0;
      }
    };
    child.on('message', (found: string[]) => {
      problems.push(...found);
      feed();
    });
    feed();
  }
}
