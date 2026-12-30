/**
 * Elige posiciones de partidas de torneo para las etapas 7 a 11.
 *
 *   node scripts/importa-partidas.ts <carpeta con lichess_db_broadcast_*.pgn.zst> [lote...]
 *
 * Fuente: partidas retransmitidas por Lichess, licencia CC BY-SA 4.0. Cada posición guarda su partida y su dirección.
 * Con `--cuenta` solo filtra y dice cuántas hay.
 * Primero filtran las reglas y la evaluación publicada (`src/validator/partidas.ts`); después confirma un Stockfish nativo.
 */
import { fork } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chessops/chess';
import { parseSan } from 'chessops/san';
import { makeUci } from 'chessops/util';
import { posicionDe } from '../src/content/reales.ts';
import type { Posicional, Real } from '../src/content/types.ts';
import { conEnroque, fenOf } from '../src/rules/position.ts';
import { motorNativo } from '../src/validator/nativo.ts';
import { CRITERIOS, type Momento } from '../src/validator/partidas.ts';
import { pzstdLines } from './pzstd.ts';

const WORKERS = 4;
const MARGEN = 10;
const RAPIDA = 60_000;
const COMPLETA = 700_000;
/** Nivel mínimo de los dos jugadores para que sus jugadas sirvan de modelo. */
const MAESTROS = 2400;
const DIR = new URL('../src/content/reales/', import.meta.url);

if (process.send) {
  let nodes = RAPIDA;
  const engine = motorNativo(() => nodes);
  process.on('message', async ({ lote, c }: { lote: Posicional; c: Real }) => {
    const confirma = async () => {
      nodes = RAPIDA;
      if (!await CRITERIOS[lote].analiza(c, engine)) return undefined;
      nodes = COMPLETA;
      return CRITERIOS[lote].analiza(c, engine);
    };
    process.send!({ lote, result: await confirma().catch(() => undefined) });
  });
  process.on('disconnect', () => { engine.close(); process.exit(); });
} else {
  const [dir, ...rest] = process.argv.slice(2);
  const soloCuenta = rest.includes('--cuenta');
  const only = rest.filter((x) => x !== '--cuenta');
  if (!dir) throw new Error('Falta la carpeta de partidas');
  const lotes = (Object.keys(CRITERIOS) as Posicional[]).filter((l) => only.length === 0 || only.includes(l));
  const found = await filtra(dir, lotes);
  if (soloCuenta) process.exit();
  for (const [lote, list] of await analiza(lotes, found)) { guarda(lote, list); console.log(lote, JSON.stringify(cuenta(list)), 'de', JSON.stringify(cuenta(found.get(lote)!))); }
}

function guarda(lote: Posicional, list: Real[]) {
  writeFileSync(new URL(`${lote}.json`, DIR), `[\n${[...list].sort((a, b) => a.t.localeCompare(b.t) || a.id.localeCompare(b.id)).map((r) => JSON.stringify(r)).join(',\n')}\n]\n`);
}
/** Piezas y turno: dos partidas pueden llegar a lo mismo con otra cuenta de jugadas. */
const clave = (pos: Chess) => fenOf(pos).split(' ').slice(0, 2).join(' ');
function cuenta(list: Real[]) {
  const n: Record<string, number> = {};
  for (const r of list) n[r.t] = (n[r.t] ?? 0) + 1;
  return n;
}

/** Jugadas y evaluaciones (centipeones, desde las blancas) de una partida en PGN. */
function* momentos(text: string, elo: number, ganador: Momento['ganador']): Generator<Momento> {
  const pos = Chess.default();
  let ply = 0;
  let before: number | undefined = 20;
  const history: string[] = [];
  const fens: string[] = [];
  // De cada comentario solo sirve la evaluación: el resto trae palabras que parecen jugadas.
  const clean = text.replace(/\{([^}]*)\}/g, (_, c: string) => { const e = /\[%eval [^\]]+\]/.exec(c)?.[0]; return e ? `{${e}}` : ''; }).replace(/\([^()]*\)/g, '');
  for (const [, san, comment] of clean.matchAll(/([KQRBNa-hO][^\s{}]*)\s*(?:\{([^}]*)\})?/g)) {
    const move = parseSan(pos, san!.replace(/[?!]+$/, ''));
    if (!move) return;
    const raw = /\[%eval (#?-?[\d.]+)/.exec(comment ?? '')?.[1];
    const after = raw === undefined ? undefined : raw.startsWith('#') ? (raw.includes('-') ? -5000 : 5000) : Math.round(Number(raw) * 100);
    const uci = conEnroque(pos, makeUci(move));
    fens.push(fenOf(pos));
    if (before !== undefined && after !== undefined) {
      const sign = pos.turn === 'white' ? 1 : -1;
      yield { pos: pos.clone(), uci, ply, eval: before * sign, despues: after * sign, previas: history.slice(-4), inicio: fens[Math.max(0, fens.length - 5)]!, elo, ganador };
    }
    pos.play(move);
    history.push(uci);
    before = after;
    ply++;
  }
}

async function filtra(folder: string, lotes: Posicional[]): Promise<Map<Posicional, Real[]>> {
  const found = new Map(lotes.map((l) => [l, [] as Real[]]));
  const counts = new Map<string, number>();
  const seen = new Set<string>();
  const need = (l: Posicional, t: string) => (CRITERIOS[l].cupos[t] ?? 0) * (CRITERIOS[l].margen ?? MARGEN);
  const open = (l: Posicional) => Object.keys(CRITERIOS[l].cupos).some((t) => (counts.get(`${l}|${t}`) ?? 0) < need(l, t));
  let pending = lotes;
  let games = 0;
  const deadline = Date.now() + Number(process.env.MINUTOS ?? 8) * 60_000;
  let tags: Record<string, string> = {};
  // Las otras lecciones ya usan estas partidas: así una posición no se repite entre lotes.
  for (const f of readdirSync(DIR)) if (!lotes.includes(f.replace('.json', '') as Posicional)) for (const r of JSON.parse(readFileSync(new URL(f, DIR), 'utf8')) as Real[]) seen.add(clave(posicionDe(r)));
  for (const file of readdirSync(folder).filter((f) => f.endsWith('.pgn.zst')).sort().reverse()) {
    for await (const line of pzstdLines(join(folder, file))) {
      if (line.startsWith('[Event ')) tags = {};
      const tag = /^\[(\w+) "(.*)"\]$/.exec(line);
      if (tag) { tags[tag[1]!] = tag[2]!; continue; }
      if (!line.startsWith('1. ') || !line.includes('%eval') || tags.SetUp === '1' || (tags.Variant ?? 'Standard') !== 'Standard') continue;
      const elo = Math.min(Number(tags.WhiteElo) || 0, Number(tags.BlackElo) || 0);
      const masters = elo >= MAESTROS;
      const fits = pending.filter((l) => masters || (CRITERIOS[l].libre && elo >= 1500 && elo < 2300));
      if (fits.length === 0 || (!masters && games % 3 !== 0)) { games++; continue; }
      games++;
      const url = tags.GameURL ?? tags.Site ?? '';
      const taken = new Map<Posicional, number>();
      for (const m of momentos(line, elo, tags.Result === '1-0' ? 'white' : tags.Result === '0-1' ? 'black' : undefined)) {
        for (const l of fits) {
          if ((taken.get(l) ?? 0) >= (CRITERIOS[l].porPartida ?? 1)) continue;
          const hit = CRITERIOS[l].mira(m);
          if (!hit || !(hit.t in CRITERIOS[l].cupos) || (counts.get(`${l}|${hit.t}`) ?? 0) >= need(l, hit.t)) continue;
          const fen = fenOf(m.pos);
          if (seen.has(clave(m.pos))) continue;
          seen.add(clave(m.pos));
          taken.set(l, (taken.get(l) ?? 0) + 1);
          counts.set(`${l}|${hit.t}`, (counts.get(`${l}|${hit.t}`) ?? 0) + 1);
          found.get(l)!.push({ id: `${url.split('/').at(-1)}-${m.ply}`, fen, l: [m.uci], f: CRITERIOS[l].libre ? ['', '', tags.BroadcastName ?? tags.Event ?? '', url] : [tags.White ?? '', tags.Black ?? '', tags.BroadcastName ?? tags.Event ?? '', url], ...hit });
          break;
        }
      }
      if (games % 50 === 0) pending = lotes.filter(open);
      if (pending.length === 0 || Date.now() > deadline) { console.log(`partidas ${games}`, JSON.stringify(Object.fromEntries(counts))); return found; }
    }
  }
  console.log(`partidas ${games}`, JSON.stringify(Object.fromEntries(counts)));
  return found;
}

function analiza(lotes: Posicional[], found: Map<Posicional, Real[]>): Promise<Map<Posicional, Real[]>> {
  const queues = new Map(lotes.map((l) => [l, [...found.get(l)!]]));
  const accepted = new Map(lotes.map((l) => [l, [] as Real[]]));
  const have = (l: Posicional, t: string) => accepted.get(l)!.filter((r) => r.t === t).length;
  const next = () => {
    for (const l of lotes) {
      const queue = queues.get(l)!;
      const i = queue.findIndex((c) => have(l, c.t) < CRITERIOS[l].cupos[c.t]!);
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
      child.on('message', ({ lote, result }: { lote: Posicional; result?: Real }) => {
        const list = accepted.get(lote)!;
        if (result && have(lote, result.t) < (CRITERIOS[lote].cupos[result.t] ?? 0)) {
          list.push(result);
          if (list.length % 20 === 0) guarda(lote, list);
        }
        feed();
      });
      feed();
    }
  });
}
