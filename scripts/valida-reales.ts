/**
 * Repite la revisión de las posiciones de las etapas 2 y 3 con el Stockfish completo, distinto del que las eligió.
 *
 *   npm run validar:etapas -- [lote...]     # informa y falla si hay problemas
 *   npm run validar:etapas -- [lote...] --retirar
 *
 * Los mates (mate1, apoyo, pasillo, mate2) no pasan por aquí: `test/reales.test.ts` los demuestra con las reglas.
 */
import { fork } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { winLoss } from '../src/analysis/score.ts';
import { buenas, posicionDe } from '../src/content/reales.ts';
import type { Real } from '../src/content/types.ts';
import { capturasEn, saldo } from '../src/rules/cambios.ts';
import { fenOf, legalMoves, load, passTurn, play } from '../src/rules/position.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';
import { ANALISIS } from '../src/validator/reales.ts';

const WORKERS = 4;
const NODES = 400_000;
/** Tolerancia entre los dos motores, en puntos de probabilidad de ganar. */
const MARGEN = 10;
const LOTES = ['salvar', 'amenaza', 'responde', 'evaluar', 'rutina', 'defender', 'temprano', 'contadas'];
interface Pieza { lote: string; id: string; r?: Real; grupo?: string }

if (process.send) {
  const engine = createNodeEngine('single', NODES);
  const top = (fen: string, lines: number) => engine.analyse(fen, lines);

  const revisa = async ({ lote, id, r, grupo }: Pieza): Promise<string[]> => {
    if (lote === 'contadas') return cuenta(id, grupo!);
    const pos = posicionDe(r!);
    if (lote === 'evaluar') return (await ANALISIS.evaluar!(r!, engine)) ? [] : ['la evaluación no se confirma'];
    const problems: string[] = [];
    if (r!.j) {
      const lines = await top(fenOf(pos), legalMoves(pos).length);
      const good = buenas(r!.j);
      if (!good.includes(lines[0]!.move)) problems.push(`mejor jugada ${lines[0]!.move}, no ${good}`);
      for (const u of good) if (winLoss(lines[0]!.score, lines.find((l) => l.move === u)!.score) > MARGEN) problems.push(`${u} no es buena`);
    }
    if (r!.a) {
      const lines = await top(fenOf(passTurn(pos)), 3);
      if (!r!.a[0].includes(lines[0]!.move) && r!.t !== 'nada') problems.push(`amenaza ${lines[0]!.move}, no ${r!.a[0]}`);
    }
    for (const [u, replies] of Object.entries(r!.r ?? {})) {
      const [best] = await top(fenOf(play(pos, u)), 1);
      if (!replies.includes(best!.move)) problems.push(`respuesta a ${u}: ${best!.move}, no ${replies}`);
    }
    return problems;
  };
  /** La cuenta en la casilla coincide con lo que Stockfish cree que vale cada captura. */
  const cuenta = async (id: string, grupo: string): Promise<string[]> => {
    const [, fen, square] = id.split('|') as [string, string, string];
    const pos = load(fen);
    const lines = await top(fen, legalMoves(pos).length);
    const score = (u: string) => lines.find((l) => l.move === u)!.score;
    const all = capturasEn(pos, square);
    const best = Math.max(...all.map((u) => saldo(pos, u)));
    if (grupo === 'no') return all.every((u) => lines[0]!.score - score(u) >= 80) ? [] : ['alguna captura sí conviene'];
    return all.filter((u) => saldo(pos, u) === best).every((u) => winLoss(lines[0]!.score, score(u)) < MARGEN) ? [] : ['la captura no es buena'];
  };
  process.on('message', async (p: Pieza) => process.send!(await revisa(p)));
} else {
  const args = process.argv.slice(2);
  const wanted = LOTES.filter((l) => !args.some((a) => LOTES.includes(a)) || args.includes(l));
  const file = (lote: string) => new URL(`../src/content/${lote === 'contadas' ? '' : 'reales/'}${lote}.json`, import.meta.url);
  const read = (lote: string) => JSON.parse(readFileSync(file(lote), 'utf8'));
  const queue: Pieza[] = wanted.flatMap((lote): Pieza[] => (lote === 'contadas'
    ? Object.entries(read(lote) as Record<string, string[]>).flatMap(([grupo, ids]) => ids.map((id) => ({ lote, id, grupo })))
    : (read(lote) as Real[]).filter((r) => r.j || r.a).map((r) => ({ lote, id: r.id, r }))));
  const total = queue.length;
  const bad: { p: Pieza; why: string[] }[] = [];
  await Promise.all(Array.from({ length: WORKERS }, () => new Promise<void>((done) => {
    const child = fork(fileURLToPath(import.meta.url));
    const feed = () => {
      const p = queue.shift();
      if (!p) {
        child.kill();
        return done();
      }
      child.once('message', (why: string[]) => {
        if (why.length > 0) bad.push({ p, why });
        feed();
      });
      child.send(p);
    };
    feed();
  })));
  for (const { p, why } of bad) console.log(`${p.lote} ${p.id}: ${why.join('; ')}`);
  console.log(`${total} posiciones, ${bad.length} con problemas`);
  if (args.includes('--retirar')) {
    for (const lote of new Set(bad.map((b) => b.p.lote))) {
      const out = new Set(bad.filter((b) => b.p.lote === lote).map((b) => b.p.id));
      if (lote === 'contadas') writeFileSync(file(lote), `${JSON.stringify(Object.fromEntries(Object.entries(read(lote) as Record<string, string[]>).map(([g, ids]) => [g, ids.filter((id) => !out.has(id))])), null, 1)}\n`);
      else writeFileSync(file(lote), `[\n${(read(lote) as Real[]).filter((r) => !out.has(r.id)).map((r) => JSON.stringify(r)).join(',\n')}\n]\n`);
    }
  } else process.exitCode = bad.length > 0 ? 1 : 0;
}
