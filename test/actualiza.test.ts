import { expect, it } from 'vitest';
import { sePuedeRecargar } from '../src/ui/actualiza.ts';

it('la versión nueva solo recarga pantallas sin nada a medias', () => {
  for (const hash of ['', '#', '#/', '#/inicio', '#/mapa', '#/problemas', '#/estudios', '#/ajustes']) expect(sePuedeRecargar(hash), hash).toBe(true);
  for (const hash of ['#/partida', '#/partida/pc', '#/leccion/tablero', '#/problemas/mezcla', '#/estudios/saavedra', '#/diagnostico']) expect(sePuedeRecargar(hash), hash).toBe(false);
});
