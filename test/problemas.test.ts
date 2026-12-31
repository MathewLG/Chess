import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ARCHIVO, lee, NIVELES, nivelDe, type Problema } from '../src/problemas/formato.ts';
import { archivosPara, elige, ESPERAS, esEstadoProblemas, estaVisto, inicial, marcaVisto, porRepetir, registra, repite } from '../src/problemas/motor.ts';
import tamanos from '../src/problemas/archivos.json' with { type: 'json' };
import { aCiegas, tareaDe } from '../src/problemas/tarea.ts';
import { soloCiertos } from '../src/problemas/comprueba-temas.ts';
import { CODIGO, TEMAS } from '../src/problemas/temas.ts';
import { isLegal, load, play } from '../src/rules/position.ts';

const now = new Date(2027, 0, 1, 12);
const day = (n: number) => new Date(2027, 0, 1 + n, 12);
const uno: Problema = { id: 'a', fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1', jugadas: ['a2c2', 'b1b8', 'c2c8', 'b8c8'], rating: 700, temas: ['backRankMate', 'mateIn2'] };
const servido = { archivo: '3-0', indice: 5, problema: uno };

describe('nivel y repetición', () => {
  it('sube al acertar y baja al fallar, más cuanto más sorprende', () => {
    const e = inicial(0);
    const up = registra(e, servido, true, now).nivel - e.nivel;
    const down = e.nivel - registra(e, servido, false, now).nivel;
    expect(up).toBeGreaterThan(0);
    expect(down).toBeGreaterThan(0);
    expect(up).toBeGreaterThan(down);
  });
  it('lo fallado vuelve al día siguiente y sale después de cuatro aciertos espaciados', () => {
    let e = registra(inicial(0), servido, false, now);
    expect(porRepetir(e, now)).toHaveLength(0);
    let at = 0;
    for (const wait of ESPERAS) { at += wait; expect(porRepetir(e, day(at - 1))).toHaveLength(0); expect(porRepetir(e, day(at))).toHaveLength(1); e = repite(e, 'a', true, day(at)); }
    expect(e.fallados).toEqual([]);
  });
  it('fallar otra vez lo regresa al principio', () => {
    const e = repite(repite(registra(inicial(0), servido, false, now), 'a', true, day(1)), 'a', false, day(4));
    expect(e.fallados[0]).toMatchObject({ caja: 0 });
    expect(porRepetir(e, day(5))).toHaveLength(1);
  });
  it('repetir no cambia el nivel, y el estado se puede guardar y leer', () => {
    const e = registra(inicial(0), servido, false, now);
    expect(repite(e, 'a', true, day(1)).nivel).toBe(e.nivel);
    expect(esEstadoProblemas(JSON.parse(JSON.stringify(e)))).toBe(true);
    expect(esEstadoProblemas({ ...e, vistos: { '3-0': 'zz' } })).toBe(false);
  });
  it('recuerda cuáles se vieron', () => {
    let e = inicial(0);
    for (const i of [0, 3, 4, ARCHIVO - 1]) e = marcaVisto(e, '1-0', i);
    expect([0, 1, 3, 4, 5, ARCHIVO - 1].map((i) => estaVisto(e, '1-0', i))).toEqual([true, false, true, true, false, true]);
  });
  it('elige uno sin ver del tema pedido y busca en otro nivel si ahí no hay', async () => {
    const files: Record<string, Problema[]> = { '1-0': [{ ...uno, id: 'x', temas: ['fork'] }], '2-0': [uno] };
    const load_ = async (a: string) => files[a]!;
    const sizes = [1, 1];
    const got = await elige(inicial(0), sizes, { tema: 'backRankMate' }, () => 0.5, load_);
    expect(got?.problema.id).toBe('a');
    expect(await elige(registra(inicial(0), got!, true, now), sizes, { tema: 'backRankMate' }, () => 0.5, load_)).toBeUndefined();
  });
  it('empieza a buscar por la dificultad cercana', () => {
    const [first] = archivosPara({ ...inicial(0), nivel: 1650 }, NIVELES.map(() => 1), {}, () => 0.5);
    expect(first).toBe(`${nivelDe(1500) + 1}-0`);
  });
});

describe('problema como tarea', () => {
  const t = tareaDe(uno, 'es');
  it('acepta la solución y rechaza lo demás', () => {
    expect(t.revisa(t.correcta).bien).toBe(true);
    expect(t.revisa(['b1b7']).bien).toBe(false);
    expect(t.accion.tipo === 'linea' && t.accion.responde(['b1b8'])).toBe('c2c8');
  });
  it('sin mover las piezas pide la casilla de salida y la de llegada', () => {
    const c = aCiegas(uno, 'es');
    expect(c.correcta).toEqual(['b8', 'c8']);
    expect(c.revisa(['c8', 'b8']).bien).toBe(true);
    expect(c.texto).toContain('1. Tb8+');
  });
});

describe('temas', () => {
  it('una etiqueta que el tablero contradice no se nombra', () => {
    // Torre en la columna de la dama y alfil en otra diagonal: es mate de la ópera, no de Pillsbury.
    const fen = '3r1k1r/pq3pp1/4p3/5nBp/7P/5N2/P4PP1/3R2K1 b - - 0 1';
    expect(soloCiertos(['operaMate', 'pillsburysMate', 'mateIn1'], fen, ['a7a6', 'd1d8'])).toEqual(['operaMate', 'mateIn1']);
  });
  it('cada tema tiene un código propio y una definición', () => {
    expect(new Set(CODIGO).size).toBe(CODIGO.length);
    expect(CODIGO.length).toBeGreaterThanOrEqual(TEMAS.length);
    for (const t of TEMAS) expect(t.que.endsWith('.'), t.id).toBe(true);
  });
});

const DIR = 'public/problemas/';
describe('archivos publicados', () => {
  const files = existsSync(DIR) ? readdirSync(DIR) : [];
  it('son los que la app espera', () => {
    expect(new Set(files)).toEqual(new Set(tamanos.flatMap((n: number, i: number) => Array.from({ length: n }, (_, k) => `${i + 1}-${k}.txt`))));
    expect(tamanos.length).toBe(NIVELES.length);
  });
  const ids = new Set<string>();
  it.each(NIVELES.map((_, n) => n + 1))('nivel %i: todo se puede jugar, sin repetidos y en su dificultad', (n) => {
    for (const f of files.filter((x) => x.startsWith(`${n}-`))) {
      const list = lee(readFileSync(DIR + f, 'utf8'));
      expect(list.length, f).toBe(ARCHIVO);
      for (const p of list) {
        if (ids.has(p.id) || nivelDe(p.rating) !== n - 1 || p.jugadas.length % 2 || p.temas.length === 0) throw new Error(`${f} ${p.id}`);
        ids.add(p.id);
        const ciertos = soloCiertos(p.temas, p.fen, p.jugadas);
        if (ciertos.length < p.temas.length) throw new Error(`${f} ${p.id}: el tablero contradice ${p.temas.filter((t) => !ciertos.includes(t))}`);
        let pos = load(p.fen);
        for (const u of p.jugadas) { if (!isLegal(pos, u)) throw new Error(`${f} ${p.id} ${u}`); pos = play(pos, u); }
      }
    }
  });
});
