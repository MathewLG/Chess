export interface EngineLine {
  move: string;
  /** Centipeones para quien tiene el turno. Los mates se convierten a valores enormes. */
  score: number;
  /** Jugadas hasta el mate. Negativo si lo recibe quien tiene el turno. */
  mate?: number;
  /** Mejor respuesta del rival según el motor. */
  reply?: string;
}

export interface Engine {
  /** Con `mateIn`, busca hasta encontrar un mate de esa longitud o menor. */
  analyse(fen: string, lines: number, mateIn?: number): Promise<EngineLine[]>;
  close(): void;
}

const MATE_SCORE = 100_000;

export function parseInfo(line: string): { rank: number; result: EngineLine } | undefined {
  const match = /multipv (\d+) score (cp|mate) (-?\d+)(?! (?:lower|upper)bound).* pv (\S+)(?: (\S+))?/.exec(line);
  if (!match) return undefined;
  const [, rank, kind, raw, move, reply] = match as unknown as [string, string, string, string, string, string?];
  const value = Number(raw);
  const extra = reply ? { reply } : {};
  return {
    rank: Number(rank),
    result: kind === 'cp'
      ? { move, score: value, ...extra }
      : { move, score: value > 0 ? MATE_SCORE - value : -MATE_SCORE - value, mate: value, ...extra },
  };
}
