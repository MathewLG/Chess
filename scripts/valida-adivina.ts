/**
 * Segunda revisión de «Adivina la jugada», independiente de la importación. Primero busca solo la mejor
 * jugada y la compara con la de la partida; lo dudoso se repite con seis veces más cálculo.
 *
 *   node scripts/valida-adivina.ts <archivo de avance> [--retirar]
 *
 * Una pregunta falla si la jugada de la partida deja de ser de las buenas, o si la mejor jugada nueva
 * se le marcaría como error a quien la encuentre. `--retirar` deja de preguntar en esas posiciones y
 * quita las partidas que se quedan con menos de cinco.
 */
import { fork } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SMALL_LOSS, winLoss } from '../src/analysis/score.ts';
import type { EstudioListo, Ficha, Paso } from '../src/estudios/formato.ts';
import { fenOf, load, play } from '../src/rules/position.ts';
import { motorNativo } from '../src/validator/nativo.ts';

const RAPIDO = 500_000;
const HONDO = 3_000_000;
/** Con otra profundidad la evaluación se mueve un poco; solo cuenta lo que rebasa este margen. */
const MARGEN = 1.5;
/** Con menos que esto ya se repite la cuenta a fondo. */
const SOSPECHA = 0.7;
const LISTA = new URL('../src/estudios/adivina.json', import.meta.url);
const archivo = (id: string) => new URL(`../public/estudios/${id}.json`, import.meta.url);
const lee = (id: string) => JSON.parse(readFileSync(archivo(id), 'utf8')) as EstudioListo;

if (process.send) {
  let nodes = RAPIDO;
  const engine = motorNativo(() => nodes);
  const revisa = async (pos: ReturnType<typeof load>, p: Paso, n: number, margen: number): Promise<string | undefined> => {
    nodes = n;
    const best = (await engine.analyse(fenOf(pos), 1))[0]!;
    const before = Math.max(...Object.values(p.j!).map(([v]) => v));
    if (winLoss(before, p.j![best.move]![0]) >= SMALL_LOSS * margen) return `rechaza ${best.move}, la mejor`;
    if (best.move === p.u) return undefined;
    const after = play(pos, p.u);
    const mine = after.isCheckmate() ? 100_000 : after.isEnd() ? 0 : -(await engine.analyse(fenOf(after), 1))[0]!.score;
    return winLoss(best.score, mine) >= SMALL_LOSS * margen ? `${p.u} ya no es de las buenas; mejor ${best.move}` : undefined;
  };
  process.on('message', async (id: string) => {
    const malas: [number, string][] = [];
    const { fen, pasos } = lee(id).capitulos[0]!;
    let pos = load(fen);
    for (const [i, p] of pasos.entries()) {
      if (p.b) {
        const why = (await revisa(pos, p, RAPIDO, SOSPECHA)) && (await revisa(pos, p, HONDO, MARGEN));
        if (why) malas.push([i, why]);
      }
      pos = play(pos, p.u);
    }
    process.send!({ id, malas });
  });
  process.on('disconnect', () => { engine.close(); process.exit(); });
} else {
  const log = process.argv[2]!;
  const fichas = JSON.parse(readFileSync(LISTA, 'utf8')) as Ficha[];
  const done = new Map<string, [number, string][]>(existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => { const r = JSON.parse(l); return [r.id, r.malas]; }) : []);
  const left = fichas.map((f) => f.id).filter((id) => !done.has(id));
  await Promise.all(Array.from({ length: Number(process.env.HILOS ?? 3) }, () => new Promise<void>((resolve) => {
    const child = fork(fileURLToPath(import.meta.url));
    const next = () => { const id = left.shift(); if (id) child.send(id); else { child.disconnect(); resolve(); } };
    child.on('message', (r: { id: string; malas: [number, string][] }) => { done.set(r.id, r.malas); appendFileSync(log, `${JSON.stringify(r)}\n`); next(); });
    next();
  })));
  const bad = fichas.flatMap((f) => done.get(f.id)!.map(([i, why]) => `${f.id} ${i}: ${why}`));
  console.log(bad.join('\n'));
  console.log(`${fichas.reduce((n, f) => n + f.jugadas, 0)} preguntas, ${bad.length} con problemas`);
  if (process.argv.includes('--retirar')) {
    const kept = fichas.flatMap((f) => {
      const e = lee(f.id);
      const drop = new Set(done.get(f.id)!.map(([i]) => i));
      e.capitulos[0]!.pasos = e.capitulos[0]!.pasos.map((p, i) => (drop.has(i) ? { u: p.u } : p));
      const jugadas = e.capitulos[0]!.pasos.filter((p) => p.b).length;
      if (jugadas < 5) { rmSync(archivo(f.id)); return []; }
      if (drop.size > 0) writeFileSync(archivo(f.id), JSON.stringify(e));
      return [{ ...f, jugadas }];
    });
    writeFileSync(LISTA, `[\n${kept.map((f) => JSON.stringify(f)).join(',\n')}\n]\n`);
    console.log(`quedan ${kept.length} partidas y ${kept.reduce((n, f) => n + f.jugadas, 0)} preguntas`);
  }
}
