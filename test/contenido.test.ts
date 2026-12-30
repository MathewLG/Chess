import { afterAll, describe, expect, it } from 'vitest';
import guiada from '../src/content/guiada.json' with { type: 'json' };
import { leccion } from '../src/content/leccion.ts';
import { checkExample } from '../src/validator/claims.ts';
import { checkGuided } from '../src/validator/guided.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';

const engine = createNodeEngine();
afterAll(() => engine.close());

describe('lección', () => {
  it.each(Object.entries(leccion))('la posición «%s» sostiene lo que afirma', async (_name, position) => {
    expect(await checkExample(position, engine)).toEqual([]);
  }, 30_000);

  it('en la trampa del contraste, capturar es peor que no hacerlo', async () => {
    const lines = await engine.analyse(leccion.contrasteTrampa.fen, 40);
    const capture = lines.find((l) => l.move === 'e1e5')!;
    expect(capture.reply).toBe('d6e5');
    expect(lines[0]!.score - capture.score).toBeGreaterThan(200);
  }, 30_000);
});

describe('práctica guiada', () => {
  it.each(guiada)('$fen', async (position) => {
    expect(await checkGuided(position, engine)).toEqual([]);
  });
});
