import type { Chess } from 'chessops/chess';
import { SMALL_LOSS, winLoss } from '../analysis/score.ts';
import { load, play } from '../rules/position.ts';
import { elige } from '../tareas/azar.ts';
import type { Ranura } from '../tareas/types.ts';
import type { Lote, Real } from './types.ts';

const FILES: Record<Lote, () => Promise<{ default: unknown }>> = {
  salvar: () => import('./reales/salvar.json', { with: { type: 'json' } }),
  amenaza: () => import('./reales/amenaza.json', { with: { type: 'json' } }),
  responde: () => import('./reales/responde.json', { with: { type: 'json' } }),
  evaluar: () => import('./reales/evaluar.json', { with: { type: 'json' } }),
  rutina: () => import('./reales/rutina.json', { with: { type: 'json' } }),
  mate1: () => import('./reales/mate1.json', { with: { type: 'json' } }),
  apoyo: () => import('./reales/apoyo.json', { with: { type: 'json' } }),
  pasillo: () => import('./reales/pasillo.json', { with: { type: 'json' } }),
  mate2: () => import('./reales/mate2.json', { with: { type: 'json' } }),
  defender: () => import('./reales/defender.json', { with: { type: 'json' } }),
  temprano: () => import('./reales/temprano.json', { with: { type: 'json' } }),
  horquilla: () => import('./reales/horquilla.json', { with: { type: 'json' } }),
  clavada: () => import('./reales/clavada.json', { with: { type: 'json' } }),
  enfilada: () => import('./reales/enfilada.json', { with: { type: 'json' } }),
  descubierto: () => import('./reales/descubierto.json', { with: { type: 'json' } }),
  defensor: () => import('./reales/defensor.json', { with: { type: 'json' } }),
  atrapada: () => import('./reales/atrapada.json', { with: { type: 'json' } }),
  sacrificio: () => import('./reales/sacrificio.json', { with: { type: 'json' } }),
  combinacion: () => import('./reales/combinacion.json', { with: { type: 'json' } }),
  refuta: () => import('./reales/refuta.json', { with: { type: 'json' } }),
  quieta: () => import('./reales/quieta.json', { with: { type: 'json' } }),
  intermedia: () => import('./reales/intermedia.json', { with: { type: 'json' } }),
  compara: () => import('./reales/compara.json', { with: { type: 'json' } }),
  ramas: () => import('./reales/ramas.json', { with: { type: 'json' } }),
  largo: () => import('./reales/largo.json', { with: { type: 'json' } }),
  tranquila: () => import('./reales/tranquila.json', { with: { type: 'json' } }),
  reyactivo: () => import('./reales/reyactivo.json', { with: { type: 'json' } }),
  simplifica: () => import('./reales/simplifica.json', { with: { type: 'json' } }),
  finalpeon: () => import('./reales/finalpeon.json', { with: { type: 'json' } }),
  carrera: () => import('./reales/carrera.json', { with: { type: 'json' } }),
  zugzwang: () => import('./reales/zugzwang.json', { with: { type: 'json' } }),
  torre: () => import('./reales/torre.json', { with: { type: 'json' } }),
  menores: () => import('./reales/menores.json', { with: { type: 'json' } }),
  desarrollo: () => import('./reales/desarrollo.json', { with: { type: 'json' } }),
  centro: () => import('./reales/centro.json', { with: { type: 'json' } }),
  reyseguro: () => import('./reales/reyseguro.json', { with: { type: 'json' } }),
  factores: () => import('./reales/factores.json', { with: { type: 'json' } }),
  peorpieza: () => import('./reales/peorpieza.json', { with: { type: 'json' } }),
  columnas: () => import('./reales/columnas.json', { with: { type: 'json' } }),
  debiles: () => import('./reales/debiles.json', { with: { type: 'json' } }),
  menor: () => import('./reales/menor.json', { with: { type: 'json' } }),
  cambios: () => import('./reales/cambios.json', { with: { type: 'json' } }),
  prevenir: () => import('./reales/prevenir.json', { with: { type: 'json' } }),
  estructura: () => import('./reales/estructura.json', { with: { type: 'json' } }),
  rupturas: () => import('./reales/rupturas.json', { with: { type: 'json' } }),
  tipicas: () => import('./reales/tipicas.json', { with: { type: 'json' } }),
  criticos: () => import('./reales/criticos.json', { with: { type: 'json' } }),
  compensa: () => import('./reales/compensa.json', { with: { type: 'json' } }),
  reloj: () => import('./reales/reloj.json', { with: { type: 'json' } }),
  incierto: () => import('./reales/incierto.json', { with: { type: 'json' } }),
  castiga: () => import('./reales/castiga.json', { with: { type: 'json' } }),
  ataque: () => import('./reales/ataque.json', { with: { type: 'json' } }),
  defensa: () => import('./reales/defensa.json', { with: { type: 'json' } }),
  transforma: () => import('./reales/transforma.json', { with: { type: 'json' } }),
  modelo: () => import('./reales/modelo.json', { with: { type: 'json' } }),
  atraccion: () => import('./reales/atraccion.json', { with: { type: 'json' } }),
  interferencia: () => import('./reales/interferencia.json', { with: { type: 'json' } }),
  despeje: () => import('./reales/despeje.json', { with: { type: 'json' } }),
  rayosx: () => import('./reales/rayosx.json', { with: { type: 'json' } }),
  corona: () => import('./reales/corona.json', { with: { type: 'json' } }),
  coz: () => import('./reales/coz.json', { with: { type: 'json' } }),
  torrealfil: () => import('./reales/torrealfil.json', { with: { type: 'json' } }),
  torrecaballo: () => import('./reales/torrecaballo.json', { with: { type: 'json' } }),
  alfiles: () => import('./reales/alfiles.json', { with: { type: 'json' } }),
  damasola: () => import('./reales/damasola.json', { with: { type: 'json' } }),
  septima: () => import('./reales/septima.json', { with: { type: 'json' } }),
  peondebil: () => import('./reales/peondebil.json', { with: { type: 'json' } }),
  reycentro: () => import('./reales/reycentro.json', { with: { type: 'json' } }),
  enroquecorto: () => import('./reales/enroquecorto.json', { with: { type: 'json' } }),
  enroquelargo: () => import('./reales/enroquelargo.json', { with: { type: 'json' } }),
  finpeones: () => import('./reales/finpeones.json', { with: { type: 'json' } }),
  fintorres: () => import('./reales/fintorres.json', { with: { type: 'json' } }),
  finalfiles: () => import('./reales/finalfiles.json', { with: { type: 'json' } }),
  fincaballos: () => import('./reales/fincaballos.json', { with: { type: 'json' } }),
  findamas: () => import('./reales/findamas.json', { with: { type: 'json' } }),
  repertorio: () => import('./reales/repertorio.json', { with: { type: 'json' } }),
};
const loaded = new Map<Lote, Map<string, Real>>();

/** Trae los archivos de una lección. Si uno falla, se puede volver a pedir. */
export const carga = (...lotes: Lote[]) => () => Promise.all(lotes.filter((l) => !loaded.has(l)).map(async (l) => {
  const list = (await FILES[l]()).default as Real[];
  loaded.set(l, new Map(list.map((r) => [r.id, r])));
}));

export function real(lote: Lote, id: string): Real {
  const found = loaded.get(lote)?.get(id);
  if (!found) throw new Error(`No existe la posición ${id} de ${lote}`);
  return found;
}
/** La posición número `n` de un tipo. */
export function primera(lote: Lote, tipo: string, n = 0): Real {
  const list = [...(loaded.get(lote)?.values() ?? [])].filter((r) => r.t === tipo);
  if (!list[n]) throw new Error(`No hay posición ${n} de ${lote} ${tipo}`);
  return list[n];
}
export const posicionDe = (r: Real): Chess => (r.previa ? play(load(r.fen), r.previa) : load(r.fen));

/** Jugadas casi iguales a la mejor: pierden menos de 5 puntos de probabilidad de ganar. */
export const buenas = (j: NonNullable<Real['j']>): string[] => {
  const best = Math.max(...Object.values(j).map(([v]) => v));
  return Object.keys(j).filter((u) => winLoss(best, j[u]![0]) < SMALL_LOSS);
};

/** Ranura que toma una posición real de los grupos pedidos. `parte` evita que dos ejercicios compartan posición. */
export function deReales(lote: Lote, kind: string, tipos: string[], parte: [resto: number, de: number] = [0, 1], sufijo: (r: Real) => string = () => '', filtra: (r: Real) => boolean = () => true): Ranura {
  let source: ReadonlyMap<string, Real> | undefined;
  let all: Real[] = [];
  /** Identificador de cada posición ya revisada; `undefined` si no sirve. Revisarlas otra vez se siente en un teléfono. */
  const checked = new Map<Real, string | undefined>();
  const idOf = (r: Real) => {
    if (!checked.has(r)) checked.set(r, filtra(r) ? `${kind}${kind.includes('|') ? '' : '|'}${r.id}${sufijo(r)}` : undefined);
    return checked.get(r);
  };
  return (azar) => {
    const now = loaded.get(lote)!;
    if (source !== now) {
      source = now;
      checked.clear();
      all = tipos.flatMap((t) => [...now.values()].filter((r) => r.t === t).filter((_, i) => i % parte[1] === parte[0]));
    }
    // Elige al azar y comprueba después: revisar toda la lista de una vez también se siente.
    const list = [...all];
    while (list.length > 0) {
      const r = elige(azar, list);
      const id = idOf(r);
      if (id !== undefined) return id;
      list.splice(list.indexOf(r), 1);
    }
    return undefined;
  };
}
