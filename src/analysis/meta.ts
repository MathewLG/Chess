import type { Chess } from 'chessops/chess';
import { fenOf, load, material, play } from '../rules/position.ts';
import type { Meta } from '../tareas/types.ts';

export type Final = 'mate' | 'ahogado' | 'repeticion' | 'insuficiente' | 'cincuenta' | 'sigue';

/** Cómo está una partida según las reglas, con todas sus jugadas. */
export function finalDe(start: string, moves: string[]): Final {
  let pos = load(start);
  const key = (p: Chess) => fenOf(p).split(' ').slice(0, 4).join(' ');
  const seen = [key(pos)];
  for (const uci of moves) {
    pos = play(pos, uci);
    seen.push(key(pos));
  }
  if (pos.isCheckmate()) return 'mate';
  if (pos.isStalemate()) return 'ahogado';
  if (pos.isInsufficientMaterial()) return 'insuficiente';
  if (seen.filter((k) => k === seen.at(-1)).length >= 3) return 'repeticion';
  return pos.halfmoves >= 100 ? 'cincuenta' : 'sigue';
}

export interface EstadoMeta { resultado: 'sigue' | 'ganada' | 'perdida' | 'sin-ganador'; motivo: string }

const sigue: EstadoMeta = { resultado: 'sigue', motivo: '' };
const gana = (motivo: string): EstadoMeta => ({ resultado: 'ganada', motivo });
const pierde = (motivo: string): EstadoMeta => ({ resultado: 'perdida', motivo });
const nadie = (motivo: string): EstadoMeta => ({ resultado: 'sin-ganador', motivo });

/** Decide si una mini-partida terminó y quién cumplió la meta. */
export function estadoDe(start: string, meta: Meta, moves: string[]): EstadoMeta {
  const mine = meta.bando;
  const rival = mine === 'white' ? 'black' : 'white';
  const positions = [load(start)];
  for (const uci of moves) positions.push(play(positions.at(-1)!, uci));
  const pos = positions.at(-1)!;
  const lastBy = positions.at(-2)?.turn;
  const crowned = moves.at(-1)?.length === 5;
  const final = finalDe(start, moves);
  const ownMoves = positions.slice(0, -1).filter((p) => p.turn === mine).length;

  if (final === 'mate') {
    if (meta.gana === 'terminar') return { resultado: 'ganada', motivo: lastBy === mine ? 'Diste jaque mate.' : 'El rival dio jaque mate.' };
    return lastBy === mine ? gana('Jaque mate.') : pierde('El rival dio jaque mate.');
  }
  if (meta.gana === 'corona' && crowned) return lastBy === mine ? gana('Coronaste primero.') : pierde('El rival coronó primero.');
  if (meta.gana === 'resiste') {
    // La coronación cuenta cuando ya no se pudo capturar la pieza nueva.
    const queens = (p: Chess) => p.board.pieces(rival, 'queen').size() + p.board.pieces(rival, 'rook').size();
    if (lastBy === mine && queens(pos) > queens(positions[0]!)) return pierde('El rival coronó.');
    if (final !== 'sigue') return gana('Empate. Era lo mejor que se podía lograr.');
  }
  if (meta.gana === 'captura-peones') {
    if (crowned) return pierde('Un peón coronó.');
    if (pos.board.pieces(rival, 'pawn').isEmpty()) return gana('Capturaste todos los peones.');
    if (pos.board.pieces(mine, 'queen').isEmpty()) return pierde('Perdiste la dama.');
  }
  if (meta.gana === 'decisiva' && lastBy === rival && final === 'sigue' && material(pos, mine) - material(pos, rival) >= 5) return gana('Tu ventaja ya es decisiva: desde aquí solo falta el mate que ya sabes dar.');
  if (meta.gana === 'ventaja-3') {
    const lead = (p: Chess) => material(p, mine) - material(p, rival);
    // Se mide cuando ya contestó el rival, para que una captura con recaptura no cuente antes de tiempo.
    if (lastBy === rival && lead(pos) >= 3) return gana('Llevas 3 puntos de ventaja.');
    if (lastBy === mine && lead(pos) <= -3) return pierde('El rival lleva 3 puntos de ventaja.');
  }
  if (meta.conserva && material(pos, mine) < material(positions[0]!, mine)) return pierde('El rival capturó una de tus piezas.');
  if (final !== 'sigue') {
    if (meta.gana === 'terminar') return gana('La partida terminó en empate.');
    return nadie(final === 'ahogado' ? (meta.gana === 'corona' ? 'Nadie puede avanzar. Termina sin ganador.' : 'El rey se quedó sin jugadas y sin jaque: empate.') : 'La partida terminó en empate.');
  }
  if (meta.maximo !== undefined && ownMoves >= meta.maximo) {
    if (meta.gana === 'resiste') return gana(`Resististe ${meta.maximo} jugadas y el rival no pudo progresar.`);
    return meta.gana === 'sin-mate' ? gana(`Pasaron ${meta.maximo} jugadas y tu rey sigue a salvo.`) : nadie(`Se acabaron las ${meta.maximo} jugadas.`);
  }
  return sigue;
}
