import { describe, expect, it } from 'vitest';
import { comoDefiende, comoSalva, matesDelRival } from '../src/analysis/respuestas.ts';
import { caja } from '../src/rules/caja.ts';
import { cambio, enRiesgo, saldo, secuencia } from '../src/rules/cambios.ts';
import { load, matesInOne } from '../src/rules/position.ts';
import { tablaDe } from '../src/validator/finales-exactos.ts';

const W = (rows: string) => load(`${rows} w - - 0 1`);

describe('cuenta de un intercambio', () => {
  it('pieza sin defensa', () => expect(saldo(W('4k3/8/8/3n4/8/8/3R4/4K3'), 'd2d5')).toBe(3));
  it('torre por caballo defendido por un peón', () => expect(saldo(W('4k3/8/2p5/3n4/8/8/3R4/4K3'), 'd2d5')).toBe(-2));
  it('peón por peón', () => expect(saldo(W('4k3/8/2p5/3p4/2P5/8/8/4K3'), 'c4d5')).toBe(0));
  it('dos atacantes contra un defensor', () => expect(cambio(W('4k3/8/2p5/3n4/4P3/8/3R4/4K3'), 'd5')).toBe(3));
  it('nadie está obligado a seguir: el rival se detiene cuando pierde', () => {
    // Alfil captura peón defendido por la torre; detrás del alfil hay otra torre.
    const pos = W('3rk3/8/8/3p4/8/1B6/3R4/4K3');
    expect(saldo(pos, 'b3d5')).toBe(1);
    expect(secuencia(pos, 'b3d5')).toEqual(['b3d5', 'd8d5', 'd2d5']);
  });
  it('las piezas en fila se suman', () => expect(secuencia(W('3rk3/3r4/8/3p4/8/8/3R4/3RK3'), 'd2d5')).toEqual(['d2d5', 'd7d5', 'd1d5', 'd8d5']));
  it('una pieza clavada no recaptura', () => expect(saldo(W('4k3/4n3/8/3p4/8/8/8/3RRK2'), 'd1d5')).toBe(1));
  it('detecta lo que el rival ganaría', () => {
    expect(enRiesgo(W('4k3/8/8/2p5/3N4/8/8/4K3'))).toEqual([{ casilla: 'd4', pierde: 3 }]);
    expect(enRiesgo(W('4k3/8/8/8/3N4/8/8/4K3'))).toEqual([]);
  });
});

describe('qué hace una respuesta', () => {
  const pos = W('4k3/8/8/r2N4/1P6/2P5/8/2B1K3');
  it.each([['d5b6', 'mover'], ['b4a5', 'capturar'], ['b4b5', 'interponer'], ['c3c4', 'defender'], ['c1d2', 'otra']])('%s: %s', (u, kind) => expect(comoSalva(pos, u, 'd5')).toBe(kind));
  it('no pregunta por amenazas si hay jaque', () => expect(matesDelRival(load('6k1/8/8/8/8/2B5/5PPP/r5K1 w - - 0 1'))).toEqual([]));
  it('evita el mate del pasillo', () => {
    const p = load('r5k1/8/8/8/3N4/8/5PPP/6K1 w - - 0 1');
    expect(matesDelRival(p)).toEqual(['a8a1']);
    expect(comoDefiende(p, 'h2h3', 'a8a1')).toBe('escape');
    expect(comoDefiende(p, 'd4f3', 'a8a1')).toBe('interpone');
    expect(comoDefiende(p, 'd4b3', 'a8a1')).toBe('cubre');
    expect(comoDefiende(p, 'd4c6', 'a8a1')).toBeUndefined();
  });
});

describe('finales básicos', () => {
  it('la caja mide las casillas del rey', () => {
    // Torre en d1 con el rey negro en f6: columnas e a h, sin la primera fila, que la torre también ataca.
    expect(caja(W('8/8/5k2/8/8/8/8/K2R4'))).toBe(28);
    expect(caja(W('7k/8/8/8/8/8/8/K5R1'))).toBe(7);
  });
  it('la tabla exacta coincide con valores conocidos', () => {
    // Máximos conocidos: 10 jugadas con dama y 16 con torre.
    for (const [role, most] of [['queen', 10], ['rook', 16]] as const) {
      const table = tablaDe(role);
      let max = 0;
      const letter = role === 'queen' ? 'Q' : 'R';
      const rows = (squares: Record<number, string>) => Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, f) => squares[(7 - r) * 8 + f] ?? '1').join('')).join('/');
      for (let k = 0; k < 64; k += 1) for (const x of [0, 9, 18, 27, 36, 45]) for (const r of [27, 28, 35, 36, 0, 7]) {
        if (k === x || x === r || k === r) continue;
        const board = rows({ [k]: 'K', [x]: letter, [r]: 'k' }).replace(/1+/g, (m) => String(m.length));
        const pos = (() => { try { return W(board); } catch { return undefined; } })();
        const n = pos && table.jugadas(pos);
        if (!pos || n === undefined) continue;
        max = Math.max(max, n);
        expect(n === 1).toBe(matesInOne(pos).length > 0);
      }
      expect(max).toBeLessThanOrEqual(most);
      expect(max).toBeGreaterThanOrEqual(most - 1);
    }
  }, 60_000);
});
