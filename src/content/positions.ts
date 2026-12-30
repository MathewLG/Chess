import type { PositionSet } from './types.ts';

let loaded: Promise<PositionSet> | undefined;

/** Las posiciones pesan más que el resto de la app, así que llegan aparte. Un fallo permite reintentar. */
export const loadPositions = (): Promise<PositionSet> =>
  (loaded ??= import('./capturar-gratis.json', { with: { type: 'json' } }).then(
    (module) => module.default as unknown as PositionSet,
    (error) => {
      loaded = undefined;
      throw error;
    },
  ));
