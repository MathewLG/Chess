import { estadoDe } from '../analysis/meta.ts';
import { fenOf } from '../rules/position.ts';
import type { Meta } from '../tareas/types.ts';
import { Board } from './board.tsx';
import { Stage } from './parts.tsx';
import { useRival } from './use-rival.ts';

interface Props {
  fen: string;
  meta: Meta;
  titulo: string;
  texto: string;
  avance: string;
  onEnd: (won: boolean) => void;
}

/** Mini-partida con una meta concreta contra Stockfish. */
export function Match({ fen, meta, titulo, texto, avance, onEnd }: Props) {
  const game = useRival(fen, meta.bando, meta.nivel, (moves) => estadoDe(fen, meta, moves).resultado !== 'sigue');
  const state = estadoDe(fen, meta, game.moves);
  const own = game.positions.slice(0, -1).filter((p) => p.turn === meta.bando).length;
  const message = game.over ? state.motivo
    : game.status === 'cargando' ? 'Cargando a tu rival. La primera vez descarga 1.8 MB.'
    : game.status === 'error' ? `${game.error} Tu avance está guardado.`
    : game.mine ? 'Te toca.' : 'El rival está pensando.';
  return (
    <Stage
      clave={`partida-${game.over}`}
      avance={avance}
      titulo={game.over ? { ganada: 'Lo lograste', perdida: 'Esta vez no', 'sin-ganador': 'Sin ganador', sigue: '' }[state.resultado] : titulo}
      tablero={<Board fen={fenOf(game.pos)} etiqueta={titulo} orientacion={meta.bando} ultima={game.moves.at(-1)} {...(game.canMove ? { onMove: game.move } : {})} />}
      principal={game.over ? { texto: 'Continuar', accion: () => onEnd(state.resultado === 'ganada') } : game.status === 'error' && { texto: 'Cargar al rival otra vez', accion: game.retry }}
      acciones={!game.over && game.moves.length > 0 && <button type="button" class="enlace" onClick={() => onEnd(false)}>Dejarla aquí (cuenta como no lograda)</button>}
    >
      {!game.over && <p>{texto}</p>}
      <p>{message}{meta.maximo && !game.over ? ` Jugadas usadas: ${own} de ${meta.maximo}.` : ''}</p>
    </Stage>
  );
}
