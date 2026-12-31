/**
 * Repite la revisión de las posiciones reales de todo el curso con el Stockfish completo, distinto del que las eligió.
 *
 *   npm run validar:etapas -- [lote...]     # informa y falla si hay problemas
 *   npm run validar:etapas -- [lote...] --retirar
 *   npm run validar:etapas -- [lote...] --nuevas   # solo las que no están en el último commit
 *
 * Los mates (mate1, apoyo, pasillo, mate2) no pasan por aquí: `test/reales.test.ts` los demuestra con las reglas.
 */
import { execFileSync, fork } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SMALL_LOSS, winLoss } from '../src/analysis/score.ts';
import { buenas, posicionDe } from '../src/content/reales.ts';
import type { Real } from '../src/content/types.ts';
import { capturasEn, saldo } from '../src/rules/cambios.ts';
import { factores, type Factor } from '../src/rules/posicional.ts';
import { fenOf, legalMoves, load, material, passTurn, play } from '../src/rules/position.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';
import { ANALISIS } from '../src/validator/reales.ts';

const WORKERS = Number(process.env.HILOS ?? 4);
const NODES = 400_000;
/** Tolerancia entre los dos motores, en puntos de probabilidad de ganar. */
const MARGEN = 10;
const BASICOS = ['salvar', 'amenaza', 'responde', 'evaluar', 'rutina', 'defender', 'temprano', 'contadas'];
/** Resultado exacto calculado con tablas: aquí solo se compara el signo. */
const EXACTOS = ['finalpeon', 'carrera', 'zugzwang', 'torre', 'menores'];
/** Lo que se guarda no es el análisis de todas las jugadas, sino una comparación. */
const PARCIALES = ['refuta', 'quieta', 'compara', 'factores', 'compensa'];
const COMPLETOS = ['horquilla', 'clavada', 'enfilada', 'descubierto', 'defensor', 'atrapada', 'sacrificio', 'combinacion', 'intermedia', 'ramas', 'largo', 'tranquila', 'reyactivo', 'simplifica', 'desarrollo', 'centro', 'reyseguro', 'castiga', 'repertorio', 'peorpieza', 'columnas', 'debiles', 'menor', 'cambios', 'prevenir', 'rupturas', 'tipicas', 'ataque', 'criticos', 'modelo', 'incierto', 'reloj', 'transforma', 'defensa', 'atraccion', 'interferencia', 'despeje', 'rayosx', 'corona', 'coz', 'torrealfil', 'torrecaballo', 'alfiles', 'damasola', 'septima', 'peondebil', 'reycentro', 'enroquecorto', 'enroquelargo', 'finpeones', 'fintorres', 'finalfiles', 'fincaballos', 'findamas'];
const LOTES = [...BASICOS, ...EXACTOS, ...PARCIALES, ...COMPLETOS];
/** Jugada que el ejercicio presenta como error. */
const errorDe = (lote: string, r: Real) => (lote === 'criticos' ? r.l![0] : lote === 'incierto' || ((lote === 'menor' || lote === 'cambios') && r.t !== 'cambia') ? r.s : undefined);
interface Pieza { lote: string; id: string; r?: Real; grupo?: string }

if (process.send) {
  const engine = createNodeEngine('single', NODES);
  const top = (fen: string, lines: number) => engine.analyse(fen, lines);

  /** Pérdida de una jugada frente a la mejor. */
  const pierde = async (pos: ReturnType<typeof load>, uci: string) => {
    const lines = await top(fenOf(pos), legalMoves(pos).length);
    return { best: lines[0]!, loss: winLoss(lines[0]!.score, lines.find((l) => l.move === uci)?.score ?? lines[0]!.score) };
  };
  const parcial = async (lote: string, r: Real): Promise<string[]> => {
    const pos = posicionDe(r);
    const lead = (material(pos, pos.turn) - material(pos, pos.turn === 'white' ? 'black' : 'white')) * 100;
    if (lote === 'refuta' || lote === 'compara') {
      const { loss } = await pierde(pos, r.s!);
      if (lote === 'refuta' && r.t === 'sirve') return loss < MARGEN ? [] : [`${r.s} no se sostiene (${loss.toFixed(0)})`];
      return loss >= (lote === 'refuta' ? 15 : 10) ? [] : [`${r.s} no es error (${loss.toFixed(0)})`];
    }
    const [best] = await top(fenOf(pos), 1);
    if (lote === 'quieta') return r.t === 'si' ? (Math.abs(best!.score - lead) <= 160 ? [] : ['la posición no está quieta']) : best!.score >= lead + 180 ? [] : ['no hay nada que ganar'];
    if (lote === 'factores') { const w = pos.turn === 'white' ? best!.score : -best!.score; return Math.sign(w) === Math.sign(factores(pos)[r.t as Factor]) && Math.abs(w) >= 45 ? [] : [`la ventaja no se confirma (${w})`]; }
    return (r.t === 'si' ? best!.score >= -80 : best!.score <= -70) ? [] : [`compensación dudosa (${best!.score})`];
  };
  const exacto = async (r: Real): Promise<string[]> => {
    const [best] = await top(r.fen, 1);
    const value = Math.max(...Object.values(r.j!).map(([v]) => v));
    if (value > 0) return best!.score >= 100 ? [] : [`debería ganar y da ${best!.score}`];
    if (value < 0) return best!.score <= -100 ? [] : [`debería perder y da ${best!.score}`];
    return Math.abs(best!.score) < 20_000 ? [] : [`debería ser tablas y da ${best!.score}`];
  };
  /** Las siguientes jugadas de la línea también son las mejores o casi. */
  const linea = async (r: Real): Promise<string[]> => {
    let here = play(posicionDe(r), r.l![0]!);
    for (const [i, u] of r.l!.entries()) {
      if (i === 0) continue;
      if (i % 2 === 0 && !play(here, u).isCheckmate()) {
        const { best, loss } = await pierde(here, u);
        if (loss > MARGEN) return [`jugada ${i + 1} de la línea: ${best.move}, no ${u}`];
      }
      here = play(here, u);
    }
    return [];
  };
  const revisa = async ({ lote, id, r, grupo }: Pieza): Promise<string[]> => {
    if (lote === 'contadas') return cuenta(id, grupo!);
    if (EXACTOS.includes(lote)) return exacto(r!);
    if (PARCIALES.includes(lote)) return parcial(lote, r!);
    const pos = posicionDe(r!);
    if (lote === 'evaluar') return (await ANALISIS.evaluar!(r!, engine)) ? [] : ['la evaluación no se confirma'];
    const problems: string[] = [];
    if (r!.j) {
      const lines = await top(fenOf(pos), legalMoves(pos).length);
      const good = buenas(r!.j);
      if (!good.includes(lines[0]!.move) && !(COMPLETOS.includes(lote) && good.some((u) => winLoss(lines[0]!.score, lines.find((l) => l.move === u)!.score) < SMALL_LOSS / 2))) problems.push(`mejor jugada ${lines[0]!.move}, no ${good}`);
      for (const u of good) if (winLoss(lines[0]!.score, lines.find((l) => l.move === u)!.score) > MARGEN) problems.push(`${u} no es buena`);
      const bad = COMPLETOS.includes(lote) ? errorDe(lote, r!) : undefined;
      if (bad) { const loss = winLoss(lines[0]!.score, lines.find((l) => l.move === bad)!.score); if (loss < (lote === 'menor' || lote === 'cambios' ? 4 : 12)) problems.push(`${bad} no es error (${loss.toFixed(0)})`); }
    }
    if (COMPLETOS.includes(lote) && r!.l && r!.l.length > 1) problems.push(...await linea(r!));
    if (r!.a) {
      const lines = await top(fenOf(passTurn(pos)), 3);
      if (!r!.a[0].includes(lines[0]!.move) && r!.t !== 'nada') problems.push(`amenaza ${lines[0]!.move}, no ${r!.a[0]}`);
    }
    for (const [u, replies] of Object.entries(r!.r ?? {})) {
      const [best] = await top(fenOf(play(pos, u)), 1);
      if (!replies.includes(best!.move) && !COMPLETOS.includes(lote)) problems.push(`respuesta a ${u}: ${best!.move}, no ${replies}`);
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
  /** Lo del último commit ya pasó por aquí. */
  const old = (lote: string) => new Set(!args.includes('--nuevas') || lote === 'contadas' ? [] : (JSON.parse(execFileSync('git', ['show', `HEAD:src/content/reales/${lote}.json`], { encoding: 'utf8', maxBuffer: 1 << 28 })) as Real[]).map((r) => r.id));
  const queue: Pieza[] = wanted.flatMap((lote): Pieza[] => { const known = old(lote); return lote === 'contadas'
    ? Object.entries(read(lote) as Record<string, string[]>).flatMap(([grupo, ids]) => ids.map((id) => ({ lote, id, grupo })))
    : (read(lote) as Real[]).filter((r) => (r.j || r.a) && !known.has(r.id)).map((r) => ({ lote, id: r.id, r })); });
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
        if (queue.length % 200 === 0) console.log(`quedan ${queue.length}`);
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
