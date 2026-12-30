/**
 * Genera ejercicios de intercambios y de contar, y deja solo aquellos donde Stockfish coincide con la cuenta.
 *
 *   node scripts/genera-contadas.ts [por grupo]
 */
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { winLoss } from '../src/analysis/score.ts';
import { candidatasContadas } from '../src/lecciones/cuentas.ts';
import { capturasEn, saldo } from '../src/rules/cambios.ts';
import { legalMoves, load } from '../src/rules/position.ts';
import { semilla } from '../src/tareas/azar.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';

type Grupo = keyof typeof candidatasContadas;
const GRUPOS = Object.keys(candidatasContadas) as Grupo[];
if (process.send) {
  const engine = createNodeEngine('lite-single', 300_000);
  process.on('message', async ({ grupo, seed }: { grupo: Grupo; seed: number }) => {
    const id = candidatasContadas[grupo](semilla(seed));
    process.send!({ grupo, id: id && (await confirma(grupo, id)) ? id : undefined });
  });
  const confirma = async (grupo: Grupo, id: string) => {
    const [, fen, square] = id.split('|') as [string, string, string];
    const pos = load(fen);
    const lines = await engine.analyse(fen, legalMoves(pos).length);
    const score = new Map(lines.map((l) => [l.move, l.score]));
    const best = lines[0]!.score;
    const all = capturasEn(pos, square);
    const top = Math.max(...all.map((u) => saldo(pos, u)));
    const good = all.filter((u) => saldo(pos, u) === top);
    const loss = (u: string) => winLoss(best, score.get(u)!);
    // Sin mates: la conclusión debe venir de la cuenta.
    if (lines.some((l) => all.includes(l.move) && l.mate !== undefined) || Math.abs(best) > 1500) return false;
    if (grupo === 'no') return all.every((u) => best - score.get(u)! >= 120);
    return good.every((u) => loss(u) < 5) && all.filter((u) => !good.includes(u)).every((u) => best - score.get(u)! >= 100);
  };
} else {
  const want = Number(process.argv[2] ?? 120);
  const found: Record<Grupo, string[]> = { quien: [], si: [], no: [] };
  let seed = 1;
  let alive = 4;
  for (let i = 0; i < 4; i++) {
    const child = fork(fileURLToPath(import.meta.url));
    const feed = () => {
      const grupo = GRUPOS.filter((g) => found[g].length < want).sort((a, b) => found[a].length - found[b].length)[0];
      if (grupo) return void child.send({ grupo, seed: seed++ });
      child.kill();
      if (--alive === 0) {
        writeFileSync(new URL('../src/content/contadas.json', import.meta.url), `${JSON.stringify(found, null, 1)}\n`);
        console.log(GRUPOS.map((g) => `${g}: ${found[g].length}`).join(', '), 'de', seed);
      }
    };
    child.on('message', ({ grupo, id }: { grupo: Grupo; id?: string }) => {
      if (id && found[grupo].length < want && !found[grupo].includes(id)) found[grupo].push(id);
      feed();
    });
    feed();
  }
}
