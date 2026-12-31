/** Etapas 4 a 11: cada posición guardada cumple, según las reglas del juego, lo que su ejercicio afirma. */
import { PENDIENTES } from '../src/curriculum/pendientes.ts';
import { readFileSync } from 'node:fs';
import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import { describe, expect, it } from 'vitest';
import { BIG_LOSS, winLoss } from '../src/analysis/score.ts';
import { buenas, posicionDe } from '../src/content/reales.ts';
import type { Lote, Real } from '../src/content/types.ts';
import { aislados, columnaAbierta, doblados, esPuesto, estructuraDe, factores, filaDe, peones, peorPieza, retrasados, semiabierta, type Factor } from '../src/rules/posicional.ts';
import { isLegal, legalMoves, load, matesInOne, material, passTurn, play } from '../src/rules/position.ts';
import { patrones } from '../src/rules/patrones.ts';
import { atraida, clavadas, despejada, interferida, rayosX, descubiertos, destino, enfiladas, entrega, esJaqueDoble, horquilla, origen, piezasAtrapadas, sinDefensor } from '../src/rules/temas.ts';

const LOTES = [
  'horquilla', 'clavada', 'enfilada', 'descubierto', 'defensor', 'atrapada', 'sacrificio', 'combinacion',
  'refuta', 'quieta', 'intermedia', 'compara', 'ramas', 'largo', 'tranquila',
  'finalpeon', 'carrera', 'zugzwang', 'torre', 'menores', 'reyactivo', 'simplifica',
  'desarrollo', 'centro', 'reyseguro', 'castiga', 'repertorio',
  'factores', 'peorpieza', 'columnas', 'debiles', 'menor', 'cambios', 'prevenir',
  'estructura', 'rupturas', 'tipicas', 'ataque',
  'criticos', 'modelo', 'incierto', 'reloj', 'transforma', 'compensa', 'defensa',
  'atraccion', 'interferencia', 'despeje', 'rayosx', 'corona', 'coz', 'torrealfil', 'torrecaballo', 'alfiles', 'damasola', 'septima',
  'peondebil', 'reycentro', 'enroquecorto', 'enroquelargo', 'finpeones', 'fintorres', 'finalfiles', 'fincaballos', 'findamas',
].filter((l) => !Object.values(PENDIENTES).includes(l)) as Lote[];
const read = (lote: string) => JSON.parse(readFileSync(new URL(`../src/content/reales/${lote}.json`, import.meta.url), 'utf8')) as Real[];
const all = new Map(LOTES.map((l) => [l, read(l)]));
const failing = (lote: Lote, ok: (r: Real, pos: Chess) => boolean) => (Object.values(PENDIENTES).includes(lote) ? [] : all.get(lote)!).filter((r) => !ok(r, posicionDe(r))).map((r) => r.id);
const roleOf = (pos: Chess, s: string) => pos.board.getRole(parseSquare(s)!);
const rival = (pos: Chess) => (pos.turn === 'white' ? 'black' as const : 'white' as const);
const lead = (pos: Chess, c: 'white' | 'black') => material(pos, c) - material(pos, c === 'white' ? 'black' : 'white');
const same = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();
const capta = (pos: Chess, u: string) => roleOf(pos, destino(u)) !== undefined;
const mejor = (r: Real) => Object.keys(r.j!).reduce((a, b) => (r.j![b]![0] > r.j![a]![0] ? b : a));

describe('posiciones de las etapas 4 a 11', () => {
  it('ninguna se repite entre grupos', () => {
    const seen = new Map<string, string>();
    const repeated: string[] = [];
    for (const [lote, list] of all) for (const r of list) {
      const p = posicionDe(r);
      const key = `${[...p.board].map(([s, x]) => `${s}${x.color[0]}${x.role}`).join()}${p.turn}`;
      if (seen.has(key)) repeated.push(`${lote}:${r.id} = ${seen.get(key)}`); else seen.set(key, `${lote}:${r.id}`);
    }
    expect(repeated).toEqual([]);
  });
  it.each(LOTES)('%s: jugadas legales y análisis coherente', (lote) => {
    expect(all.get(lote)!.length).toBeGreaterThan(60);
    expect(failing(lote, (r, pos) => {
      if (r.previa && !isLegal(load(r.fen), r.previa)) return false;
      if (pos.isEnd()) return false;
      if (r.j && Object.entries(r.j).some(([u, [, reply]]) => !isLegal(pos, u) || (reply && !isLegal(play(pos, u), reply)))) return false;
      if (r.a && r.a[0].some((u) => !isLegal(passTurn(pos), u))) return false;
      // En `refuta` la línea empieza después de la jugada que falla.
      let here = lote === 'refuta' && r.t === 'falla' ? play(pos, r.s!) : pos;
      for (const u of r.l ?? []) { if (!isLegal(here, u)) return false; here = play(here, u); }
      return true;
    })).toEqual([]);
  });
  it.each(['horquilla', 'clavada', 'enfilada', 'descubierto', 'defensor', 'atrapada', 'sacrificio', 'combinacion', 'intermedia', 'ramas', 'largo', 'tranquila', 'castiga', 'ataque', 'defensa', 'reyactivo', 'simplifica', 'desarrollo', 'centro', 'reyseguro', 'peorpieza', 'columnas', 'debiles', 'rupturas', 'tipicas', 'modelo', 'prevenir', 'transforma', ...LOTES.slice(LOTES.indexOf('atraccion'))] as Lote[])('%s: la jugada enseñada está entre las mejores', (lote) => {
    expect(failing(lote, (r) => buenas(r.j!).includes(r.l![0]!) && buenas(r.j!).length <= 4)).toEqual([]);
  });
  it('horquilla, clavada, enfilada, descubierto, defensor y atrapada: el tema existe', () => {
    expect(failing('horquilla', (r, p) => same(horquilla(p, r.l![0]!), r.q!))).toEqual([]);
    expect(failing('clavada', (r, p) => clavadas(r.t === 'aprovecha' ? p : play(p, r.l![0]!), rival(p)).some((c) => same([c.atacante, c.delante, c.detras], r.q!)))).toEqual([]);
    expect(failing('enfilada', (r, p) => enfiladas(play(p, r.l![0]!), rival(p)).some((c) => same([c.atacante, c.delante, c.detras], r.q!)))).toEqual([]);
    expect(failing('descubierto', (r, p) => (r.t === 'doble' ? esJaqueDoble(p, r.l![0]!) : descubiertos(p, r.l![0]!).some((d) => d.desde === r.q![0] && d.hasta === r.q![1])))).toEqual([]);
    expect(failing('defensor', (r, p) => sinDefensor(p, r.l!)?.clase === r.t)).toEqual([]);
    expect(failing('atrapada', (r, p) => same(piezasAtrapadas(play(p, r.l![0]!)), r.q!))).toEqual([]);
  });
  it('atracción, interferencia, despeje, rayos X y coronación: el tema existe', () => {
    expect(failing('atraccion', (r, p) => { const x = atraida(p, r.l!); return x !== undefined && x.casilla === r.q![0] && x.quien === r.t; })).toEqual([]);
    expect(failing('interferencia', (r, p) => { const x = interferida(p, r.l!); return x !== undefined && [x.corte, x.defensor, x.objetivo].join() === r.q!.join(); })).toEqual([]);
    expect(failing('despeje', (r, p) => { const x = despejada(p, r.l!); return x !== undefined && x.clase === r.t && [x.libre, x.usa].join() === r.q!.join(); })).toEqual([]);
    expect(failing('rayosx', (r, p) => { const x = rayosX(p, r.l!); return x !== undefined && [x.desde, x.en, x.hasta].join() === r.q!.join(); })).toEqual([]);
    expect(failing('corona', (r) => r.l!.some((u, i) => i % 2 === 0 && u.length > 4 && destino(u) === r.q![0] && u[4] === r.q![1]))).toEqual([]);
  });
  it('figuras de mate: la línea termina en la figura anunciada y no hay otro mate más corto', () => {
    for (const lote of ['coz', 'torrealfil', 'torrecaballo', 'alfiles', 'damasola', 'septima'] as Lote[]) expect(failing(lote, (r, p) => {
      const [figura, cuanto] = r.t.split('-');
      return patrones(r.l!.reduce(play, p)).some((x) => x === figura) && (cuanto === 'una') === (r.l!.length === 1) && (cuanto === 'una' || matesInOne(p).length === 0);
    })).toEqual([]);
  });
  it('ataques: el rey rival está donde dice la lección', () => {
    const king = (p: Chess) => makeSquare(p.board.kingOf(rival(p))!);
    expect(failing('peondebil', (r, p) => destino(r.l![0]!) === (p.turn === 'white' ? 'f7' : 'f2') && roleOf(p, destino(r.l![0]!)) === 'pawn')).toEqual([]);
    expect(failing('reycentro', (_r, p) => 'de'.includes(king(p)[0]!))).toEqual([]);
    expect(failing('enroquecorto', (_r, p) => 'gh'.includes(king(p)[0]!))).toEqual([]);
    expect(failing('enroquelargo', (_r, p) => 'abc'.includes(king(p)[0]!))).toEqual([]);
    for (const lote of ['peondebil', 'reycentro', 'enroquecorto', 'enroquelargo'] as Lote[]) expect(failing(lote, (r, p) => { const end = r.l!.reduce(play, p); return r.t === 'mate' ? end.isCheckmate() : lead(end, p.turn) > lead(p, p.turn); })).toEqual([]);
  });
  it('finales de partidas: solo quedan las piezas anunciadas y el valor es el que se afirma', () => {
    for (const [lote, role] of [['finpeones', undefined], ['fintorres', 'rook'], ['finalfiles', 'bishop'], ['fincaballos', 'knight'], ['findamas', 'queen']] as const) expect(failing(lote, (r, p) => {
      const rest = [...p.board.occupied.diff(p.board.king).diff(p.board.pawn)].map((s) => p.board.getRole(s));
      const v = r.j![mejor(r)]![0];
      return rest.length === (role ? 2 : 0) && rest.every((x) => x === role) && (r.t === 'gana' ? v >= 200 : Math.abs(v) <= 60);
    })).toEqual([]);
  });
  it('sacrificio y ataque: se entrega y se cobra', () => {
    expect(failing('sacrificio', (r, p) => { const end = r.l!.reduce(play, p); return entrega(p, r.l![0]!) >= 2 && (r.t === 'mate' ? end.isCheckmate() : lead(end, p.turn) > lead(p, p.turn)); })).toEqual([]);
    expect(failing('tranquila', (r, p) => !capta(p, r.l![0]!) && !play(p, r.l![0]!).isCheck())).toEqual([]);
  });
  it('intermedia: había recaptura y la mejor jugada es otra', () => {
    expect(failing('intermedia', (r, p) => r.q!.every((u) => isLegal(p, u)) && !r.q!.includes(r.l![0]!))).toEqual([]);
  });
  it('compara y refuta: la jugada que falla pierde de verdad', () => {
    expect(failing('compara', (r) => { const v = Object.values(r.j!).map(([x]) => x); return winLoss(Math.max(...v), Math.min(...v)) >= 18; })).toEqual([]);
    expect(failing('refuta', (r) => r.t !== 'falla' || winLoss(r.j![mejor(r)]![0], r.j![r.s!]![0]) >= BIG_LOSS)).toEqual([]);
  });
  it('finales: los errores cambian el resultado exacto', () => {
    for (const lote of ['finalpeon', 'carrera', 'zugzwang', 'torre', 'menores'] as Lote[]) expect(failing(lote, (r, p) => same(Object.keys(r.j!), legalMoves(p)) && Object.values(r.j!).every(([v]) => [900, 0, -900].includes(v)))).toEqual([]);
  });
  it('rey activo y cambio: mueve la pieza que se anuncia', () => {
    expect(failing('reyactivo', (r, p) => roleOf(p, origen(r.l![0]!)) === 'king')).toEqual([]);
    expect(failing('simplifica', (r, p) => capta(p, r.l![0]!) && destino(r.l![1]!) === destino(r.l![0]!))).toEqual([]);
  });
  it('apertura: la clase de jugada es la anunciada', () => {
    expect(failing('desarrollo', (r, p) => roleOf(p, origen(r.l![0]!)) === ({ caballo: 'knight', alfil: 'bishop', enroque: 'king' } as Record<string, string>)[r.t])).toEqual([]);
    expect(failing('centro', (r, p) => roleOf(p, origen(r.l![0]!)) === 'pawn')).toEqual([]);
    expect(failing('reyseguro', (r) => (destino(r.l![0]!)[0] === 'c') === (r.t === 'largo'))).toEqual([]);
  });
  it('estrategia: columnas, puestos, peor pieza y factores', () => {
    expect(failing('columnas', (r, p) => { const to = destino(r.l![0]!); return r.t === 'septima' ? filaDe(to, p.turn) === 7 : r.t === 'abierta' ? columnaAbierta(p, to) : semiabierta(p, to, p.turn); })).toEqual([]);
    expect(failing('debiles', (r, p) => esPuesto(p, r.s!, p.turn))).toEqual([]);
    expect(failing('peorpieza', (r, p) => peorPieza(p, p.turn) === r.s)).toEqual([]);
    expect(failing('factores', (r, p) => { const v = r.j![mejor(r)]![0]; return Math.sign(factores(p)[r.t as Factor]) === Math.sign(p.turn === 'white' ? v : -v); })).toEqual([]);
    for (const lote of ['menor', 'cambios'] as Lote[]) expect(failing(lote, (r) => buenas(r.j!).includes(r.s!) === (r.t === 'cambia'))).toEqual([]);
  });
  it('planes: estructuras y rupturas', () => {
    expect(failing('estructura', (r, p) => { const c = r.s as 'white' | 'black'; const f = { aislado: aislados, doblados, retrasado: retrasados }; return Object.entries(f).every(([k, g]) => (k === r.t ? same(g(p, c), r.q!) : g(p, c).length === 0)); })).toEqual([]);
    expect(failing('rupturas', (r, p) => { const to = destino(r.l![0]!); return r.q!.length > 0 && r.q!.every((s) => peones(p, rival(p)).includes(s) && filaDe(s, p.turn) === filaDe(to, p.turn) + 1); })).toEqual([]);
    expect(failing('tipicas', (r, p) => { const e = estructuraDe(p); return e?.tipo === r.t && e.de === r.s; })).toEqual([]);
  });
  it('análisis y preparación: errores, compensación y transformación', () => {
    expect(failing('criticos', (r, p) => { const line = r.q![1]!.split(' '); const end = line.reduce(play, load(r.q![0]!)); return JSON.stringify([...end.board]) === JSON.stringify([...p.board]) && winLoss(r.j![mejor(r)]![0], r.j![r.l![0]!]![0]) >= BIG_LOSS; })).toEqual([]);
    expect(failing('modelo', (r, p) => JSON.stringify([...r.q![1]!.split(' ').reduce(play, load(r.q![0]!)).board]) === JSON.stringify([...p.board]))).toEqual([]);
    expect(failing('compensa', (_r, p) => lead(p, p.turn) < 0)).toEqual([]);
    expect(failing('incierto', (r) => buenas(r.j!).length >= 4 && !buenas(r.j!).includes(r.s!))).toEqual([]);
    expect(failing('transforma', (r, p) => (r.t === 'devuelve' ? entrega(p, r.l![0]!) >= 1 : capta(p, r.l![0]!)))).toEqual([]);
  });
  it('las posiciones de partidas dicen de dónde salen', () => {
    for (const lote of ['desarrollo', 'factores', 'columnas', 'modelo', 'tipicas', 'criticos', 'incierto'] as Lote[]) expect(failing(lote, (r) => Boolean(r.f?.[2] && r.f[3].startsWith('https://lichess.org/')))).toEqual([]);
    // Donde se enseña un error no aparece el nombre de quien lo cometió.
    expect(failing('criticos', (r) => r.f![0] === '' && r.f![1] === '')).toEqual([]);
  });
});
