import { afterAll, describe, expect, it } from 'vitest';
import { estadoDe } from '../src/analysis/meta.ts';
import { clasifica, MAX_MOMENTOS, peores, queConviene, relato, revisa, type Momento } from '../src/analysis/revision.ts';
import { siguientePastor } from '../src/analysis/rival.ts';
import { ancestors } from '../src/curriculum/graph.ts';
import { curriculum } from '../src/curriculum/index.ts';
import { load, play } from '../src/rules/position.ts';
import { isInCourse } from '../src/ui/skills.ts';
import { nivelSugerido } from '../src/ui/game.tsx';
import type { SavedGame } from '../src/storage/state.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';

const INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const engine = createNodeEngine('lite-single', 60_000);
afterAll(() => engine.close());

describe('revisión de una partida', () => {
  it('elige como máximo tres momentos, los más caros, en orden', () => {
    const moves = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6', 'd2d3', 'f8c5', 'c2c3', 'd7d6'];
    // Valores para quien tiene el turno: las blancas pierden mucho en 0, 2, 4 y 6.
    const values = [0, 200, 0, 300, 0, 400, 0, 500, 0, 0, 0];
    expect(peores(INICIO, moves, 'white', values)).toEqual([2, 4, 6]);
    expect(peores(INICIO, moves, 'black', values)).toHaveLength(MAX_MOMENTOS);
  });

  it('señala el mate del pastor que no se vio', async () => {
    const moves = ['e2e4', 'e7e5', 'd1h5', 'b8c6', 'f1c4', 'g8f6', 'h5f7'];
    const { momentos: [m, ...rest], analisis } = await revisa(INICIO, moves, 'black', (fen, lines) => engine.analyse(fen, lines));
    expect(rest).toEqual([]);
    expect(analisis.c[5]).toBe('grave');
    expect(analisis.v.at(-1)).toBe(100_000);
    expect(m).toMatchObject({ indice: 5, jugada: 'g8f6', respuesta: 'h5f7', clase: 'amenaza-no-vista', practicar: 'defender-mate' });
    expect(queConviene([m!])).toBe('defender-mate');
  }, 30_000);

  it.each([
    ['mate propio que se escapó', '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', 'a1a7', 'a1a8', undefined, undefined, 'mate-en-uno'],
    ['casilla peligrosa', '4k3/8/2p5/8/8/2N5/8/4K3 w - - 0 1', 'c3d5', 'c3e4', 'c6d5', undefined, 'casilla-segura'],
    ['amenaza que ya estaba', '4k3/8/8/2p5/3N4/8/P7/4K3 w - - 0 1', 'a2a3', 'd4b5', 'c5d4', 'c5d4', 'amenaza'],
    ['captura que cuesta más', '4k3/2p5/3p4/8/8/8/3R4/4K3 w - - 0 1', 'd2d6', 'e1e2', 'c7d6', undefined, 'intercambios'],
    ['captura que no se vio', '4k3/8/8/3n4/8/8/3R4/4K3 w - - 0 1', 'e1e2', 'd2d5', undefined, undefined, 'capturar-gratis'],
  ])('clasifica: %s', (_name, fen, move, best, reply, threat, skill) => {
    expect(clasifica(load(fen), move, best, reply, threat).practicar).toBe(skill);
  });

  it('solo manda a habilidades del curso y habla con palabras ya enseñadas', () => {
    const known = ancestors('primera-partida', new Map(curriculum.map((s) => [s.id, s]))).add('primera-partida');
    const unknown = curriculum.filter((s) => !known.has(s.id)).flatMap((s) => s.ensena.map((c) => new RegExp(`(?<![\\p{L}])(?:${c.patron})(?![\\p{L}])`, 'iu')));
    const base = { indice: 0, j: {} };
    const moments: Momento[] = [
      { ...base, fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', jugada: 'a1a7', clase: 'candidata-omitida', practicar: 'mate-en-uno' },
      { ...base, fen: '4k3/8/8/2p5/3N4/8/P7/4K3 w - - 0 1', jugada: 'a2a3', respuesta: 'c5d4', clase: 'amenaza-no-vista', practicar: 'amenaza' },
      { ...base, fen: '4k3/8/8/3n4/8/8/3R4/4K3 w - - 0 1', jugada: 'e1e2', respuesta: 'd5f4', clase: 'candidata-omitida', practicar: 'capturar-gratis' },
      { ...base, fen: '4k3/8/8/3n4/8/8/3R4/4K3 w - - 0 1', jugada: 'e1e2', respuesta: 'd5f4', clase: 'sin-clasificar', practicar: 'rutina' },
      { ...base, fen: 'k7/8/8/8/8/8/2Q5/K7 w - - 0 1', jugada: 'c2c7', clase: 'calculo-incompleto', practicar: 'ahogado' },
    ];
    for (const m of moments) {
      expect(isInCourse(m.practicar)).toBe(true);
      const text = relato(m, 'es');
      expect(unknown.filter((r) => r.test(text)), text).toEqual([]);
    }
  });
});

describe('rival', () => {
  it('sube o baja el nivel sugerido después de dos resultados iguales', () => {
    const g = (nivel: number, resultado: SavedGame['resultado']): SavedGame => ({ nivel, resultado, bando: 'white', jugadas: [], dia: '2027-01-01' });
    expect(nivelSugerido()).toBe(1);
    expect(nivelSugerido([g(2, 'ganada')])).toBe(2);
    expect(nivelSugerido([g(2, 'ganada'), g(2, 'ganada')])).toBe(3);
    expect(nivelSugerido([g(2, 'perdida'), g(2, 'perdida')])).toBe(1);
    expect(nivelSugerido([g(1, 'ganada'), g(2, 'ganada')])).toBe(2);
  });

  it.each([['white', ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'a7a6'], 'h5f7'], ['black', ['a2a3', 'e7e5', 'h2h3', 'f8c5', 'b2b3', 'd8h4', 'a3a4'], 'h4f2']] as const)('intenta el mate del pastor con %s', (side, moves, mate) => {
    let pos = load(INICIO);
    for (const uci of moves) {
      if (pos.turn === side) expect(siguientePastor(pos)).toBe(uci);
      pos = play(pos, uci);
    }
    expect(siguientePastor(pos)).toBe(mate);
    expect(play(pos, mate).isCheckmate()).toBe(true);
  });

  it('no regala la dama por insistir', () => {
    const pos = ['e2e4', 'e7e5', 'f1c4', 'g8f6'].reduce(play, load(INICIO));
    expect(siguientePastor(pos)).toBeUndefined();
  });

  it('la escalera se pierde si capturan una torre', () => {
    const fen = '8/8/8/3k4/8/8/7R/K5R1 w - - 0 1';
    const meta = { bando: 'white', gana: 'mate', nivel: 6, maximo: 15, conserva: true } as const;
    expect(estadoDe(fen, meta, ['g1g4', 'd5e5', 'g4e4', 'e5e4']).resultado).toBe('perdida');
    expect(estadoDe(fen, meta, ['g1g4', 'd5e5']).resultado).toBe('sigue');
  });
});
