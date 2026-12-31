import { useEffect, useRef, useState } from 'preact/hooks';
import { NIVELES } from '../analysis/rival.ts';
import { ventaja } from '../analysis/calidad.ts';
import { dayOf } from '../mastery/mastery.ts';
import { isApproved, logActivity } from '../mastery/plan.ts';
import { empieza, finDe, muestra, otro, sinTiempo, trasJugar, type Bando, type Fin, type PartidaLibre } from '../partida/libre.ts';
import { quoted, san } from '../rules/names.ts';
import { INICIO, fenOf, load, play } from '../rules/position.ts';
import type { SavedGame } from '../storage/state.ts';
import { Analizada } from './analizada.tsx';
import { Board, Pieza } from './board.tsx';
import { BarraEvaluacion, Nota, useEvaluacion } from './evaluacion.tsx';
import { REGLAS } from './game.tsx';
import { Auxiliar, Dialog, Stage } from './parts.tsx';
import { useStore } from './store.ts';
import { useRival } from './use-rival.ts';

const NOMBRE: Record<Bando, string> = { white: 'Blancas', black: 'Negras' };

/** Partida sin lecciones ni pausas para pensar. */
export function Libre({ open, onReview }: { open: PartidaLibre; onReview: () => void }) {
  return open.modo === 'pc' ? <ConComputadora open={open} onReview={onReview} /> : <DosPersonas open={open} onReview={onReview} />;
}

type Juego = Pick<ReturnType<typeof useRival>, 'moves' | 'positions' | 'pos' | 'status' | 'error' | 'canMove' | 'move' | 'undo' | 'retry'>;
interface Props { open: PartidaLibre; onReview: () => void }

function ConComputadora({ open, onReview }: Props) {
  /** El tiempo, la rendición y el acuerdo terminan la partida aunque las piezas puedan seguir. */
  const ended = open.fin !== undefined;
  const game = useRival(INICIO, open.bando, open.nivel, (moves) => ended || finDe(INICIO, open, moves, 'white') !== undefined, open.jugadas);
  return <Mesa open={open} game={game} onReview={onReview} />;
}

function DosPersonas({ open, onReview }: Props) {
  const [moves, setMoves] = useState(open.jugadas);
  const positions = [load(INICIO)];
  for (const uci of moves) positions.push(play(positions.at(-1)!, uci));
  const game: Juego = {
    moves, positions, pos: positions.at(-1)!, status: 'lista', error: '', canMove: true,
    move: (uci) => setMoves((list) => [...list, uci]), undo: (n) => setMoves((list) => list.slice(0, -n)), retry: () => {},
  };
  return <Mesa open={open} game={game} onReview={onReview} />;
}

function Mesa({ open, game, onReview }: Props & { game: Juego }) {
  const { state, notation, update, now } = useStore();
  const pc = open.modo === 'pc';
  const turn = game.pos.turn;
  // Al terminar por tiempo, una respuesta que la computadora ya venía pensando no cuenta.
  const fin = finDe(INICIO, open, open.fin ? open.jugadas : game.moves, turn);
  const clock = useClock(open, game, fin);
  const [analysing, setAnalysing] = useState(false);
  const [asking, setAsking] = useState<'abandonar' | 'tablas'>();
  const lastPos = open.fin && open.jugadas.length < game.positions.length ? game.positions[open.jugadas.length]! : game.pos;
  const last = open.fin ? open.jugadas.at(-1) : game.moves.at(-1);

  const count = open.fin ? Math.min(open.jugadas.length, game.moves.length) : game.moves.length;
  const live = useEvaluacion(game.positions.slice(0, count + 1), game.moves.slice(0, count), open.evalua === true && !analysing);

  const finish = (value: Fin) => {
    setAsking(undefined);
    clock.stop();
    update((s) => (s.libre ? { ...s, libre: { ...s.libre, fin: value } } : s));
  };
  const close = () => update(({ libre: _done, ...rest }) => rest);
  const again = () => update((s) => ({ ...s, libre: empieza({ ...open, bando: pc ? otro(open.bando) : open.bando }, now().getTime()) }));
  const review = () => {
    update((s) => {
      const { libre: _done, ...rest } = s;
      const resultado: SavedGame['resultado'] = !fin?.gana ? 'tablas' : fin.gana === open.bando ? 'ganada' : 'perdida';
      const saved: SavedGame = { nivel: open.nivel, bando: open.bando, jugadas: open.fin ? open.jugadas : game.moves, dia: dayOf(now()), resultado, ...(open.analisis ? { analisis: open.analisis } : {}) };
      return logActivity({ ...rest, partidas: [...(s.partidas ?? []), saved].slice(-30) }, 'partida', 'completa', now());
    });
    onReview();
  };

  const below: Bando = pc ? open.bando : open.asiento === 'gira' && !fin ? turn : 'white';
  const name = (side: Bando) => (pc ? (side === open.bando ? 'Tú' : 'Computadora') : NOMBRE[side]);
  /** Calificación de la última jugada de cada bando. */
  const grade = (side: Bando) => {
    const i = count - ((count % 2 === 0) === (side === 'black') ? 1 : 2);
    return i >= 0 ? live.calidad(i) : undefined;
  };
  const strip = (side: Bando) => (
    <div class="jugador" data-horas={clock.left && Math.max(clock.left.white, clock.left.black) >= 3_600_000} data-lugar={side === below ? 'abajo' : 'arriba'} data-activo={!fin && turn === side}>
      <Pieza rol="king" color={side} />
      <span class="crece">{name(side)}</span>
      {grade(side) && <Nota calidad={grade(side)!} />}
      {clock.left && <span class="reloj" role="timer" aria-label={`Tiempo de ${name(side)}`} data-poco={clock.left[side] < 20_000}>{muestra(clock.left[side])}</span>}
    </div>
  );

  const loading = game.status === 'cargando';
  const failed = game.status === 'error';
  const mine = !pc || turn === open.bando;
  const titulo = fin ? tituloFinal(fin, pc ? open.bando : undefined)
    : clock.paused ? 'Partida en pausa'
    : loading ? 'Preparando a la computadora' : failed ? 'La computadora no responde'
    : pc ? (mine ? 'Te toca' : 'Juega la computadora') : `Juegan las ${NOMBRE[turn].toLowerCase()}`;
  const text = fin ? TEXTO[fin.motivo]
    : clock.paused ? 'Los relojes están detenidos. La partida queda guardada.'
    : loading ? 'La primera vez descarga 1.8 MB.' : failed ? `${game.error} La partida está guardada.`
    : game.pos.isCheck() ? 'El rey está en jaque: lo atacan y hay que salvarlo.'
    : pc && mine && last && notation !== 'palabras' ? `La computadora jugó ${quoted(game.positions.at(-2)!, last, notation)}.`
    : game.moves.length === 0 && clock.left ? 'El reloj empieza después de la primera jugada.' : '';
  const undoable = !open.reloj && !fin && (pc ? mine && game.moves.length >= 2 && game.status === 'lista' : game.moves.length >= 1);
  const canReview = pc && isApproved(state, REGLAS) && game.moves.length > 1;
  // La lista de jugadas aparece cuando ya se aprendió a leerla.
  const list = notation === 'es' || notation === 'en' ? game.moves.slice(0, open.fin ? open.jugadas.length : undefined).map((uci, i) => san(game.positions[i]!, uci, notation)) : [];

  if (analysing) {
    return (
      <Analizada
        jugadas={game.moves.slice(0, count)} abajo={pc ? open.bando : 'white'} nombres={{ white: name('white'), black: name('black') }} analisis={open.analisis}
        onAnalisis={(analisis) => update((s) => (s.libre ? { ...s, libre: { ...s.libre, analisis } } : s))} onClose={() => setAnalysing(false)}
      />
    );
  }
  return (
    <>
      <Stage
        clave={`libre-${fin !== undefined}-${clock.paused}`}
        avance={pc ? `Partida libre, ${NIVELES[open.nivel - 1]!.nombre.toLowerCase()}` : 'Partida de dos personas'}
        titulo={titulo}
        frente={!pc && open.asiento === 'frente'}
        arriba={strip(otro(below))}
        abajo={strip(below)}
        tablero={<>{open.evalua && <BarraEvaluacion valor={live.valor} abajo={below} />}<Board fen={fenOf(lastPos)} etiqueta="Partida" orientacion={below} ultima={last} {...(game.canMove && !fin && !clock.paused ? { onMove: game.move } : {})} /></>}
        principal={fin ? { texto: 'Jugar otra vez', accion: again }
          : clock.paused ? { texto: 'Continuar la partida', accion: clock.resume }
          : failed && { texto: 'Cargar a la computadora otra vez', accion: game.retry }}
        acciones={(
          <>
            <div class="auxiliares">
              {fin && count > 1 && <Auxiliar icono="explorar" onClick={() => setAnalysing(true)}>Analizar la partida</Auxiliar>}
              {fin && canReview && <Auxiliar icono="leer" onClick={review}>Repasar mis errores</Auxiliar>}
              {fin && <Auxiliar icono="ajustes" onClick={close}>Cambiar opciones</Auxiliar>}
              {undoable && <Auxiliar icono="regresar" onClick={() => game.undo(pc ? 2 : 1)}>Deshacer</Auxiliar>}
              {!fin && !clock.paused && clock.left && game.moves.length > 0 && <Auxiliar icono="pausa" onClick={clock.pause}>Pausa</Auxiliar>}
              {!fin && !pc && game.moves.length > 0 && <Auxiliar icono="tablas" onClick={() => setAsking('tablas')}>Acordar tablas</Auxiliar>}
              {!fin && <Auxiliar icono="abandonar" onClick={() => (game.moves.length === 0 ? close() : setAsking('abandonar'))}>{game.moves.length === 0 ? 'Cambiar opciones' : 'Abandonar'}</Auxiliar>}
            </div>
          {list.length > 0 && (
            <ol class="jugadas" aria-label="Jugadas">
              {list.flatMap((move, i) => (i % 2 === 0 ? [<li key={i}><span class="dato">{i / 2 + 1}</span><span>{move}</span><span>{list[i + 1] ?? ''}</span></li>] : [])).reverse()}
            </ol>
          )}
          </>
        )}
      >
        {text && <p>{text}</p>}
        {open.evalua && !fin && live.valor !== undefined && <p class="nota">{ventaja(live.valor)}.</p>}
      </Stage>
      {asking === 'abandonar' && (
        <Dialog titulo="Abandonar la partida" onClose={() => setAsking(undefined)}>
          <p>{pc ? 'Contará como victoria de la computadora.' : `Les toca a las ${NOMBRE[turn].toLowerCase()}. Si abandonan, ganan las ${NOMBRE[otro(turn)].toLowerCase()}.`} Para seguir después, cierra la app: la partida se guarda en cada jugada.</p>
          <button type="button" class="principal" onClick={() => finish({ gana: otro(pc ? open.bando : turn), motivo: 'rendicion' })}>Abandonar</button>
        </Dialog>
      )}
      {asking === 'tablas' && (
        <Dialog titulo="Acordar tablas" onClose={() => setAsking(undefined)}>
          <p>Tablas quiere decir empate. Las dos personas deben estar de acuerdo.</p>
          <button type="button" class="principal" onClick={() => finish({ motivo: 'acuerdo' })}>Terminar en tablas</button>
        </Dialog>
      )}
    </>
  );
}

const tituloFinal = (fin: Fin, me: Bando | undefined) =>
  (!fin.gana ? 'Empate, o tablas' : me ? (fin.gana === me ? 'Ganaste' : 'Ganó la computadora') : `Ganan las ${NOMBRE[fin.gana].toLowerCase()}`);
const TEXTO: Record<Fin['motivo'], string> = {
  'mate': 'Jaque mate: el rey está atacado y no tiene salida.', 'ahogado': 'El rey quedó ahogado: no está en jaque y no hay jugadas.', 'repeticion': 'La misma posición apareció tres veces.',
  'insuficiente': 'No quedan piezas suficientes para dar mate.', 'cincuenta': '50 jugadas de cada bando sin captura ni movimiento de peón.',
  'tiempo': 'Se acabó el tiempo.', 'tiempo-tablas': 'Se acabó el tiempo, pero al otro bando no le alcanzan las piezas para dar mate.',
  'rendicion': 'Por abandono.', 'acuerdo': 'De común acuerdo.',
};

/** Guarda las jugadas y lleva los relojes. Al salir de la app se detienen solos. */
function useClock(open: PartidaLibre, game: Juego, fin: Fin | undefined) {
  const { update } = useStore();
  const turn = game.pos.turn;
  const count = game.moves.length;
  const [left, setLeft] = useState(open.quedan);
  const [paused, setPaused] = useState(open.reloj !== undefined && open.jugadas.length > 0 && !fin);
  const [, tick] = useState(0);
  const since = useRef<number | undefined>(undefined);
  const seen = useRef(count);
  const running = left !== undefined && !paused && !fin && count > 0 && game.status !== 'error';
  if (running) since.current ??= Date.now();
  const spent = () => (since.current === undefined ? 0 : Date.now() - since.current);

  const save = (quedan: typeof left, jugadas = game.moves) =>
    update((s) => (s.libre && !s.libre.fin ? { ...s, libre: { ...s.libre, jugadas, ...(quedan ? { quedan } : {}) } } : s));
  /** Descuenta lo gastado hasta ahora y deja el reloj quieto. */
  const stop = () => {
    if (left === undefined || since.current === undefined) return;
    const value = { ...left, [turn]: Math.max(0, left[turn] - spent()) };
    since.current = undefined;
    setLeft(value);
    save(value);
  };
  const pause = () => {
    if (!running) return;
    stop();
    setPaused(true);
  };
  const latest = useRef(pause);
  latest.current = pause;

  useEffect(() => {
    if (count === seen.current) return;
    const moved = count > seen.current;
    seen.current = count;
    // La computadora pudo contestar cuando la partida ya había terminado por tiempo.
    if (open.fin) return;
    const next = left && moved ? trasJugar(left, otro(turn), spent(), open.reloj!.incremento, count === 1) : left;
    since.current = undefined;
    setLeft(next);
    save(next);
  }, [count]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (left[turn] - spent() > 0) return tick((n) => n + 1);
      const value = { ...left, [turn]: 0 };
      since.current = undefined;
      setLeft(value);
      update((s) => (s.libre && !s.libre.fin ? { ...s, libre: { ...s.libre, jugadas: game.moves, quedan: value, fin: sinTiempo(game.pos, turn) } } : s));
    }, 100);
    return () => clearInterval(timer);
  }, [running, left, turn]);

  useEffect(() => {
    const onHide = () => document.hidden && latest.current();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      latest.current();
    };
  }, []);

  // Con reloj, que el teléfono no se bloquee mientras alguien piensa.
  useEffect(() => {
    if (!running || !('wakeLock' in navigator)) return;
    const lock = navigator.wakeLock.request('screen').catch(() => undefined);
    return () => void lock.then((l) => l?.release());
  }, [running]);

  const live = left && { ...left, [turn]: Math.max(0, left[turn] - (running ? spent() : 0)) };
  return { left: live, paused, pause, stop, resume: () => setPaused(false) };
}
