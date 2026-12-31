/**
 * Importa ejercicios de la base abierta de Lichess (CC0) para las etapas 4 y 5.
 *
 *   node scripts/importa-avanzadas.ts <lichess_db_puzzle.csv.zst> [lote...]
 *
 * `SIGUE=si` conserva lo que ya está en cada lote y solo completa lo que falta. `HILOS` y `NODOS` ajustan el trabajo.
 *
 * Primero filtra con las reglas (`src/validator/avanzadas.ts`) y después confirma con un Stockfish nativo.
 */
import { fork } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Avanzado, Real } from '../src/content/types.ts';
import { load, play } from '../src/rules/position.ts';
import { RECETAS } from '../src/validator/avanzadas.ts';
import { motorNativo } from '../src/validator/nativo.ts';
import type { Fila } from '../src/validator/reales.ts';
import { pzstdLines } from './pzstd.ts';

const WORKERS = Number(process.env.HILOS ?? 4);
/** Candidatas por cada posición que se necesita. */
const MARGEN = Number(process.env.MARGEN ?? 14);
const RAPIDA = 60_000;
const COMPLETA = Number(process.env.NODOS ?? 700_000);
const DIR = new URL('../src/content/reales/', import.meta.url);
const read = (lote: string) => JSON.parse(readFileSync(new URL(`${lote}.json`, DIR), 'utf8')) as Real[];

if (process.send) {
  let nodes = RAPIDA;
  const engine = motorNativo(() => nodes);
  const confirma = async (lote: Avanzado, c: Real) => {
    nodes = RAPIDA;
    if (!await RECETAS[lote].analiza(c, engine)) return undefined;
    nodes = COMPLETA;
    return RECETAS[lote].analiza(c, engine);
  };
  process.on('message', async ({ lote, c }: { lote: Avanzado; c: Real }) => process.send!({ lote, result: await confirma(lote, c).catch(() => undefined) }));
  process.on('disconnect', () => { engine.close(); process.exit(); });
} else {
  const [source, ...only] = process.argv.slice(2);
  if (!source) throw new Error('Falta la ruta de lichess_db_puzzle.csv.zst');
  const lotes = (Object.keys(RECETAS) as Avanzado[]).filter((l) => only.length === 0 || only.includes(l));
  const found = await filter(source, lotes);
  const accepted = await analyse(lotes, found);
  for (const lote of lotes) {
    const list = accepted.get(lote)!;
    save(lote, list);
    console.log(lote, JSON.stringify(count(list)), 'de', JSON.stringify(count(found.get(lote)!)));
  }
}

function save(lote: Avanzado, list: Real[]) {
  writeFileSync(new URL(`${lote}.json`, DIR), `[\n${[...list].sort((a, b) => a.t.localeCompare(b.t) || a.id.localeCompare(b.id)).map((r) => JSON.stringify(r)).join(',\n')}\n]\n`);
}

function count(list: Real[]) {
  const n: Record<string, number> = {};
  for (const r of list) n[r.t] = (n[r.t] ?? 0) + 1;
  return n;
}

async function filter(path: string, lotes: Avanzado[]): Promise<Map<Avanzado, Real[]>> {
  const found = new Map(lotes.map((l) => [l, [] as Real[]]));
  const counts = new Map<string, number>();
  const used = new Set(readdirSync(DIR).map((f) => f.replace('.json', '')).filter((l) => !lotes.includes(l as Avanzado)).flatMap((l) => read(l).map((r) => r.id)));
  const need = (l: Avanzado, t: string) => (RECETAS[l].cupos[t] ?? 0) * MARGEN;
  const open = (l: Avanzado) => Object.keys(RECETAS[l].cupos).some((t) => (counts.get(`${l}|${t}`) ?? 0) < need(l, t));
  let pending = lotes;
  let row = 0;
  const deadline = Date.now() + 8 * 60_000;
  for await (const line of pzstdLines(path)) {
    if (row++ === 0) continue;
    const [id, fen, moves, rating, deviation, popularity, plays, themes] = line.split(',') as [string, string, string, string, string, string, string, string];
    const n = Number(rating);
    if (n < 800 || Number(deviation) > 100 || Number(popularity) < 50 || Number(plays) < 100 || used.has(id)) continue;
    const temas = new Set(themes.split(' '));
    const fits = pending.filter((l) => n >= RECETAS[l].dificultad[0] && n <= RECETAS[l].dificultad[1] && Number(popularity) >= (RECETAS[l].votos ?? 85) && (RECETAS[l].votos !== undefined || n > 2200 || Number(plays) >= 300) && RECETAS[l].temas.some((t) => temas.has(t)));
    if (fits.length > 0) {
      const jugadas = moves.split(' ');
      const antes = load(fen);
      const fila: Fila = { id, fen, antes, jugadas, despues: play(antes, jugadas[0]!), temas, rating: n };
      // Empieza por el lote al que más le falta, para que los temas raros no pierdan sus posiciones.
      const missing = (l: Avanzado) => found.get(l)!.length / (Object.values(RECETAS[l].cupos).reduce((a, b) => a + b, 0) * MARGEN);
      for (const l of fits.sort((a, b) => missing(a) - missing(b))) {
        const c = RECETAS[l].regla(fila);
        if (!c || !(c.t in RECETAS[l].cupos) || (counts.get(`${l}|${c.t}`) ?? 0) >= need(l, c.t)) continue;
        counts.set(`${l}|${c.t}`, (counts.get(`${l}|${c.t}`) ?? 0) + 1);
        found.get(l)!.push(c);
        break;
      }
    }
    if (row % 2000 === 0) pending = lotes.filter(open);
    if (pending.length === 0 || Date.now() > deadline) break;
  }
  console.log(`filas ${row}`, JSON.stringify(Object.fromEntries(counts)));
  return found;
}

function analyse(lotes: Avanzado[], found: Map<Avanzado, Real[]>): Promise<Map<Avanzado, Real[]>> {
  const queues = new Map(lotes.map((l) => [l, [...found.get(l)!]]));
  const accepted = new Map(lotes.map((l) => [l, process.env.SIGUE ? read(l) : []]));
  for (const l of lotes) { const kept = new Set(accepted.get(l)!.map((r) => r.id)); queues.set(l, queues.get(l)!.filter((r) => !kept.has(r.id))); }
  const have = (l: Avanzado, t: string) => accepted.get(l)!.filter((r) => r.t === t).length;
  const next = () => {
    for (const l of lotes) {
      const queue = queues.get(l)!;
      const i = queue.findIndex((c) => have(l, c.t) < RECETAS[l].cupos[c.t]!);
      if (i >= 0) return { lote: l, c: queue.splice(i, 1)[0]! };
    }
    return undefined;
  };
  return new Promise((resolve) => {
    let alive = WORKERS;
    for (let i = 0; i < WORKERS; i++) {
      const child = fork(fileURLToPath(import.meta.url));
      const feed = () => {
        const job = next();
        if (job) return void child.send(job);
        child.disconnect();
        if (--alive === 0) resolve(accepted);
      };
      child.on('message', ({ lote, result }: { lote: Avanzado; result?: Real }) => {
        if (result && have(lote, result.t) < (RECETAS[lote].cupos[result.t] ?? 0)) {
          accepted.get(lote)!.push(result);
          // Guarda sobre la marcha: el análisis completo tarda y se puede consultar mientras tanto.
          if (accepted.get(lote)!.length % 20 === 0) save(lote, accepted.get(lote)!);
        }
        feed();
      });
      feed();
    }
  });
}
