import { useEffect, useState } from 'preact/hooks';
import { estadoDe, finalDe, type Final } from '../analysis/meta.ts';
import { fenOf } from '../rules/position.ts';
import type { Meta } from '../tareas/types.ts';
import { Board } from './board.tsx';
import { Auxiliar, Opciones, Stage } from './parts.tsx';
import { useStore } from './store.ts';
import { useRival } from './use-rival.ts';

interface Props {
  /** Identifica la partida para retomarla si se cierra la app. */
  clave: string;
  fen: string;
  meta: Meta;
  titulo: string;
  texto: string;
  avance: string;
  onEnd: (won: boolean) => void;
}

const FINALES: [string, string][] = [
  ['mate-propio', 'Di jaque mate'], ['mate-rival', 'Recibí jaque mate'], ['ahogado', 'Tablas: rey ahogado'],
  ['repeticion', 'Tablas por repetición'], ['insuficiente', 'Tablas por material insuficiente'], ['cincuenta', 'Tablas por 50 jugadas'],
];

/** Partida con una meta concreta contra Stockfish. */
export function Match({ clave, fen, meta, titulo, texto, avance, onEnd }: Props) {
  const { state: app, update } = useStore();
  const [saved] = useState(() => (app.enCurso?.clave === clave ? app.enCurso.jugadas : []));
  const game = useRival(fen, meta.bando, meta.nivel, (moves) => estadoDe(fen, meta, moves).resultado !== 'sigue', saved, meta.apertura);
  const state = estadoDe(fen, meta, game.moves);
  const own = game.positions.slice(0, -1).filter((p) => p.turn === meta.bando).length;
  const [said, setSaid] = useState<string>();
  useEffect(() => {
    if (game.moves.length > 0) update((s) => ({ ...s, enCurso: { clave, jugadas: game.moves } }));
  }, [game.moves]);
  const leave = (won: boolean) => {
    update(({ enCurso: _done, ...rest }) => rest);
    onEnd(won);
  };

  const full = meta.gana === 'terminar';
  const end: Final = finalDe(fen, game.moves);
  const right = end === 'mate' ? (game.mine ? 'mate-rival' : 'mate-propio') : end;
  const asking = full && game.over && said === undefined;
  const labelOf = (id: string) => FINALES.find(([key]) => key === id)?.[1];
  const message = asking ? 'La partida terminó. Mira la posición y elige qué pasó.'
    : full && game.over ? (said === right ? `Correcto. ${labelOf(right)}.` : `Elegiste «${labelOf(said!)}», pero fue «${labelOf(right)}».`)
    : game.over ? state.motivo
    : game.status === 'cargando' ? 'Cargando a tu rival. La primera vez descarga 1.8 MB.'
    : game.status === 'error' ? `${game.error} Tu avance está guardado.`
    : game.mine ? (game.pos.isCheck() ? 'Te toca y tu rey está en jaque.' : 'Te toca.') : 'El rival está pensando.';
  const heading = asking ? '¿Cómo terminó la partida?'
    : full && game.over ? 'Partida terminada'
    : game.over ? { ganada: 'Lo lograste', perdida: 'Esta vez no', 'sin-ganador': 'Sin ganador', sigue: '' }[state.resultado] : titulo;
  return (
    <Stage
      clave={`partida-${game.over}-${said ?? ''}`}
      avance={avance}
      titulo={heading}
      tono={!game.over || full ? undefined : state.resultado === 'ganada' ? 'bien' : 'mal'}
      tablero={<Board fen={fenOf(game.pos)} etiqueta={titulo} orientacion={meta.bando} ultima={game.moves.at(-1)} {...(game.canMove ? { onMove: game.move } : {})} />}
      principal={asking ? false : game.over ? { texto: 'Continuar', accion: () => leave(full ? said === right : state.resultado === 'ganada') } : game.status === 'error' && { texto: 'Cargar al rival otra vez', accion: game.retry }}
      acciones={asking
        ? <Opciones lista={FINALES.map(([id, text]) => ({ id, texto: text }))} onElige={setSaid} />
        : !game.over && game.moves.length > 0 && <div class="auxiliares"><Auxiliar icono="abandonar" onClick={() => leave(false)}>{full ? 'Abandonar (tendrías que jugar otra)' : 'Dejarla aquí (cuenta como no lograda)'}</Auxiliar></div>}
    >
      {!game.over && <p>{texto}</p>}
      <p>{message}{meta.maximo && !game.over ? ` Jugadas usadas: ${own} de ${meta.maximo}.` : ''}</p>
    </Stage>
  );
}
