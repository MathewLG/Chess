/**
 * Arma el explorador de aperturas: nombres de `lichess-org/chess-openings` (CC0) y cuentas de partidas de torneo.
 *
 *   node scripts/importa-aperturas.ts <carpeta con a.tsv a e.tsv> <partida.pgn...>
 *
 * De las partidas solo se cuenta qué se jugó y cómo terminó. No se guarda ninguna.
 */
import { fork } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chessops/chess';
import { parseSan } from 'chessops/san';
import { clave, type Arbol, type Nodo, type Seguida } from '../src/aperturas/arbol.ts';
import { conEnroque } from '../src/rules/position.ts';
import { makeUci } from 'chessops/util';
import { enEspanol } from './nombres-aperturas.ts';

const HASTA = 24;
/** Partidas mínimas para que una posición y una jugada aparezcan. */
const POSICION = 120;
const JUGADA = 6;
type Cuenta = Record<string, Record<string, [number, number, number]>>;

const sans = (text: string) => text.replace(/\{[^}]*\}/g, ' ').match(/(?:O-O(?:-O)?|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?)[+#]?/g) ?? [];

if (process.send) {
  process.on('message', (path: string) => {
    const count = new Map<string, Map<string, [number, number, number]>>();
    const seen = new Set<string>();
    let games = 0;
    for (const chunk of readFileSync(path, 'latin1').split('[Event ')) {
      const result = /\[Result "([^"]+)"/.exec(chunk)?.[1];
      const at = result === '1-0' ? 0 : result === '1/2-1/2' ? 1 : result === '0-1' ? 2 : -1;
      if (at < 0 || chunk.includes('[FEN ')) continue;
      const moves = sans(chunk.slice(chunk.lastIndexOf(']') + 1));
      const id = moves.join('');
      if (moves.length < 10 || seen.has(id)) continue;
      seen.add(id);
      games++;
      const pos = Chess.default();
      for (const san of moves.slice(0, HASTA)) {
        const move = parseSan(pos, san);
        if (!move) break;
        const key = clave(pos);
        const uci = conEnroque(pos, makeUci(move));
        const here = count.get(key) ?? count.set(key, new Map()).get(key)!;
        (here.get(uci) ?? here.set(uci, [0, 0, 0]).get(uci)!)[at as 0]++;
        pos.play(move);
      }
    }
    // Lo que solo pasó una vez en un archivo no llega al mínimo.
    const out: Cuenta = {};
    for (const [key, m] of count) { let n = 0; for (const [a, b, c] of m.values()) n += a + b + c; if (n > 1) out[key] = Object.fromEntries(m); }
    process.send!({ games, out });
  });
  process.on('disconnect', () => process.exit());
} else {
  const [dir, ...files] = process.argv.slice(2) as [string, ...string[]];
  const total = new Map<string, Map<string, [number, number, number]>>();
  let games = 0;
  await new Promise<void>((resolve) => {
    let alive = Math.min(3, files.length);
    for (let i = alive; i > 0; i--) {
      const child = fork(fileURLToPath(import.meta.url), { serialization: 'advanced' });
      const feed = () => { const f = files.shift(); if (f) child.send(f); else { child.disconnect(); if (--alive === 0) resolve(); } };
      child.on('message', (m: { games: number; out: Cuenta }) => {
        games += m.games;
        for (const [key, moves] of Object.entries(m.out)) {
          const here = total.get(key) ?? total.set(key, new Map()).get(key)!;
          for (const [u, r] of Object.entries(moves)) { const t = here.get(u) ?? here.set(u, [0, 0, 0]).get(u)!; r.forEach((x, k) => { t[k as 0]! += x; }); }
        }
        feed();
      });
      feed();
    }
  });
  const nombres: string[] = [];
  const named = new Map<string, number>();
  const line = new Map<string, Set<string>>();
  for (const f of 'abcde') {
    for (const row of readFileSync(join(dir, `${f}.tsv`), 'utf8').trim().split('\n').slice(1)) {
      const [, name, pgn] = row.split('\t') as [string, string, string];
      const pos = Chess.default();
      for (const san of sans(pgn)) { const m = parseSan(pos, san)!; const key = clave(pos); (line.get(key) ?? line.set(key, new Set()).get(key)!).add(conEnroque(pos, makeUci(m))); pos.play(m); }
      const es = enEspanol(name);
      let at = nombres.indexOf(es);
      if (at < 0) at = nombres.push(es) - 1;
      named.set(clave(pos), at + 1);
    }
  }
  const nodos: Record<string, Nodo> = {};
  for (const key of new Set([...total.keys(), ...named.keys(), ...line.keys()])) {
    const moves = [...(total.get(key) ?? [])].map(([u, r]) => [u, ...r] as Seguida);
    const n = moves.reduce((a, [, x, y, z]) => a + x + y + z, 0);
    const known = line.get(key);
    if (n < POSICION && !known && !named.has(key)) continue;
    const keep = moves.filter(([u, x, y, z]) => (n >= POSICION && x + y + z >= JUGADA) || known?.has(u)).sort((a, b) => b[1] + b[2] + b[3] - a[1] - a[2] - a[3]);
    for (const u of known ?? []) if (!keep.some(([x]) => x === u)) keep.push([u, 0, 0, 0]);
    nodos[key] = [named.get(key) ?? 0, ...keep];
  }
  const text = JSON.stringify({ partidas: games, nombres, nodos } satisfies Arbol);
  writeFileSync(new URL('../public/estudios/aperturas.json', import.meta.url), text);
  console.log(games, 'partidas,', Object.keys(nodos).length, 'posiciones,', nombres.length, 'nombres,', Math.round(text.length / 1000), 'KB');
}
