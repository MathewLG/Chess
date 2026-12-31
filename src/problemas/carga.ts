import tamanos from './archivos.json' with { type: 'json' };
import { lee, type Problema } from './formato.ts';

/** Archivos que hay en cada nivel. */
export const TAMANOS: readonly number[] = tamanos;
const listos = new Map<string, Promise<Problema[]>>();

/** Descarga un archivo de problemas. El navegador lo conserva para usarlo después sin conexión. */
export function carga(archivo: string): Promise<Problema[]> {
  const known = listos.get(archivo);
  if (known) return known;
  const job = fetch(`/problemas/${archivo}.txt`).then(async (r) => {
    // Un archivo que falta puede llegar como la página de la app.
    if (!r.ok || r.headers.get('content-type')?.includes('html')) throw new Error(`Falta ${archivo}`);
    return lee(await r.text());
  });
  listos.set(archivo, job);
  job.catch(() => listos.delete(archivo));
  return job;
}
