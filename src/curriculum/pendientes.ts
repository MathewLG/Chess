/** Lecciones escritas cuyas posiciones todavía no terminan de comprobarse, con su lote. No aparecen en la app. */
export const PENDIENTES: Readonly<Record<string, string>> = {};
export const publicadas = <T extends { id: string }>(list: T[]): T[] => list.filter((x) => !(x.id in PENDIENTES));
