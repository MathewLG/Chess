/**
 * Elige los problemas de la base abierta de Lichess (CC0) y los reparte por dificultad en `public/problemas/`.
 *
 *   node scripts/importa-problemas.ts <lichess_db_puzzle.csv.zst> <carpeta de trabajo>
 *
 * Se puede interrumpir: la comprobación con Stockfish continúa donde iba.
 */
import { fork } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARCHIVO, NIVELES, nivelDe } from '../src/problemas/formato.ts';
import { CODIGO, TEMAS } from '../src/problemas/temas.ts';
import { soloCiertos } from '../src/problemas/comprueba-temas.ts';
import { fenOf, isLegal, load, play } from '../src/rules/position.ts';
import { motorNativo } from '../src/validator/nativo.ts';
import { pzstdLines } from './pzstd.ts';

const POR_NIVEL = 5200;
/** Candidatos que se guardan en memoria por nivel, elegidos al azar. */
const MUESTRA = 60_000;
interface Fila { id: string; fen: string; moves: string; rating: number; temas: string }

if (process.send) {
  let nodes = 60_000;
  const engine = motorNativo(() => nodes);
  /** La primera jugada de la solución es la mejor, y con ventaja sobre la segunda. */
  const pasa = async (f: Fila): Promise<boolean> => {
    let pos = load(f.fen);
    const [first, ...line] = f.moves.split(' ');
    pos = play(pos, first!);
    const ask = fenOf(pos);
    for (const u of line) { if (!isLegal(pos, u)) return false; pos = play(pos, u); }
    if (line.length % 2 === 0) return false;
    for (nodes = 60_000; nodes < 5_000_000; nodes *= 8) {
      const [best] = await engine.analyse(ask, 1);
      if (best?.move === line[0]) return true;
      if (pos.isCheckmate() && best && play(load(ask), best.move).isCheckmate()) return true;
    }
    return false;
  };
  process.on('message', async (list: Fila[]) => { const ok: boolean[] = []; for (const f of list) ok.push(await pasa(f).catch(() => false)); process.send!(ok); });
  process.on('disconnect', () => { engine.close(); process.exit(); });
} else {
  const [source, work] = process.argv.slice(2) as [string, string];
  mkdirSync(work, { recursive: true });
  const chosenFile = join(work, 'elegidos.json');
  if (!existsSync(chosenFile)) writeFileSync(chosenFile, JSON.stringify(await choose(source)));
  const chosen = JSON.parse(readFileSync(chosenFile, 'utf8')) as Fila[][];
  const verdict = await check(chosen.flat(), join(work, 'comprobados.txt'));
  // Una lección nueva puede haber tomado posiciones ya elegidas aquí.
  const used = usadas();
  write(chosen.map((list) => list.filter((f) => verdict.get(f.id) && !used.has(f.id))));
}

/** Los exámenes del curso necesitan posiciones que no se hayan visto en los problemas. */
function usadas(): Set<string> {
  const DIR = new URL('../src/content/reales/', import.meta.url);
  return new Set(readdirSync(DIR).flatMap((f) => (JSON.parse(readFileSync(new URL(f, DIR), 'utf8')) as { id: string }[]).map((r) => r.id)));
}

async function choose(path: string): Promise<Fila[][]> {
  const used = usadas();
  const code = new Map(TEMAS.map((t, i) => [t.id, CODIGO[i]!]));
  const random = seeded(20261231);
  const pool: Fila[][] = NIVELES.map(() => []);
  const seen = NIVELES.map(() => 0);
  let first = true;
  for await (const line of pzstdLines(path)) {
    if (first) { first = false; continue; }
    const [id, fen, moves, r, rd, popularity, plays, themes] = line.split(',') as [string, string, string, string, string, string, string, string];
    const rating = Number(r);
    if (Number(rd) > 90 || Number(popularity) < 88 || Number(plays) < (rating > 2300 || rating < 700 ? 150 : 600) || used.has(id)) continue;
    const temas = themes.split(' ').map((t) => code.get(t) ?? '').join('');
    const n = nivelDe(rating);
    // Muestra al azar de tamaño fijo, para no quedarse con los primeros del archivo.
    const at = seen[n]!++ < MUESTRA ? pool[n]!.length : Math.floor(random() * seen[n]!);
    if (at < MUESTRA) pool[n]![at] = { id, fen, moves, rating, temas };
  }
  return pool.map((list) => balance(list, random));
}

/** Toma por turnos un problema del tema que menos lleva, para que también alcancen los raros. */
function balance(list: Fila[], random: () => number): Fila[] {
  const groups = new Map<string, Fila[]>();
  for (const f of shuffle(list, random)) for (const t of f.temas) (groups.get(t) ?? groups.set(t, []).get(t)!).push(f);
  const have = new Map([...groups.keys()].map((t) => [t, 0]));
  const out = new Map<string, Fila>();
  while (out.size < POR_NIVEL && groups.size > 0) {
    const tema = [...groups.keys()].reduce((a, b) => (have.get(a)! <= have.get(b)! ? a : b));
    const f = groups.get(tema)!.pop();
    if (!f) { groups.delete(tema); continue; }
    if (out.has(f.id)) continue;
    out.set(f.id, f);
    for (const t of f.temas) have.set(t, have.get(t)! + 1);
  }
  return shuffle([...out.values()], random);
}

function shuffle<T>(list: T[], random: () => number): T[] {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j]!, list[i]!]; }
  return list;
}
function seeded(seed: number) {
  let s = seed;
  return () => { s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}

function check(list: Fila[], log: string): Promise<Map<string, boolean>> {
  const done = new Map(existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').filter(Boolean).map((l) => [l.slice(1), l[0] === '+'] as const) : []);
  const left = list.filter((f) => !done.has(f.id));
  return new Promise((resolve) => {
    let alive = 4;
    for (let i = 0; i < 4; i++) {
      const child = fork(fileURLToPath(import.meta.url));
      let batch: Fila[] = [];
      const feed = () => {
        batch = left.splice(0, 40);
        if (batch.length > 0) return void child.send(batch);
        child.disconnect();
        if (--alive === 0) resolve(done);
      };
      child.on('message', (ok: boolean[]) => {
        appendFileSync(log, batch.map((f, k) => `${ok[k] ? '+' : '-'}${f.id}\n`).join(''));
        batch.forEach((f, k) => done.set(f.id, ok[k]!));
        feed();
      });
      feed();
    }
  });
}

/** Deja solo los temas que se confirman en el tablero. */
function ciertos(f: Fila): string {
  return soloCiertos([...f.temas].map((c) => TEMAS[CODIGO.indexOf(c)]!.id), f.fen, f.moves.split(' ')).map((t) => CODIGO[TEMAS.findIndex((x) => x.id === t)]!).join('');
}

function write(all: Fila[][]) {
  const levels = all.map((list) => list.map((f) => ({ ...f, temas: ciertos(f) })).filter((f) => f.temas !== ''));
  const dir = new URL('../public/problemas/', import.meta.url);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const sizes = levels.map((list, n) => {
    const whole = Math.floor(list.length / ARCHIVO) || 1;
    for (let k = 0; k < whole; k++) writeFileSync(new URL(`${n + 1}-${k}.txt`, dir), list.slice(k * ARCHIVO, (k + 1) * ARCHIVO).map((f) => [f.id, f.fen.replace(/ \d+ \d+$/, ''), f.moves, f.rating, f.temas].join(',')).join('\n'));
    return whole;
  });
  writeFileSync(new URL('../src/problemas/archivos.json', import.meta.url), `${JSON.stringify(sizes)}\n`);
  console.log('archivos por nivel', sizes.join(' '), 'problemas', sizes.reduce((a, b) => a + b, 0) * ARCHIVO);
}
