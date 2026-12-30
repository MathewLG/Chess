import { afterAll, describe, expect, it } from 'vitest';
import { ancestors, checkGraph } from '../src/curriculum/graph.ts';
import { curriculum } from '../src/curriculum/index.ts';
import type { DetailedSkill, MapSkill, Skill, ThinkingStep } from '../src/curriculum/types.ts';
import { checkExample } from '../src/validator/claims.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';

const node = (id: string, prerequisitos: string[], extra: Partial<MapSkill> = {}): Skill => ({
  nivel: 'mapa', etapa: 1, id, titulo: id, objetivo: id, prerequisitos, ensena: [], ...extra,
});

describe('grafo del currículo', () => {
  it('no tiene ciclos, huecos ni conceptos usados antes de enseñarse', () => {
    expect(checkGraph(curriculum)).toEqual([]);
  });

  it('detecta ciclos', () => {
    const problems = checkGraph([node('inicio', []), node('x', ['y']), node('y', ['x'])]);
    expect(problems.filter((p) => p.includes('ciclo'))).toHaveLength(2);
  });

  it('detecta prerrequisitos inexistentes', () => {
    expect(checkGraph([node('inicio', []), node('x', ['nada'])])).toEqual(['x: prerrequisito inexistente "nada"']);
  });

  it('detecta un concepto usado antes de enseñarse', () => {
    const teaches = node('b', ['a'], { ensena: [{ id: 'clavada', termino: 'clavada', patron: 'clavadas?' }] });
    const problems = checkGraph([node('a', [], { objetivo: 'Encuentra la clavada.' }), teaches]);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('usa "clavada" antes de enseñarlo');
  });

  it('entrena todos los pasos del método antes de terminar la etapa 3 y en cada etapa posterior', () => {
    const steps: ThinkingStep[] = ['observar', 'evaluar', 'candidatas', 'calcular', 'decidir', 'revisar'];
    const trained = new Set(curriculum.filter((s) => s.etapa <= 3).flatMap((s) => s.piensa ?? []));
    expect(steps.filter((s) => !trained.has(s))).toEqual([]);
    for (let etapa = 4; etapa <= 11; etapa++) {
      expect(curriculum.some((s) => s.etapa === etapa && s.piensa?.length), `etapa ${etapa}`).toBe(true);
    }
  });
});

describe('forma de enseñar', () => {
  const detailed = curriculum.filter((s): s is DetailedSkill => s.nivel === 'detalle');

  it('cada habilidad tiene lección, ejemplo y al menos una práctica dirigida', () => {
    const isGame = (fuente: string) => fuente === 'partida' || fuente === 'mini-partida';
    const incomplete = detailed.filter((s) =>
      s.explicacion.length === 0 || s.ejemplos.length === 0 || s.ejercicios.length < 2 || s.ejercicios.every((e) => isGame(e.fuente)));
    expect(incomplete.map((s) => s.id)).toEqual([]);
  });

  it('pide el porqué al menos una vez en cada habilidad de las etapas 2 y 3', () => {
    const missing = detailed.filter((s) => s.etapa >= 2 && !s.ejercicios.some((e) => e.porque));
    expect(missing.map((s) => s.id)).toEqual([]);
  });

  it('propone mini-partidas desde el jaque y partidas completas solo con todas las reglas', () => {
    const byId = new Map(curriculum.map((s) => [s.id, s]));
    const allRules = detailed.filter((s) => s.etapa === 1 && s.id !== 'primera-partida').map((s) => s.id);
    const required = { 'mini-partida': [...ancestors('jaque', byId), 'jaque'], partida: allRules };
    for (const skill of detailed) {
      const known = ancestors(skill.id, byId).add(skill.id);
      for (const { fuente } of skill.ejercicios) {
        if (fuente !== 'partida' && fuente !== 'mini-partida') continue;
        expect(required[fuente].filter((id) => !known.has(id)), `${skill.id}: ${fuente}`).toEqual([]);
      }
    }
  });
});

describe('ejemplos', () => {
  const engine = createNodeEngine();
  afterAll(() => engine.close());
  const detailed = curriculum.filter((s): s is DetailedSkill => s.nivel === 'detalle');

  it.each(detailed.map((s) => [s.id, s] as const))('%s: posiciones legales y afirmaciones verdaderas', async (_, skill) => {
    const problems = (await Promise.all(skill.ejemplos.map((e) => checkExample(e, engine)))).flat();
    expect(problems).toEqual([]);
  }, 120_000);

  it('rechaza una afirmación falsa y una posición ilegal', async () => {
    const fen = '6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1';
    expect(await checkExample({ fen, texto: '', afirma: [{ tipo: 'mejor-unica', jugada: 'e1e7' }] }, engine)).toHaveLength(1);
    expect(await checkExample({ fen: '8/8/8/8/8/8/8/K7 w - - 0 1', texto: '', afirma: [] }, engine)).toHaveLength(1);
  }, 60_000);
});
