/**
 * Importa posiciones de la base abierta de Lichess (CC0) para las lecciones de las etapas 2 y 3.
 *
 *   node scripts/importa-reales.ts <lichess_db_puzzle.csv.zst> [lección...]
 *
 * Primero filtra con las reglas y después, donde la lección afirma qué jugada es buena, analiza con Stockfish.
 */
import { fork } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Real } from '../src/content/types.ts';
import { load, play } from '../src/rules/position.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';
import { ANALISIS, CUPOS, PORREGLAS, type Fila, type Importado } from '../src/validator/reales.ts';
import { pzstdLines } from './pzstd.ts';

const WORKERS = 4;
/** Candidatas por cada posición que se necesita, donde Stockfish descarta muchas. */
const MARGEN = 40;
/** Las amenazas claras de ganar material son escasas: hacen falta más candidatas. */
const MARGENES: Partial<Record<Importado, number>> = { amenaza: 150 };
/** Primero una mirada rápida, que descarta casi todo; lo que pasa se confirma con la revisión completa. */
const RAPIDA = 60_000;
const COMPLETA = 700_000;

if (process.send) {
  let nodes = RAPIDA;
  const engine = createNodeEngine('lite-single', () => nodes);
  const confirma = async (lote: Importado, c: Real) => {
    nodes = RAPIDA;
    if (!await ANALISIS[lote]!(c, engine)) return undefined;
    nodes = COMPLETA;
    return ANALISIS[lote]!(c, engine);
  };
  process.on('message', async ({ lote, c }: { lote: Importado; c: Real }) => process.send!({ result: await confirma(lote, c).catch(() => undefined) }));
} else {
  const [source, ...only] = process.argv.slice(2);
  if (!source) throw new Error('Falta la ruta de lichess_db_puzzle.csv.zst');
  const lotes = (Object.keys(CUPOS) as Importado[]).filter((l) => only.length === 0 || only.includes(l));
  const found = await filter(source, lotes);
  for (const lote of lotes) {
    const list = found.get(lote)!;
    const accepted = ANALISIS[lote] ? await analyse(lote, list) : list;
    const out = new URL(`../src/content/reales/${lote}.json`, import.meta.url);
    writeFileSync(out, `[\n${accepted.sort((a, b) => a.t.localeCompare(b.t) || a.id.localeCompare(b.id)).map((r) => JSON.stringify(r)).join(',\n')}\n]\n`);
    console.log(lote, JSON.stringify(count(accepted)), 'de', JSON.stringify(count(list)));
  }
}

function count(list: Real[]) {
  const n: Record<string, number> = {};
  for (const r of list) n[r.t] = (n[r.t] ?? 0) + 1;
  return n;
}

async function filter(path: string, lotes: Importado[]): Promise<Map<Importado, Real[]>> {
  const found = new Map(lotes.map((l) => [l, [] as Real[]]));
  const counts = new Map<string, number>();
  const boards = new Set<string>();
  const need = (l: Importado, t: string) => (CUPOS[l][t] ?? 0) * (ANALISIS[l] ? MARGENES[l] ?? MARGEN : 1);
  const open = (l: Importado) => Object.keys(CUPOS[l]).some((t) => (counts.get(`${l}|${t}`) ?? 0) < need(l, t));
  // Tampoco se repiten posiciones de las lecciones que esta vez no se importan.
  const used = new Set((Object.keys(CUPOS) as Importado[]).filter((l) => !lotes.includes(l)).flatMap((l) => {
    const file = new URL(`../src/content/reales/${l}.json`, import.meta.url);
    return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Real[]).map((r) => r.id) : [];
  }));
  let row = 0;
  let pending = lotes;
  const deadline = Date.now() + 15 * 60_000;
  for await (const line of pzstdLines(path)) {
    if (row++ === 0) continue;
    const [id, fen, moves, rating, deviation, popularity, plays, themes] = line.split(',') as [string, string, string, string, string, string, string, string];
    if (Number(rating) > 1500 || Number(deviation) > 95 || Number(popularity) < 80 || Number(plays) < 200 || used.has(id!)) continue;
    const list = moves.split(' ');
    const base: Fila = { id: id!, fen, antes: load(fen), jugadas: list, despues: play(load(fen), list[0]!), temas: new Set(themes.split(' ')), rating: Number(rating) };
    // Una fila sirve para una sola lección: así ninguna posición se repite entre lecciones.
    for (const lote of [...pending].sort(() => (row % 2 ? 1 : -1))) {
      const c = PORREGLAS[lote](base);
      if (!c || !(c.t in CUPOS[lote])) continue;
      const key = `${lote}|${c.t}`;
      if ((counts.get(key) ?? 0) >= need(lote, c.t)) continue;
      const board = c.fen.split(' ')[0]!;
      if (boards.has(board)) continue;
      boards.add(board);
      counts.set(key, (counts.get(key) ?? 0) + 1);
      found.get(lote)!.push(c);
      break;
    }
    if (row % 500 === 0) pending = lotes.filter(open);
    if (pending.length === 0 || Date.now() > deadline) break;
  }
  console.log(`filas ${row}`, Object.fromEntries(counts));
  return found;
}

function analyse(lote: Importado, list: Real[]): Promise<Real[]> {
  const queue = [...list];
  const accepted: Real[] = [];
  const have = (t: string) => accepted.filter((r) => r.t === t).length;
  const next = () => {
    const i = queue.findIndex((c) => have(c.t) < CUPOS[lote][c.t]!);
    return i < 0 ? undefined : queue.splice(i, 1)[0];
  };
  return new Promise((resolve) => {
    let alive = WORKERS;
    for (let i = 0; i < WORKERS; i++) {
      const child = fork(fileURLToPath(import.meta.url));
      const feed = () => {
        const c = next();
        if (c) return void child.send({ lote, c });
        child.kill();
        if (--alive === 0) resolve(accepted);
      };
      child.on('message', ({ result }: { result?: Real }) => {
        if (result && have(result.t) < (CUPOS[lote][result.t] ?? 0)) accepted.push(result);
        feed();
      });
      feed();
    }
  });
}
