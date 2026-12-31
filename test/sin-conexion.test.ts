import { existsSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTENIDO, MEGAS } from '../src/storage/sin-conexion.ts';

const dir = new URL('../public', import.meta.url).pathname;
describe('descarga para usar sin internet', () => {
  it('la lista coincide con los archivos publicados', () => {
    const real = ['problemas', 'estudios'].flatMap((d) => readdirSync(`${dir}/${d}`).map((f) => `/${d}/${f}`));
    expect(CONTENIDO.filter((u) => !existsSync(dir + u))).toEqual([]);
    expect(real.filter((f) => !CONTENIDO.includes(f))).toEqual([]);
  });
  it('el tamaño que se anuncia es el real, con un margen de 25 %', () => {
    const real = CONTENIDO.reduce((a, u) => a + statSync(dir + u).size, 0) / 1024 / 1024;
    expect(Math.abs(MEGAS - real) / real).toBeLessThan(0.25);
  });
});
