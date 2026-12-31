import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { curriculum } from '../src/curriculum/index.ts';
import { ESTUDIOS, PARTIDAS } from '../src/estudios/carga.ts';
import { conNotacion, type EstudioListo, type Ficha, type Paso } from '../src/estudios/formato.ts';
import { capituloPendiente, juzga, siguienteEstudio, sonEstudios, terminaCapitulo, tocaRepetir } from '../src/estudios/motor.ts';
import { isLegal, load, play } from '../src/rules/position.ts';
import { leeCapitulo, revisaEstudio } from '../src/validator/estudios.ts';

const base = { titulo: 'x', texto: ['x'], fen: '6k1/5ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1' };
const falla = (linea: string, extra = {}) => () => leeCapitulo({ ...base, linea, ...extra }, 'prueba');

describe('lectura de un estudio', () => {
  it('lee comentarios, preguntas, variantes y marcas', () => {
    const { capitulo } = leeCapitulo({ ...base, linea: '{?¿Cómo?} >Tb8#! {Mate.} (h3 {Tranquila.} h6)' }, 'prueba');
    expect(capitulo.pasos).toEqual([{ u: 'b1b8', b: 1, q: '¿Cómo?', n: '!', t: 'Mate.', v: [[{ u: 'h2h3', t: 'Tranquila.' }, { u: 'h7h6' }]] }]);
  });
  it('rechaza lo que no se puede jugar, lo que nombra mal y lo que no cierra', () => {
    expect(falla('Ta8')).toThrow('no se puede jugar');
    expect(falla('Tb7', { texto: ['Con [Dh5] ganas.'] })).toThrow('nombra');
    expect(falla('Tb7 (h3')).toThrow('paréntesis');
    expect(falla('Tb7 >h6')).toThrow('del rival');
    expect(falla('Tb7', { acaba: 'mate' })).toThrow('no es mate');
  });
  it('compara cada afirmación con el análisis', () => {
    const e = (linea: string) => ({ id: 'p', area: 'Finales' as const, titulo: 'x', resumen: 'x', antes: 'x', capitulos: [{ ...base, linea }] });
    const j = { b1b8: [99_999, null], b1b7: [500, 'h7h6'], h2h3: [480, 'h7h6'] } as Record<string, [number, string | null]>;
    expect(revisaEstudio(e('>Tb8#!'), () => j).problemas).toEqual([]);
    expect(revisaEstudio(e('>h3'), () => j).problemas[0]).toContain('no es buena');
    expect(revisaEstudio(e('Tb8#?'), () => j).problemas[0]).toContain('no es un error');
    expect(revisaEstudio(e('>Tb8#'), () => undefined).faltan).toHaveLength(1);
  });
  it('escribe las jugadas en la notación elegida', () => {
    expect(conNotacion('Con [Dxf7#] y no [Cf3].', 'en')).toBe('Con Qxf7# y no Nf3.');
    expect(conNotacion('Con [Dxf7#].', 'es')).toBe('Con Dxf7#.');
  });
});

describe('avance de los estudios', () => {
  const f = { id: 'a', capitulos: 2, antes: 'rey' } as Ficha;
  const day = (n: number) => new Date(2027, 0, 1 + n, 12);
  it('se repite a las dos semanas y a los dos meses', () => {
    let all = terminaCapitulo({}, f, 0, [1, 2], day(0));
    expect(capituloPendiente(all.a, 2)).toBe(1);
    all = terminaCapitulo(all, f, 1, [3, 3], day(1));
    expect(all.a).toMatchObject({ vueltas: 1, ultima: [4, 5], ronda: {} });
    expect(tocaRepetir(all.a, day(14))).toBe(false);
    expect(tocaRepetir(all.a, day(15))).toBe(true);
    all = terminaCapitulo(terminaCapitulo(all, f, 0, [2, 2], day(15)), f, 1, [3, 3], day(15));
    expect(tocaRepetir(all.a, day(74))).toBe(false);
    expect(tocaRepetir(all.a, day(75))).toBe(true);
    expect(sonEstudios(JSON.parse(JSON.stringify(all)))).toBe(true);
    expect(siguienteEstudio([f], all, () => true, day(20))).toBeUndefined();
    expect(siguienteEstudio([f], {}, () => false, day(0))).toBeUndefined();
  });
  it('acepta otra jugada que conserva lo mismo y explica la que no', () => {
    const p: Paso = { u: 'a', j: { a: [300, 'x'], b: [290, 'x'], c: [0, 'y'] } };
    expect(juzga(p, 'b')).toEqual({ bien: true, igual: false });
    expect(juzga(p, 'c')).toEqual({ bien: false, valor: 0, mejor: 300, respuesta: 'y' });
  });
});

describe('estudios publicados', () => {
  const DIR = 'public/estudios/';
  const all = [...ESTUDIOS, ...PARTIDAS];
  const skills = new Set(curriculum.map((s) => s.id));
  it('cada archivo tiene su ficha y cada ficha su archivo', () => {
    const files = existsSync(DIR) ? readdirSync(DIR).filter((x) => x !== 'aperturas.json') : [];
    expect(new Set(files)).toEqual(new Set(all.map((f) => `${f.id}.json`)));
    expect(new Set(all.map((f) => f.id)).size).toBe(all.length);
    for (const f of all) expect(skills.has(f.antes), f.id).toBe(true);
  });
  it('todas las jugadas, variantes y respuestas se pueden jugar, y la pedida está entre las buenas', () => {
    const walk = (from: ReturnType<typeof load>, pasos: Paso[], where: string) => {
      let pos = from;
      for (const p of pasos) {
        if (!isLegal(pos, p.u)) throw new Error(`${where} ${p.u}`);
        for (const v of p.v ?? []) walk(pos, v, where);
        if (p.b) {
          if (!p.j?.[p.u] || !juzga({ ...p, u: 'otra' }, p.u).bien) throw new Error(`${where} ${p.u}: no es de las buenas`);
          for (const [u, [, r]] of Object.entries(p.j)) if (!isLegal(pos, u) || (r && !isLegal(play(pos, u), r))) throw new Error(`${where} ${u} ${r}`);
        }
        pos = play(pos, p.u);
      }
    };
    for (const f of all) {
      const e = JSON.parse(readFileSync(`${DIR}${f.id}.json`, 'utf8')) as EstudioListo;
      expect(e.capitulos.length).toBe(f.capitulos);
      expect(e.capitulos.flatMap((c) => c.pasos).filter((p) => p.b).length).toBe(f.jugadas);
      e.capitulos.forEach((c, i) => walk(load(c.fen), c.pasos, `${f.id} ${i + 1}`));
    }
  });
});

describe('partidas para adivinar', () => {
  const games = PARTIDAS.map((f) => ({ ...f, partida: (JSON.parse(readFileSync(`public/estudios/${f.id}.json`, 'utf8')) as EstudioListo).partida! }));
  const year = (s: string) => Number(/\d{4}$/.exec(s)?.[0]);
  it('nadie juega fuera de sus años: cada persona cabe en una carrera de verdad', () => {
    const by = new Map<string, number[]>();
    for (const { partida: p } of games) for (const who of [p.blancas, p.negras]) by.set(who, [...(by.get(who) ?? []), year(p.lugar)]);
    for (const [who, years] of by) {
      expect(Math.min(...years), who).toBeGreaterThan(1840);
      // Lasker ganó torneos de 1892 a 1935 y Korchnói jugó sesenta años.
      expect(Math.max(...years) - Math.min(...years), who).toBeLessThan(60);
    }
  });
  it('ningún nombre queda a medias ni escrito de dos maneras', () => {
    const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const seen = new Map<string, string>();
    /** Personas distintas con el mismo apellido. */
    const HOMONIMOS = new Set(['byrne', 'sokolov', 'torre', 'lasker', 'muller']);
    const surname = new Map<string, string>();
    const written = ESTUDIOS.flatMap((f) => { const p = (JSON.parse(readFileSync(`public/estudios/${f.id}.json`, 'utf8')) as EstudioListo).partida; return p ? [p.blancas, p.negras] : []; });
    for (const who of [...written, ...games.flatMap(({ partida: p }) => [p.blancas, p.negras])]) {
      const last = plain(who.split(' ').at(-1)!);
      if (!HOMONIMOS.has(last)) expect(surname.get(last) ?? who, last).toBe(who);
      surname.set(last, who);
    }
    for (const { id, titulo, partida: p } of games) for (const who of [p.blancas, p.negras]) {
      expect(who, id).not.toMatch(/^(von|van|te|de|dus)$|,|\?|\d/i);
      expect(seen.get(plain(who)) ?? who, id).toBe(who);
      seen.set(plain(who), who);
      expect(plain(titulo), id).toContain(plain(who.split(' ').at(-1)!));
    }
  });
});
