import { ESTUDIOS, PARTIDAS } from '../estudios/carga.ts';
import { TAMANOS } from '../problemas/carga.ts';

/** Todo lo que no se instala con la app y se guarda al usarlo. */
export const CONTENIDO: readonly string[] = [
  '/estudios/aperturas.json',
  ...[...ESTUDIOS, ...PARTIDAS].map((f) => `/estudios/${f.id}.json`),
  ...TAMANOS.flatMap((n, nivel) => Array.from({ length: n }, (_, i) => `/problemas/${nivel + 1}-${i}.txt`)),
];
/** Tamaño aproximado en megabytes: los archivos de problemas pesan casi lo mismo entre sí. `test/sin-conexion.test.ts` lo compara con el real. */
export const MEGAS = Math.round(TAMANOS.reduce((a, b) => a + b, 0) * 0.037 + (ESTUDIOS.length + PARTIDAS.length) * 0.015 + 1.7);
/** Solo se puede guardar cuando la app ya quedó instalada en el navegador. */
export const puedeGuardar = (): boolean => 'caches' in globalThis && Boolean(navigator.serviceWorker?.controller);

async function guardados(): Promise<Set<string>> {
  const name = (await caches.keys()).find((k) => k.startsWith('contenido-'));
  if (!name) return new Set();
  return new Set((await (await caches.open(name)).keys()).map((r) => new URL(r.url).pathname));
}
/** Archivos que todavía no están en este dispositivo. */
export async function faltan(): Promise<string[]> {
  if (!puedeGuardar()) return [...CONTENIDO];
  const have = await guardados();
  return CONTENIDO.filter((u) => !have.has(u));
}
/** Descarga lo que falta. El programa que atiende sin conexión guarda cada archivo al pasar. Se puede detener y seguir después. */
export async function guardaTodo(avance: (hechos: number, total: number) => void, detener: AbortSignal): Promise<void> {
  await navigator.storage?.persist?.().catch(() => false);
  const queue = await faltan();
  const total = CONTENIDO.length;
  let done = total - queue.length;
  avance(done, total);
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let url = queue.shift(); url && !detener.aborted; url = queue.shift()) {
      const r = await fetch(url, { signal: detener });
      if (!r.ok || r.headers.get('content-type')?.includes('html')) throw new Error(`Falta ${url}`);
      await r.arrayBuffer();
      avance(++done, total);
    }
  }));
}
