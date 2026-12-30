/** Probabilidad de ganar, de 0 a 100, a partir de centipeones. Es la curva pública de Lichess. */
export const winChance = (cp: number) => 100 / (1 + Math.exp(-0.00368208 * Math.max(-10_000, Math.min(10_000, cp))));

/** Puntos de probabilidad que se pierden al jugar algo distinto de lo mejor. */
export const winLoss = (best: number, played: number) => Math.max(0, winChance(best) - winChance(played));

/** Desde aquí un cambio altera el resultado probable de la partida. */
export const BIG_LOSS = 20;
export const SMALL_LOSS = 5;
