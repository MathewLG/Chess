/**
 * Elige posiciones de finales con resultado exacto. Usa el programa de `scripts/tablas/tablas.cpp`.
 *
 *   node scripts/genera-tablas.ts <programa> <carpeta de tablas> [lote...]
 *
 * Cada posición guarda, por jugada legal, si gana (900), empata (0) o pierde (-900) y una respuesta del rival que lo demuestra.
 */
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import type { Chess } from 'chessops/chess';
import { makeSquare, parseUci } from 'chessops/util';
import type { Lote, Real } from '../src/content/types.ts';
import { casillasClave, corre } from '../src/rules/finales.ts';
import { fenOf, legalMoves, load, passTurn } from '../src/rules/position.ts';
import { arma, distancia, semilla } from '../src/tareas/azar.ts';

const [program, dir, ...solo] = process.argv.slice(2) as [string, string, ...string[]];
const toca = (lote: string) => solo.length === 0 || solo.includes(lote);
const DIR = new URL('../src/content/reales/', import.meta.url);
const azar = semilla(20261230);
const pick = <T>(l: readonly T[]): T => l[Math.floor(azar() * l.length)]!;
const sq = (files = 'abcdefgh', ranks = '12345678') => `${pick([...files])}${pick([...ranks])}`;
/** Valor para quien mueve: 1 gana, 0 empata, -1 pierde. */
type Exacta = { valor: number; jugadas: Record<string, number> };
const NEED: Record<string, string[]> = {
  KPK: ['KQK', 'KRK', 'KPK'], KPKP: ['KQK', 'KRK', 'KPK', 'KQKP', 'KRKP', 'KPKB', 'KPKN', 'KPKP'],
  KRPKR: ['KQK', 'KRK', 'KPK', 'KRKR', 'KQKR', 'KRKP', 'KRPK', 'KQRK', 'KQRKR', 'KRPKR'],
  KBPK: ['KQK', 'KRK', 'KPK', 'KQBK', 'KRBK', 'KBBK', 'KBNK', 'KBPK'], KNPK: ['KQK', 'KRK', 'KPK', 'KQNK', 'KRNK', 'KBNK', 'KNNK', 'KNPK'],
  KBPKB: ['KQK', 'KPK', 'KBKB', 'KPKB', 'KQKB', 'KQBK', 'KBPK', 'KQBKB', 'KBPKB'],
};
function consulta(tabla: string, fens: string[]): (Exacta | undefined)[] {
  const out = spawnSync(program, [dir, 'consulta', ...NEED[tabla]!], { input: `${fens.join('\n')}\n`, encoding: 'utf8', maxBuffer: 1 << 30 });
  if (out.status !== 0) throw new Error(out.stderr);
  const value = (x: string) => ({ 0: 0, 1: 1, 2: -1 })[x]!;
  return out.stdout.trim().split('\n').map((line) => {
    const [v, ...moves] = line.split(' ');
    return v === '3' ? undefined : { valor: value(v!), jugadas: Object.fromEntries(moves.map((m) => { const [u, w] = m.split(':'); return [u!, -value(w!) || 0]; })) };
  });
}
type Caso = { fen: string; pos: Chess; e: Exacta; lista: string[] };
/** Posiciones al azar de una clase, con su resultado. */
function casos(tabla: string, n: number, piezas: () => [string, string][]): Caso[] {
  const fens: string[] = [];
  while (fens.length < n) {
    const pieces = piezas();
    const squares = Object.fromEntries(pieces.map(([s, l]) => [s, l]));
    if (Object.keys(squares).length < pieces.length) continue;
    const fen = arma(squares, azar() < 0.5 ? 'w' : 'b');
    if (fen) fens.push(fen);
  }
  const all = consulta(tabla, fens);
  return fens.flatMap((fen, i) => { const e = all[i]; return e && Object.keys(e.jugadas).length > 0 ? [{ fen, pos: load(fen), e, lista: Object.keys(e.jugadas).filter((u) => e.jugadas[u] === e.valor) }] : []; });
}
const king = (pos: Chess, c: 'white' | 'black') => makeSquare(pos.board.kingOf(c)!);
const pawn = (pos: Chess, c: 'white' | 'black' = 'white') => makeSquare([...pos.board.pieces(c, 'pawn')][0]!);
const rango = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const rank = (s: string) => Number(s[1]);

const lotes = new Map<Lote, Real[]>();
const usadas = new Set<string>();
/** Guarda hasta `n` casos, con sus jugadas y la respuesta que castiga cada error. */
function guarda(lote: Lote, tabla: string, t: string, n: number, list: Caso[], extra: (c: Caso) => Partial<Real> = () => ({})) {
  const chosen: Caso[] = [];
  for (const c of list) { if (chosen.length >= n) break; const key = c.fen.split(' ').slice(0, 2).join(' '); if (usadas.has(key)) continue; usadas.add(key); chosen.push(c); }
  const after = chosen.map((c) => Object.keys(c.e.jugadas).map((u) => { const p = c.pos.clone(); p.play(parse(u)); return fenOf(p); }));
  const replies = consulta(tabla, after.flat());
  let k = 0;
  const rows = chosen.map((c, i): Real => {
    const j: NonNullable<Real['j']> = {};
    for (const u of Object.keys(c.e.jugadas)) {
      const r = replies[k++];
      // Fuera de la tabla (coronó o quedó otra clase de final) no se guarda respuesta.
      const reply = r && Object.keys(r.jugadas).find((x) => r.jugadas[x] === r.valor);
      j[u] = [c.e.jugadas[u]! * 900, reply ?? null];
    }
    return { id: `${lote}-${t}-${i + 1}`, fen: c.fen, t, j, ...extra(c) };
  });
  if (rows.length < n) console.log(`! ${lote} ${t}: ${rows.length} de ${n}`);
  lotes.set(lote, [...(lotes.get(lote) ?? []), ...rows]);
}
const parse = (u: string) => parseUci(u)!;
/** Decisión real: pocas jugadas conservan el resultado y hay varias que lo echan a perder. */
const decide = (c: Caso) => c.lista.length === 1 && Object.keys(c.e.jugadas).length >= 4;
const quieta = (c: Caso) => !c.pos.isCheck() && !c.pos.isEnd();

const white = (c: Caso) => c.pos.turn === 'white';
const gana = (c: Caso) => c.e.valor === (white(c) ? 1 : -1);
const mio = (c: Caso, v: number) => c.e.valor === v && decide(c);
const near = (a: string, b: string, n: number) => distancia(a, b) <= n;
/** Nada se captura de inmediato: la pregunta es el final, no una pieza colgada. */
const sinCaptura = (c: Caso) => { const cap = (p: Chess) => legalMoves(p).some((u) => p.board.occupied.has(parse(u).to)); try { return !cap(c.pos) && !cap(passTurn(c.pos)); } catch { return false; } };

if (['finalpeon', 'carrera', 'zugzwang'].some(toca)) {
  // --- Rey y peón contra rey
  const kpk = casos('KPK', 60_000, () => { const p = sq('abcdefgh', '23456'); return [[p, 'P'], [sq(), 'K'], [sq(), 'k']]; }).filter((c) => quieta(c) && distancia(king(c.pos, 'white'), pawn(c.pos)) <= 2 && distancia(king(c.pos, 'black'), pawn(c.pos)) <= 3 && rank(king(c.pos, 'black')) >= rank(pawn(c.pos)));
  guarda('finalpeon', 'KPK', 'gana', 60, kpk.filter((c) => white(c) && c.e.valor === 1 && decide(c)));
  guarda('finalpeon', 'KPK', 'empata', 60, kpk.filter((c) => !white(c) && c.e.valor === 0 && decide(c)));
  guarda('finalpeon', 'KPK', 'juicio-g', 50, kpk.filter(gana));
  guarda('finalpeon', 'KPK', 'juicio-e', 50, kpk.filter((c) => c.e.valor === 0));
  guarda('finalpeon', 'KPK', 'partida-g', 30, kpk.filter((c) => white(c) && c.e.valor === 1 && rank(pawn(c.pos)) <= 4 && !'ah'.includes(pawn(c.pos)[0]!)));
  guarda('finalpeon', 'KPK', 'partida-e', 30, kpk.filter((c) => !white(c) && c.e.valor === 0 && rank(pawn(c.pos)) <= 4 && rank(king(c.pos, 'white')) > rank(pawn(c.pos))));
  // La regla de las casillas clave se comprueba en todas las posiciones: rey ahí, gana sin importar el turno.
  const key = kpk.filter((c) => casillasClave(pawn(c.pos)).includes(king(c.pos, 'white')) && !legalMoves(c.pos).some((u) => !white(c) && u.slice(2, 4) === pawn(c.pos)));
  console.log('casillas clave que no ganan:', key.filter((c) => !gana(c)).map((c) => c.fen).slice(0, 5), 'de', key.length);

  // --- Carrera
  const race = casos('KPK', 40_000, () => [[sq('abcdefgh', '3456'), 'P'], [sq('abcdefgh', '1234'), 'K'], [sq(), 'k']]).filter((c) => quieta(c) && distancia(king(c.pos, 'white'), pawn(c.pos)) >= 4 && distancia(king(c.pos, 'black'), pawn(c.pos)) >= 2);
  const reglaBien = race.filter((c) => corre(c.pos).alcanza === !gana(c));
  console.log('regla del cuadrado correcta en', reglaBien.length, 'de', race.length);
  const cerca = (c: Caso) => Math.abs(corre(c.pos).margen) <= 1;
  guarda('carrera', 'KPK', 'alcanza', 60, reglaBien.filter((c) => !gana(c) && cerca(c)));
  guarda('carrera', 'KPK', 'escapa', 60, reglaBien.filter((c) => gana(c) && cerca(c)));
  guarda('carrera', 'KPK', 'atrapa', 50, race.filter((c) => !white(c) && c.e.valor === 0 && c.lista.length <= 2 && Object.keys(c.e.jugadas).length >= 5));
  const kpkp = casos('KPKP', 60_000, () => [[sq('abcdefgh', '23456'), 'P'], [sq('abcdefgh', '34567'), 'p'], [sq(), 'K'], [sq(), 'k']]).filter(quieta);
  guarda('carrera', 'KPKP', 'dos-gana', 50, kpkp.filter((c) => mio(c, 1)));
  guarda('carrera', 'KPKP', 'dos-empata', 40, kpkp.filter((c) => mio(c, 0)));

  // --- Zugzwang: el mismo tablero, otro resultado según a quién le toca
  const otroTurno = (list: Caso[], tabla: string) => {
    const flips = list.map((c) => { try { return fenOf(passTurn(c.pos)); } catch { return '8/8/8/8/8/8/8/Kk6 w - - 0 1'; } });
    const r = consulta(tabla, flips);
    return list.filter((c, i) => r[i] !== undefined && -r[i]!.valor !== c.e.valor && -r[i]!.valor > c.e.valor);
  };
  /** A quien le toca le gustaría pasar. */
  // Al azar casi no salen: se buscan con los reyes cerca y los peones frenados.
  const junto = (s: string, dc: number, dr: number) => { const [f, r] = [s.charCodeAt(0) + pick(rango(-dc, dc)), Number(s[1]) + pick(rango(-dr, dr))]; return f < 97 || f > 104 || r < 1 || r > 8 ? s : `${String.fromCharCode(f)}${r}`; };
  const kpkZ = kpk.concat(casos('KPK', 60_000, () => { const p = sq('abcdefgh', '23456'); return [[p, 'P'], [junto(p, 2, 3), 'K'], [junto(p, 2, 4), 'k']]; }).filter((c) => quieta(c) && rank(king(c.pos, 'black')) >= rank(pawn(c.pos))));
  const kpkpZ = kpkp.concat(casos('KPKP', 100_000, () => { const p = sq('abcdefgh', '3456'); const q = `${p[0]}${Number(p[1]) + 1}`; return [[p, 'P'], [q, 'p'], [junto(p, 3, 2), 'K'], [junto(q, 3, 2), 'k']]; }).filter(quieta));
  const zug = otroTurno(kpkZ, 'KPK').filter((c) => !c.pos.isCheck());
  const zug2 = otroTurno(kpkpZ, 'KPKP').filter((c) => !c.pos.isCheck());
  guarda('zugzwang', 'KPK', 'espera', 45, zug);
  guarda('zugzwang', 'KPKP', 'espera2', 45, zug2);
  const noZug = (list: Caso[], tabla: string) => { const bad = new Set(otroTurno(list, tabla)); return list.filter((c) => !bad.has(c)); };
  guarda('zugzwang', 'KPK', 'normal', 30, noZug(kpk.slice(0, 3000), 'KPK'));
  guarda('zugzwang', 'KPKP', 'normal2', 30, noZug(kpkp.slice(0, 3000), 'KPKP'));
  // La única jugada que gana deja al rival en zugzwang.
  const pone = (list: Caso[], tabla: string) => {
    const own = list.filter((c) => mio(c, 1));
    const next = own.map((c) => { const p = c.pos.clone(); p.play(parse(c.lista[0]!)); return p; });
    const pass = consulta(tabla, next.map((p) => { try { return fenOf(passTurn(p)); } catch { return '8/8/8/8/8/8/8/Kk6 w - - 0 1'; } }));
    return own.filter((_, i) => pass[i] !== undefined && pass[i]!.valor <= 0 && !next[i]!.isCheck());
  };
  guarda('zugzwang', 'KPK', 'pone', 45, pone(kpkZ, 'KPK'));
  guarda('zugzwang', 'KPKP', 'pone2', 45, pone(kpkpZ, 'KPKP'));
}
if (toca('torre')) {
  // --- Torre y peón contra torre
  const krpkr = casos('KRPKR', 120_000, () => [[sq('abcdefgh', '34567'), 'P'], [sq(), 'K'], [sq(), 'R'], [sq(), 'k'], [sq(), 'r']]).filter((c) => quieta(c) && near(king(c.pos, 'white'), pawn(c.pos), 2) && near(king(c.pos, 'black'), pawn(c.pos), 3));
  // Sin coronación inmediata: la tabla no guarda qué pasa con cada pieza nueva.
  const torre = krpkr.filter((c) => sinCaptura(c) && !legalMoves(c.pos).some((u) => u.length > 4));
  guarda('torre', 'KRPKR', 'gana', 60, torre.filter((c) => white(c) && mio(c, 1)));
  guarda('torre', 'KRPKR', 'empata', 60, torre.filter((c) => !white(c) && mio(c, 0)));
  guarda('torre', 'KRPKR', 'juicio-g', 40, torre.filter(gana));
  guarda('torre', 'KRPKR', 'juicio-e', 40, torre.filter((c) => c.e.valor === 0));
  const file = (s: string) => s.charCodeAt(0);
  const lucena = casos('KRPKR', 60_000, () => { const f = pick([...'bcdefg']); const cut = pick([-2, 2, 3, -3]); const kf = String.fromCharCode(f.charCodeAt(0) + cut); return kf < 'a' || kf > 'h' ? [['a1', 'K'], ['a1', 'k']] : [[`${f}7`, 'P'], [`${f}8`, 'K'], [`${kf}${pick(['7', '8', '6'])}`, 'k'], [`${String.fromCharCode(f.charCodeAt(0) + Math.sign(cut) * (Math.abs(cut) - 1))}${pick([...'1234'])}`, 'R'], [`${String.fromCharCode(f.charCodeAt(0) - Math.sign(cut))}${pick([...'123'])}`, 'r']]; }).filter((c) => quieta(c) && white(c) && c.e.valor === 1 && sinCaptura(c) && file(pawn(c.pos)) > 97);
  guarda('torre', 'KRPKR', 'lucena', 30, lucena);
  const philidor = casos('KRPKR', 60_000, () => { const f = pick([...'bcdefg']); const r = pick(['4', '5']); return [[`${f}${r}`, 'P'], [`${String.fromCharCode(f.charCodeAt(0) + pick([-1, 0, 1]))}${Number(r) + pick([0, -1])}`, 'K'], [`${f}8`, 'k'], [`${pick([...'abcdefgh'])}7`, 'R'], [`${pick([...'abgh'])}6`, 'r']]; }).filter((c) => quieta(c) && !white(c) && c.e.valor === 0);
  guarda('torre', 'KRPKR', 'philidor', 30, philidor);
}
if (toca('menores')) {
  // --- Piezas menores
  const dark = (s: string) => (s.charCodeAt(0) - 97 + rank(s)) % 2 === 1;
  const kbpk = casos('KBPK', 60_000, () => [[sq('ah', '23456'), 'P'], [sq(), 'K'], [sq(), 'B'], [sq(), 'k']]).filter((c) => quieta(c) && near(king(c.pos, 'black'), pawn(c.pos), 4) && !legalMoves(c.pos).some((u) => c.pos.board.occupied.has(parse(u).to)));
  const buen = (c: Caso) => dark([...c.pos.board.bishop].map(makeSquare)[0]!) === dark(`${pawn(c.pos)[0]}8`);
  guarda('menores', 'KBPK', 'color-g', 30, kbpk.filter((c) => buen(c) && gana(c)));
  guarda('menores', 'KBPK', 'color-e', 45, kbpk.filter((c) => !buen(c) && c.e.valor === 0));
  guarda('menores', 'KBPK', 'rincon', 40, kbpk.filter((c) => !white(c) && !buen(c) && c.e.valor === 0 && c.lista.length <= 2 && Object.keys(c.e.jugadas).length >= 3));
  guarda('menores', 'KBPK', 'cierra', 40, kbpk.filter((c) => white(c) && mio(c, 1)));
  const kbpkb = casos('KBPKB', 80_000, () => [[sq('bcdefg', '3456'), 'P'], [sq(), 'K'], [sq(), 'B'], [sq(), 'k'], [sq(), 'b']]).filter((c) => quieta(c) && near(king(c.pos, 'white'), pawn(c.pos), 2) && sinCaptura(c));
  const colores = (c: Caso) => { const [a, b] = (['white', 'black'] as const).map((x) => dark(makeSquare([...c.pos.board.pieces(x, 'bishop')][0]!))); return a === b; };
  guarda('menores', 'KBPKB', 'mismo-g', 40, kbpkb.filter((c) => colores(c) && gana(c)));
  guarda('menores', 'KBPKB', 'distinto-e', 40, kbpkb.filter((c) => !colores(c) && c.e.valor === 0));
  guarda('menores', 'KBPKB', 'bloquea', 50, kbpkb.filter((c) => !white(c) && mio(c, 0)));
  guarda('menores', 'KBPKB', 'gana', 40, kbpkb.filter((c) => white(c) && mio(c, 1)));
  const knpk = casos('KNPK', 40_000, () => [[sq('abcdefgh', '34567'), 'P'], [sq(), 'K'], [sq(), 'N'], [sq(), 'k']]).filter((c) => quieta(c) && near(king(c.pos, 'black'), pawn(c.pos), 3));
  guarda('menores', 'KNPK', 'caballo', 40, knpk.filter((c) => white(c) && mio(c, 1)));
}

for (const [lote, list] of lotes) {
  writeFileSync(new URL(`${lote}.json`, DIR), `[\n${list.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`);
  console.log(lote, list.length);
}
