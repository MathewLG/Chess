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

export function parseInfo(line: string): { depth: number; rank: number; result: EngineLine } | undefined {
  const match = / depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+)\b(?! (?:lower|upper)bound).* pv (\S+)(?: (\S+))?/.exec(line);
  if (!match) return undefined;
  const [, depth, rank, kind, raw, move, reply] = match as unknown as [string, string, string, string, string, string, string?];
  const value = Number(raw);
  const extra = reply ? { reply } : {};
  return {
    depth: Number(depth),
    rank: Number(rank),
    result: kind === 'cp'
      ? { move, score: value, ...extra }
      : { move, score: value > 0 ? MATE_SCORE - value : -MATE_SCORE - value, mate: value, ...extra },
  };
}

/**
 * Junta las líneas de una búsqueda y entrega las de la última profundidad completa.
 *
 * Stockfish profundiza por rondas. Si se corta a media ronda, su último informe mezcla jugadas ya vistas a la
 * profundidad nueva con otras de la anterior: comparar esos valores entre sí puede hacer pasar por buena una mala.
 */
export function lector(): { lee(line: string): void; lineas(): EngineLine[] } {
  const rounds = new Map<number, Map<string, { rank: number; result: EngineLine }>>();
  return {
    lee(line) {
      const info = parseInfo(line);
      if (!info) return;
      const round = rounds.get(info.depth) ?? rounds.set(info.depth, new Map()).get(info.depth)!;
      // Al cortarse repite líneas de la ronda anterior con otro lugar: vale el primero.
      if (!round.has(info.result.move)) round.set(info.result.move, info);
    },
    lineas() {
      const full = Math.max(0, ...[...rounds.values()].map((r) => r.size));
      const last = [...rounds.entries()].filter(([, r]) => r.size === full).sort((a, b) => b[0] - a[0])[0];
      return last ? [...last[1].values()].sort((a, b) => b.result.score - a.result.score || a.rank - b.rank).map((l) => l.result) : [];
    },
  };
}
