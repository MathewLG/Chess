/**
 * Comprueba con Stockfish el repertorio de `src/content/repertorio.ts` y prepara sus posiciones.
 *
 *   node scripts/genera-repertorio.ts
 *
 * `blancas` y `negras`: posiciones donde toca jugar. `sorpresa`: el rival se sale de la línea con un error que se puede aprovechar.
 */
import { writeFileSync } from 'node:fs';
import { Chess } from 'chessops/chess';
import { parseSan } from 'chessops/san';
import { makeUci } from 'chessops/util';
import { winLoss } from '../src/analysis/score.ts';
import { buenas } from '../src/content/reales.ts';
import { REPERTORIO } from '../src/content/repertorio.ts';
import type { Real } from '../src/content/types.ts';
import { conEnroque, fenOf, play } from '../src/rules/position.ts';
import { motorNativo } from '../src/validator/nativo.ts';
import { todas } from '../src/validator/reales.ts';

let nodes = 700_000;
const engine = motorNativo(() => nodes);
const rows = new Map<string, Real>();
const surprises = new Map<string, Real>();
const problems: string[] = [];
const seen = new Map<string, NonNullable<Real['j']>>();
const analiza = async (pos: Chess) => { const key = fenOf(pos); return seen.get(key) ?? seen.set(key, await todas(pos, engine)).get(key)!; };
for (const a of REPERTORIO) {
  let pos: Chess = Chess.default();
  const line: string[] = [];
  for (const [i, san] of a.jugadas.split(' ').entries()) {
    const move = parseSan(pos, san);
    if (!move) throw new Error(`${a.id}: no se entiende ${san}`);
    const uci = conEnroque(pos, makeUci(move));
    nodes = 700_000;
    const j = await analiza(pos);
    const best = Math.max(...Object.values(j).map(([v]) => v));
    if (pos.turn === a.bando) {
      const loss = winLoss(best, j[uci]![0]);
      if (loss >= 5 || !buenas(j).includes(uci)) problems.push(`${a.id}: ${san} pierde ${loss.toFixed(1)} (mejor ${Object.keys(j).find((u) => j[u]![0] === best)})`);
      const key = fenOf(pos);
      const t = a.bando === 'white' ? 'blancas' : 'negras';
      if (i > 0 && !rows.has(`${t}${key}`)) rows.set(`${t}${key}`, { id: `${a.id}-${i}`, fen: key, t, l: [uci], j, q: [a.id, String(i)] });
    } else if (i >= 2) {
      // Errores del rival que parecen naturales: desarrollan o avanzan, pero permiten algo.
      const wrong = Object.keys(j).filter((u) => u !== uci && winLoss(best, j[u]![0]) >= 14 && j[u]![0] > -500).sort((x, y) => j[y]![0] - j[x]![0]).slice(0, 6);
      for (const u of wrong) {
        const next = play(pos, u);
        if (next.isCheck() || surprises.has(fenOf(next))) continue;
        nodes = 60_000;
        const quick = buenas(await todas(next, engine));
        if (quick.length > 2) continue;
        nodes = 700_000;
        const k = await analiza(next);
        if (buenas(k).length <= 2 && Math.max(...Object.values(k).map(([v]) => v)) >= 90) surprises.set(fenOf(next), { id: `${a.id}-${i}-${u}`, fen: fenOf(pos), previa: u, t: 'sorpresa', j: k, q: [a.id, String(i)] });
      }
    }
    pos = play(pos, uci);
    line.push(uci);
  }
}
engine.close();

const all = [...rows.values(), ...[...surprises.values()].slice(0, 90)];
writeFileSync(new URL('../src/content/reales/repertorio.json', import.meta.url), `[\n${all.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`);
console.log(rows.size, 'posiciones,', surprises.size, 'sorpresas');
console.log(problems.join('\n') || 'todas las jugadas propias están entre las buenas');
