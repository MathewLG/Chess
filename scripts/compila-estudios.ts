/**
 * Comprueba los estudios de `src/estudios/contenido/` y los publica en `public/estudios/`.
 *
 *   node scripts/compila-estudios.ts <carpeta de trabajo> [--tablas <programa> <carpeta>] [--lee | --listos] [id...]
 *
 * Los finales de hasta cinco piezas usan las tablas exactas; lo demás, Stockfish con todas las jugadas legales.
 * Los análisis se guardan en la carpeta de trabajo para no repetirlos. `--lee` solo revisa que todo se pueda jugar.
 */
import { fork, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Estudio, EstudioListo, Ficha } from '../src/estudios/formato.ts';
import { legalMoves, load } from '../src/rules/position.ts';
import { revisaEstudio, type Analisis } from '../src/validator/estudios.ts';
import { motorNativo } from '../src/validator/nativo.ts';

const NODOS = Number(process.env.NODOS ?? 2_500_000);

if (process.send) {
  const engine = motorNativo(() => NODOS);
  process.on('message', async (fen: string) => {
    const lines = await engine.analyse(fen, 300);
    process.send!({ fen, j: Object.fromEntries(lines.map((l) => [l.move, [l.score, l.reply ?? null]])) });
  });
  process.on('disconnect', () => { engine.close(); process.exit(); });
} else {
  const args = process.argv.slice(2);
  const work = args.shift()!;
  mkdirSync(work, { recursive: true });
  const at = args.indexOf('--tablas');
  const tablas = at >= 0 ? args.splice(at, 3).slice(1) as [string, string] : undefined;
  const soloLee = args.includes('--lee');
  /** Publica lo que ya está completo sin analizar nada más. */
  const listos = args.includes('--listos');
  const only = args.filter((a) => a !== '--lee' && a !== '--listos');
  const dir = new URL('../src/estudios/contenido/', import.meta.url);
  const todos: Estudio[] = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.ts')).sort()) todos.push(...((await import(new URL(f, dir).href)) as { default: Estudio[] }).default);
  const ids = new Set(todos.map((e) => e.id));
  if (ids.size < todos.length) throw new Error('Hay estudios con el mismo identificador');
  const log = join(work, 'analisis.jsonl');
  const known = new Map<string, Analisis>(existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').filter(Boolean).map((l) => { const { fen, j } = JSON.parse(l) as { fen: string; j: Analisis }; return [fen, j]; }) : []);
  const elegidos = todos.filter((e) => only.length === 0 || only.includes(e.id));
  const missing = new Set(elegidos.flatMap((e) => revisaEstudio(e, (fen) => known.get(fen)).faltan));
  console.log(`${elegidos.length} estudios, ${known.size} posiciones analizadas, faltan ${missing.size}`);
  if (!soloLee && !listos && missing.size > 0) {
    if (tablas) for (const [fen, j] of exactas([...missing], tablas)) { known.set(fen, j); missing.delete(fen); appendFileSync(log, `${JSON.stringify({ fen, j })}\n`); }
    await analiza([...missing], (fen, j) => { known.set(fen, j); appendFileSync(log, `${JSON.stringify({ fen, j })}\n`); });
  }
  const fichas: Ficha[] = [];
  let bad = 0;
  mkdirSync(new URL('../public/estudios/', import.meta.url), { recursive: true });
  for (const e of elegidos) {
    const { capitulos, problemas, faltan } = revisaEstudio(e, (fen) => known.get(fen));
    for (const p of problemas) console.log(`  ${p}`);
    if (problemas.length > 0) { bad++; continue; }
    if (faltan.length > 0 && !soloLee) { console.log(`  ${e.id}: faltan ${faltan.length} posiciones, no se publica`); continue; }
    fichas.push({ id: e.id, area: e.area, titulo: e.titulo, resumen: e.resumen, antes: e.antes, capitulos: capitulos.length, jugadas: capitulos.reduce((n, c) => n + c.pasos.filter((p) => p.b).length, 0) });
    if (!soloLee) writeFileSync(new URL(`../public/estudios/${e.id}.json`, import.meta.url), JSON.stringify({ id: e.id, ...(e.partida ? { partida: e.partida } : {}), capitulos } satisfies EstudioListo));
  }
  if (!soloLee && only.length === 0 && (bad === 0 || listos)) writeFileSync(new URL('../src/estudios/indice.json', import.meta.url), `[\n${fichas.map((f) => JSON.stringify(f)).join(',\n')}\n]\n`);
  console.log(`${bad === 0 ? 'Todo bien' : `${bad} con problemas`}. Jugadas por encontrar: ${fichas.reduce((n, f) => n + f.jugadas, 0)}`);
  if (bad > 0) process.exitCode = 1;
}

/** Posiciones cuya tabla existe, también con los colores al revés. */
function exactas(fens: string[], [program, dir]: [string, string]): [string, Analisis][] {
  const have = readdirSync(dir).filter((f) => f.endsWith('.tab')).map((f) => f.slice(0, -4));
  const ORDEN = 'KQRBNP';
  const clase = (fen: string) => { const b = fen.split(' ')[0]!; const pick = (re: RegExp) => [...b.matchAll(re)].map(([x]) => x!.toUpperCase()).sort((x, y) => ORDEN.indexOf(x) - ORDEN.indexOf(y)).join(''); return [pick(/[KQRBNP]/g), pick(/[kqrbnp]/g)] as const; };
  const voltea = (fen: string) => { const [b, t] = fen.split(' ') as [string, string]; return `${b.split('/').reverse().join('/').replace(/[a-z]/gi, (x) => (x === x.toUpperCase() ? x.toLowerCase() : x.toUpperCase()))} ${t === 'w' ? 'b' : 'w'} - - 0 1`; };
  const espejo = (u: string) => u.replace(/\d/g, (d) => String(9 - Number(d)));
  const jobs = fens.flatMap((fen) => {
    const [w, b] = clase(fen);
    return have.includes(w + b) ? [{ fen, ask: fen, flip: false }] : have.includes(b + w) ? [{ fen, ask: voltea(fen), flip: true }] : [];
  });
  if (jobs.length === 0) return [];
  const out = spawnSync(program, [dir, 'consulta', ...have], { input: `${jobs.map((x) => x.ask).join('\n')}\n`, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (out.status !== 0) throw new Error(out.stderr);
  const lines = out.stdout.trim().split('\n');
  return jobs.flatMap(({ fen, flip }, i) => {
    const moves = lines[i]!.split(' ').slice(1).map((m) => { const [u, v] = m.split(':') as [string, string]; return [flip ? espejo(u) : u, [v === '2' ? 900 : v === '1' ? -900 : 0, null]] as const; });
    // Si falta alguna jugada legal, por ejemplo una coronación rara, lo decide Stockfish.
    const legal = legalMoves(load(fen)).filter((u) => !/[rbn]$/.test(u) || u.length === 4);
    const j = Object.fromEntries(moves) as Analisis;
    return legal.every((u) => j[u]) ? [[fen, j] as [string, Analisis]] : [];
  });
}

function analiza(fens: string[], listo: (fen: string, j: Analisis) => void): Promise<void> {
  if (fens.length === 0) return Promise.resolve();
  const left = [...fens];
  let done = 0;
  return new Promise((resolve) => {
    const workers = Math.min(Number(process.env.HILOS ?? 4), left.length);
    let alive = workers;
    for (let i = 0; i < workers; i++) {
      const child = fork(fileURLToPath(import.meta.url));
      const feed = () => { const fen = left.shift(); if (fen) child.send(fen); else { child.disconnect(); if (--alive === 0) resolve(); } };
      child.on('message', ({ fen, j }: { fen: string; j: Analisis }) => { listo(fen, j); if (++done % 100 === 0) console.log(`${done} de ${fens.length}`); feed(); });
      feed();
    }
  });
}
