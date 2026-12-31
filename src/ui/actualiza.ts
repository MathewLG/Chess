/** Pasa a la versión nueva de la app sin interrumpir una lección, un problema ni una partida. */
const TRANQUILAS = /^#?$|^#\/(inicio|mapa|ajustes|camino|acerca|problemas|estudios)?$/;
export const sePuedeRecargar = (hash: string) => TRANQUILAS.test(hash);

export function instala() {
  const worker = navigator.serviceWorker;
  // En la primera visita también cambia el control, y ahí no hay versión anterior.
  const before = worker.controller !== null;
  let pending = false;
  const reload = () => {
    if (!pending || !sePuedeRecargar(location.hash)) return;
    pending = false;
    location.reload();
  };
  worker.addEventListener('controllerchange', () => { pending = before; reload(); });
  addEventListener('hashchange', reload);
  worker.register('/sw.js').then((registration) => {
    // En el teléfono la app queda abierta por días: al volver a ella se busca si hay algo nuevo.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) registration.update().catch(() => {}); });
  }).catch(() => {});
}
