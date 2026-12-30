import { describe, expect, it } from 'vitest';
import { arrowsFor, describePiece, diagnose, isCorrect, outcome, type Answer, type Reasoning } from '../src/analysis/diagnosis.ts';
import type { TrainingPosition } from '../src/content/types.ts';
import { load } from '../src/rules/position.ts';

/** Alfil de g4 colgado; peón de d5 defendido por el caballo de b6 y el peón de c6. */
const captura: TrainingPosition = {
  id: 'captura', tipo: 'captura', fen: 'r4rk1/pp3ppp/1np5/3p4/6b1/2N5/PPP1BPPP/R4RK1 w - - 0 1',
  mejor: 'e2g4', trampas: ['c3d5'],
  jugadas: { e2g4: [320, 'f8e8'], c3d5: [-250, 'c6d5'], a2a3: [0, 'g4e2'] },
  amenaza: ['g4e2', 50],
};
/** Caballo de e5 defendido por el peón de d6. */
const nada: TrainingPosition = {
  id: 'nada', tipo: 'nada', fen: '5rk1/ppp2ppp/3p4/4n3/8/2N5/PPP2PPP/4R1K1 w - - 0 1',
  mejor: 'c3d5', trampas: ['e1e5'],
  jugadas: { c3d5: [0, 'c7c6'], e1e5: [-400, 'd6e5'] },
  amenaza: ['e5c4', 30],
};
const reasoning = (r: Partial<Reasoning>): Reasoning => ({ candidatas: [], razon: 'no-se', ...r });
const classOf = (p: TrainingPosition, answer: Answer, r: Partial<Reasoning>) => diagnose(p, answer, reasoning(r), 'es')?.clase;

describe('qué pasó en el tablero', () => {
  it('acepta solo la captura buena, o ninguna cuando no hay', () => {
    expect(isCorrect(captura, 'e2g4')).toBe(true);
    expect(isCorrect(captura, null)).toBe(false);
    expect(isCorrect(nada, null)).toBe(true);
    expect(isCorrect(nada, 'c3d5')).toBe(false);
  });

  it('explica la captura defendida con la cuenta de material', () => {
    const result = outcome(nada, 'e1e5', 'es');
    expect(result).toMatchObject({ correcta: false, gravedad: 'grave', respuesta: 'd6e5' });
    expect(result.efecto).toBe('El rival recaptura con dxe5. Recibes 3 puntos y entregas 5. Pierdes material.');
  });

  it('el efecto no revela la solución antes del segundo intento', () => {
    for (const answer of ['c3d5', null]) expect(outcome(captura, answer, 'es').efecto).not.toMatch(/g4/);
  });

  it('respeta la notación elegida', () => {
    expect(outcome(captura, 'e2g4', 'es').efecto).toContain('Axg4');
    expect(outcome(captura, 'e2g4', 'en').efecto).toContain('Bxg4');
  });
});

describe('por qué falló el razonamiento', () => {
  it('no diagnostica nada si jugada y razón son correctas', () => {
    expect(classOf(captura, 'e2g4', { candidatas: ['e2g4'], respuesta: null, razon: 'sin-defensa' })).toBeUndefined();
    expect(classOf(nada, null, { razon: 'todo-defendido' })).toBeUndefined();
  });

  it('jugada correcta con razón equivocada: concepto faltante', () => {
    expect(classOf(captura, 'e2g4', { candidatas: ['e2g4'], respuesta: null, razon: 'vale-mas' })).toBe('concepto-faltante');
  });

  it('candidata omitida', () => {
    expect(classOf(captura, 'c3d5', { candidatas: ['c3d5'], respuesta: 'c6d5', razon: 'vale-mas' })).toBe('candidata-omitida');
    expect(classOf(captura, null, { razon: 'todo-defendido' })).toBe('candidata-omitida');
  });

  it('cálculo incompleto', () => {
    const d = diagnose(nada, 'e1e5', reasoning({ candidatas: ['e1e5'], respuesta: null, razon: 'sin-defensa' }), 'es');
    expect(d).toMatchObject({ clase: 'calculo-incompleto', repasar: 'defendida' });
    expect(d!.texto).toContain('dxe5');
  });

  it('mala evaluación', () => {
    expect(classOf(nada, 'e1e5', { candidatas: ['e1e5'], respuesta: 'd6e5', razon: 'vale-mas' })).toBe('mala-evaluacion');
  });

  it('concepto faltante', () => {
    expect(classOf(nada, 'e1e5', { candidatas: ['e1e5'], respuesta: 'd6e5', razon: 'sin-defensa' })).toBe('concepto-faltante');
    expect(classOf(captura, null, { candidatas: ['e2g4'], razon: 'todo-defendido' })).toBe('concepto-faltante');
  });

  it('admite que no puede clasificar', () => {
    const d = diagnose(nada, 'e1e5', reasoning({ candidatas: ['e1e5'], respuesta: 'd6e5' }), 'es');
    expect(d!.clase).toBe('sin-clasificar');
    expect(d!.texto).toContain('Txe5, dxe5');
  });

  it('amenaza no vista gana a las demás, salvo que se haya nombrado', () => {
    // La dama negra de b2 ya amenazaba la torre de a1.
    const p: TrainingPosition = {
      id: 'amenaza', tipo: 'nada', fen: '6k1/2p3pp/3p4/4n3/8/6P1/1q3P1P/R3R1K1 w - - 0 1', mejor: 'a1d1', trampas: ['e1e5'],
      jugadas: { a1d1: [100, 'b2c3'], e1e5: [-900, 'b2a1'] }, amenaza: ['b2a1', 900],
    };
    expect(classOf(p, 'e1e5', { candidatas: ['e1e5'], respuesta: null, razon: 'sin-defensa' })).toBe('amenaza-no-vista');
    expect(classOf(p, 'e1e5', { candidatas: ['e1e5'], respuesta: 'b2a1', razon: 'no-se' })).toBe('sin-clasificar');
  });
});

describe('evidencia', () => {
  it('describe atacantes y defensores con el género correcto', () => {
    expect(describePiece(load(captura.fen), 'd5', 'es')).toBe('Lo ataca el caballo de c3; lo defienden el caballo de b6 y el peón de c6.');
    expect(describePiece(load(captura.fen), 'g4', 'es')).toBe('Lo ataca el alfil de e2; nadie lo defiende.');
    expect(describePiece(load('4k3/8/8/3b4/8/8/8/3QK3 w - - 0 1'), 'd5', 'es')).toBe('Lo ataca la dama de d1; nadie lo defiende.');
    expect(describePiece(load(captura.fen), 'a8', 'es')).toBe('Nadie la ataca; la defienden el caballo de b6 y la torre de f8.');
  });

  it('dibuja una flecha por pieza', () => {
    expect(arrowsFor(load(captura.fen), 'd5').map((a) => `${a.papel} ${a.desde}`).sort()).toEqual(['ataca c3', 'defiende b6', 'defiende c6']);
  });
});
