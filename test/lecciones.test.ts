import { makeSquare, parseSquare } from 'chessops/util';
import { describe, expect, it } from 'vitest';
import { ancestors } from '../src/curriculum/graph.ts';
import { curriculum } from '../src/curriculum/index.ts';
import { antesDelJaque, eligeTareas, sinInjustas } from '../src/lecciones/bloque.ts';
import { construye, lecciones } from '../src/lecciones/index.ts';
import type { Leccion } from '../src/lecciones/types.ts';
import type { DetailedSkill } from '../src/curriculum/types.ts';
import type { BlockKind } from '../src/mastery/types.ts';
import { fenOf, loadLoose, play, playQuiet, reyLimita } from '../src/rules/position.ts';
import type { Notation } from '../src/rules/names.ts';
import { semilla } from '../src/tareas/azar.ts';
import type { Tarea, Vista } from '../src/tareas/types.ts';

const byId = new Map(curriculum.map((s) => [s.id, s]));
const SQUARE = /\b[a-h][1-8]\b/;
const MOVE = /\b[RDTACKQBN][a-h]?[1-8]?x?[a-h][1-8]\b|\b[a-h]x[a-h][1-8]\b|O-O|\b[a-h][18]=|[a-h][1-8][+#]/;
const KINDS: BlockKind[] = ['propia', 'examen', 'repaso'];
const ROUNDS = 25;

/** Términos que todavía no se enseñan al llegar a esta habilidad. */
function unknownTerms(id: string) {
  const known = ancestors(id, byId).add(id);
  return curriculum.filter((s) => !known.has(s.id)).flatMap((s) => s.ensena.map((c) => ({ termino: c.termino, regex: new RegExp(`(?<![\\p{L}])(?:${c.patron})(?![\\p{L}])`, 'iu') })));
}
const levelOf = (id: string): Notation => {
  const known = ancestors(id, byId);
  return known.has('notacion') ? 'es' : known.has('tablero') ? 'casillas' : 'palabras';
};
const razonDe = (t: Tarea) => (typeof t.razon === 'function' ? t.razon(t.correcta) : t.razon);
const textsOf = (t: Tarea): string[] => {
  const judged = t.revisa(t.correcta);
  const foresight = t.prevision?.(t.correcta);
  const why = razonDe(t);
  return [
    t.titulo, t.texto, t.pista ?? '', t.solucion.texto, judged.texto,
    ...(t.accion.tipo === 'opcion' ? t.accion.opciones.map((o) => o.texto) : []),
    ...('ninguna' in t.accion && t.accion.ninguna ? [t.accion.ninguna] : []),
    ...(why ? [why.pregunta, why.explica, ...why.opciones.map((o) => o.texto)] : []),
    ...(foresight ? [foresight.explica] : []),
    // Un juicio por cada opción equivocada que se puede tocar.
    ...(t.accion.tipo === 'opcion' ? t.accion.opciones.map((o) => t.revisa([o.id]).texto) : []),
  ];
};
/** La vista se puede dibujar: posición legible y jugadas previas legales. */
const draws = (v: Partial<Vista>) => {
  if (!v.fen) return;
  let pos = loadLoose(v.fen);
  for (const uci of v.previa ?? []) pos = play(pos, uci);
};

async function generated(leccion: Leccion) {
  await leccion.datos?.();
  const azar = semilla(7);
  const seen: string[] = [];
  const blocks = Array.from({ length: ROUNDS }, () => KINDS.map((kind) => {
    const ids = eligeTareas(leccion, kind, seen, azar);
    if (ids) seen.push(...ids);
    return { kind, ids };
  })).flat();
  return blocks;
}

describe.each([...lecciones.values()].map((l) => [l.id, l] as const))('lección %s', (id, leccion) => {
  const level = levelOf(id);
  const unknown = unknownTerms(id);

  it('sus reglas y bloques coinciden', () => {
    for (const kind of KINDS) expect(leccion.bloques[kind]).toHaveLength(leccion.reglas[kind].total);
    expect(byId.get(id)?.nivel).toBe('detalle');
  });

  it('antes de enseñar el jaque, el rey no le quita jugadas a nadie', async () => {
    if (!antesDelJaque(id)) return;
    const limited = new Set<string>();
    const look = (view: Partial<Vista>, answer: string[] = []) => {
      if (!view.fen || view.ocultaJaque) return;
      let pos = (view.previa ?? []).reduce(play, loadLoose(view.fen));
      const check = () => { if (reyLimita(pos)) limited.add(fenOf(pos)); };
      check();
      // En una ruta el rival no juega: tampoco debe pasar a medio camino.
      for (const uci of answer.slice(0, -1)) { pos = playQuiet(pos, uci); check(); }
    };
    for (const p of leccion.pasos) if (p.tipo === 'idea') look(p.tablero);
    const tasks = [...leccion.pasos.flatMap((p) => (p.tipo === 'haz' ? [p.tarea] : [])), ...(await generated(leccion)).flatMap(({ ids }) => ids ?? [])];
    for (const task of tasks) {
      const t = construye(leccion, task, level);
      look(t.vista, t.accion.tipo === 'ruta' && t.correcta[0] !== 'ninguna' ? t.correcta : []);
      look(t.solucion.vista ?? {});
    }
    expect([...limited]).toEqual([]);
  });

  it('nunca pone dos ideas seguidas sin algo que hacer', () => {
    const kinds = leccion.pasos.map((p) => p.tipo);
    expect(kinds.some((k, i) => k === 'idea' && kinds[i + 1] !== 'haz')).toBe(false);
    expect(kinds.filter((k) => k === 'haz').length).toBeGreaterThan(1);
  });

  it('las pantallas usan solo términos enseñados, sin guiones largos', async () => {
    await leccion.datos?.();
    const texts = leccion.pasos.flatMap((p) => {
      if (p.tipo === 'idea') {
        draws(p.tablero);
        return [p.titulo, p.rotulo, ...p.texto];
      }
      const t = construye(leccion, p.tarea, level);
      expect(t.revisa(t.correcta), p.tarea).toMatchObject({ bien: true });
      draws(t.vista);
      return textsOf(t);
    });
    const problems = texts.flatMap((text) => unknown.filter((c) => c.regex.test(text)).map((c) => `«${c.termino}» en: ${text}`));
    expect([...new Set(problems)]).toEqual([]);
    expect(texts.filter((t) => t.includes('—'))).toEqual([]);
    if (level !== 'es' && id !== 'notacion') expect(texts.filter((t) => MOVE.test(t))).toEqual([]);
  });

  it('los círculos de cada idea son los destinos reales de la pieza señalada', () => {
    for (const p of leccion.pasos) {
      if (p.tipo !== 'idea' || !p.tablero.foco || !p.tablero.destinos || p.tablero.flechas) continue;
      const pos = loadLoose((p.tablero.previa ?? []).reduce((f, uci) => fenOf(play(loadLoose(f), uci)), p.tablero.fen));
      const from = parseSquare(p.tablero.foco)!;
      if (!pos.board.get(from)) continue;
      expect([...pos.dests(from)].map(makeSquare).sort(), p.titulo).toEqual([...p.tablero.destinos].sort());
    }
  });

  it('genera bloques válidos, distintos y con textos permitidos', async () => {
    const blocks = await generated(leccion);
    const exams = blocks.filter((b) => b.kind === 'examen' && b.ids).length;
    expect(exams).toBeGreaterThanOrEqual(3);
    const ids = new Set(blocks.flatMap((b) => b.ids ?? []));
    const problems: string[] = [];
    // Las habilidades que prometen «¿Por qué jugaste eso?» lo piden también con posiciones nuevas.
    const asks = leccion.pasos.flatMap((p) => (p.tipo === 'haz' ? [p.tarea] : [])).concat([...ids]).map((task) => construye(leccion, task, level)).some((t) => razonDe(t) || t.prevision || t.candidatas);
    if (byId.get(id)?.nivel === 'detalle' && (byId.get(id) as DetailedSkill).ejercicios.some((e) => e.porque)) expect(asks, 'pide el porqué').toBe(true);
    const own = leccion.pasos.flatMap((p) => (p.tipo === 'haz' ? [p.tarea] : []));
    for (const task of [...own, ...ids]) {
      const t = construye(leccion, task, level);
      if (t.correcta.length === 0) problems.push(`${task}: no hay nada que responder`);
      const why = razonDe(t);
      if (why && (new Set(why.opciones.map((o) => o.texto)).size < why.opciones.length || why.opciones.filter((o) => o.id === why.correcta).length !== 1)) problems.push(`${task}: razones repetidas o sin la correcta`);
      if (!t.revisa(t.correcta).bien) problems.push(`${task}: rechaza su propia solución`);
      draws(t.vista);
      draws({ fen: t.vista.fen, ...t.solucion.vista });
      for (const text of textsOf(t)) {
        for (const c of unknown) if (c.regex.test(text)) problems.push(`${task}: «${c.termino}» en: ${text}`);
        if (/undefined|NaN|—/.test(text)) problems.push(`${task}: ${text}`);
        if (/\b(lo|el|un|al|del) (dama|torre)\b|\b(la|una) (peón|caballo|alfil|rey)\b/i.test(text)) problems.push(`${task}: concordancia en: ${text}`);
        if (level !== 'es' && id !== 'notacion' && MOVE.test(text)) problems.push(`${task}: notación en: ${text}`);
        if (level === 'palabras' && id !== 'tablero' && SQUARE.test(text)) problems.push(`${task}: casilla en: ${text}`);
      }
    }
    expect([...new Set(problems)].slice(0, 12)).toEqual([]);
  }, 60_000);
});

describe('ejercicios guardados por una versión anterior', () => {
  const peon = lecciones.get('peon')!;
  const unfair = 'destinos|7k/8/8/2n1b3/3P4/8/8/K7 w - - 0 1|d4';
  const fair = 'destinos|7k/8/8/2n1b3/3P4/8/8/1K6 w - - 0 1|d4';
  const attempt = { id: unfair, correcta: true, nueva: true, ayuda: false, engano: false };

  it('reconoce la pieza que no puede apartarse de su rey, el jaque y la captura prohibida al rey', () => {
    expect(reyLimita(loadLoose('7k/8/8/2n1b3/3P4/8/8/K7 w - - 0 1'))).toBe(true);
    expect(reyLimita(loadLoose('7k/8/8/2n1b3/3P4/8/8/1K6 w - - 0 1'))).toBe(false);
    expect(reyLimita(loadLoose('7k/8/8/8/4r3/8/8/4K3 w - - 0 1'))).toBe(true);
    expect(reyLimita(loadLoose('7k/8/8/8/6b1/8/4n3/4K3 w - - 0 1'))).toBe(true);
  });
  it('cambia el que falta por otro del mismo tipo y conserva los demás', () => {
    const ids = sinInjustas(peon, { tipo: 'propia', ids: [fair, unfair], repetidas: [], intentos: [] }, semilla(3))!;
    expect(ids[0]).toBe(fair);
    expect(ids[1]).toMatch(/^destinos\|/);
    expect(ids[1]).not.toBe(unfair);
  });
  it('no toca los ya contestados ni los bloques sanos', () => {
    expect(sinInjustas(peon, { tipo: 'propia', ids: [unfair, fair], repetidas: [], intentos: [attempt] }, semilla(3))).toBeUndefined();
    expect(sinInjustas(peon, { tipo: 'propia', ids: [fair], repetidas: [], intentos: [] }, semilla(3))).toBeUndefined();
  });
});
