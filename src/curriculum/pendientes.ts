/** Lecciones escritas cuyas posiciones todavía no terminan de comprobarse, con su lote. No aparecen en la app. */
export const PENDIENTES: Readonly<Record<string, string>> = {
  'atraccion': 'atraccion', 'interferencia': 'interferencia', 'despeje': 'despeje', 'rayos-x': 'rayosx', 'peon-corona': 'corona',
  'mate-coz': 'coz', 'mate-torre-alfil': 'torrealfil', 'mate-torre-caballo': 'torrecaballo', 'mate-alfiles': 'alfiles',
  'mate-dama-figuras': 'damasola', 'mate-septima': 'septima',
  'finales-peones': 'finpeones', 'finales-torres': 'fintorres', 'finales-alfiles': 'finalfiles', 'finales-caballos': 'fincaballos', 'finales-damas': 'findamas',
  'punto-debil': 'peondebil', 'rey-centro': 'reycentro', 'ataque-enroque-corto': 'enroquecorto', 'ataque-enroque-largo': 'enroquelargo',
};
export const publicadas = <T extends { id: string }>(list: T[]): T[] => list.filter((x) => !(x.id in PENDIENTES));
