/**
 * Importa posiciones de la base abierta de Lichess (CC0) para «Capturar lo que está colgado».
 *
 *   node scripts/import-lichess.ts <lichess_db_puzzle.csv.zst>
 *
 * El proceso principal filtra y reparte; cada proceso hijo analiza con Stockfish.
 */
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { makeFen } from 'chessops/fen';
import type { Pool, PositionSet, TrainingPosition } from '../src/content/types.ts';
import { load, play } from '../src/rules/position.ts';
import { buildPosition, kindByRules } from '../src/validator/positions.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';
import { pzstdLines } from './pzstd.ts';

interface Candidate { id: string; fen: string; tipo: TrainingPosition['tipo']; rating: number }
interface Quota { captura: number; trampa: number; nada: number }

const OUT = new URL('../src/content/capturar-gratis.json', import.meta.url);
/** `trampa` cuenta dentro de `captura`: posiciones con una captura buena y otra engañosa. */
const QUOTAS: Record<Pool, Quota> = {
  practica: { captura: 60, trampa: 24, nada: 30 },
  examen: { captura: 80, trampa: 32, nada: 40 },
  repaso: { captura: 60, trampa: 24, nada: 30 },
};
const total = (key: keyof Quota) => Object.values(QUOTAS).reduce((sum, q) => sum + q[key], 0);
const MAX_RATING = 1300;
const CANDIDATES = { captura: 1600, nada: 2400 };
const WORKERS = 4;

if (process.send) {
  const engine = createNodeEngine();
  process.on('message', async ({ id, fen }: Candidate) => {
    process.send!({ id, result: await buildPosition(id, fen, engine) });
  });
} else {
  const source = process.argv[2];
  if (!source) throw new Error('Falta la ruta de lichess_db_puzzle.csv.zst');
  const candidates = await filter(source);
  console.log(`Candidatas: ${candidates.length}`);
  const accepted = await analyse(candidates);
  const set = split(accepted, new Map(candidates.map((c) => [c.id, c.rating])));
  writeFileSync(OUT, `${JSON.stringify(set).replaceAll('{"id"', '\n{"id"')}\n`);
  console.log(Object.entries(set).map(([pool, list]) => `${pool}: ${list.length}`).join(', '));
}

async function filter(path: string): Promise<Candidate[]> {
  const found: Candidate[] = [];
  const count = { captura: 0, nada: 0 };
  const seen = new Set<string>();
  let row = 0;
  for await (const line of pzstdLines(path)) {
    if (row++ === 0) continue;
    const [id, fen, moves, rating, deviation, popularity, plays, themes] = line.split(',') as [string, string, string, string, string, string, string, string];
    if (Number(rating) > MAX_RATING || Number(deviation) > 90 || Number(popularity) < 85 || Number(plays) < 500) continue;
    const add = (tipo: TrainingPosition['tipo'], candidate: string) => {
      const board = candidate.split(' ')[0]!;
      if (count[tipo] >= CANDIDATES[tipo] || seen.has(board) || kindByRules(load(candidate)) !== tipo) return;
      seen.add(board);
      count[tipo]++;
      found.push({ id, fen: candidate, tipo, rating: Number(rating) });
    };
    if (themes.includes('hangingPiece')) add('captura', makeFen(play(load(fen), moves.split(' ')[0]!).toSetup()));
    else if (count.nada < CANDIDATES.nada && row % 7 === 0) add('nada', fen);
    if (count.captura >= CANDIDATES.captura && count.nada >= CANDIDATES.nada) break;
  }
  return found;
}

function analyse(candidates: Candidate[]): Promise<TrainingPosition[]> {
  const queues = { captura: candidates.filter((c) => c.tipo === 'captura'), nada: candidates.filter((c) => c.tipo === 'nada') };
  const accepted: TrainingPosition[] = [];
  const have = (key: keyof Quota) =>
    accepted.filter((p) => (key === 'trampa' ? p.tipo === 'captura' && p.trampas.length > 0 : p.tipo === key)).length;
  const next = () => {
    const wantCapture = have('captura') < total('captura') || have('trampa') < total('trampa');
    const wantNothing = have('nada') < total('nada');
    return (wantNothing ? queues.nada.shift() : undefined) ?? (wantCapture ? queues.captura.shift() : undefined);
  };
  return new Promise((resolve) => {
    let alive = WORKERS;
    for (let i = 0; i < WORKERS; i++) {
      const child = fork(fileURLToPath(import.meta.url));
      const feed = () => {
        const candidate = next();
        if (candidate) return void child.send(candidate);
        child.kill();
        if (--alive === 0) resolve(accepted);
      };
      child.on('message', ({ result }: { result?: TrainingPosition }) => {
        if (result) accepted.push(result);
        if (result && accepted.length % 25 === 0) console.log(`captura ${have('captura')}, con trampa ${have('trampa')}, nada ${have('nada')}`);
        feed();
      });
      feed();
    }
  });
}

/** Reparte por turnos, de fácil a difícil, para que los tres grupos tengan dificultad parecida. */
function split(accepted: TrainingPosition[], ratings: Map<string, number>): PositionSet {
  const set: PositionSet = { practica: [], examen: [], repaso: [] };
  const deal = (list: TrainingPosition[], amount: (q: Quota) => number) => {
    const needed = Object.values(QUOTAS).reduce((sum, q) => sum + amount(q), 0);
    if (list.length < needed) throw new Error(`Faltan posiciones: hay ${list.length} de ${needed}`);
    const chosen = list.slice(0, needed).sort((a, b) => ratings.get(a.id)! - ratings.get(b.id)!);
    const left = Object.fromEntries(Object.entries(QUOTAS).map(([pool, q]) => [pool, amount(q)])) as Record<Pool, number>;
    for (const position of chosen) {
      const [pool] = (Object.keys(left) as Pool[]).sort((a, b) => left[b] / amount(QUOTAS[b]) - left[a] / amount(QUOTAS[a]));
      set[pool!].push(position);
      left[pool!]--;
    }
  };
  const byId = [...accepted].sort((a, b) => a.id.localeCompare(b.id));
  deal(byId.filter((p) => p.tipo === 'captura' && p.trampas.length > 0), (q) => q.trampa);
  deal(byId.filter((p) => p.tipo === 'captura' && p.trampas.length === 0), (q) => q.captura - q.trampa);
  deal(byId.filter((p) => p.tipo === 'nada'), (q) => q.nada);
  return set;
}
