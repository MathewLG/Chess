import { useEffect, useState } from 'preact/hooks';
import { finalDe } from '../analysis/meta.ts';
import { NIVELES } from '../analysis/rival.ts';
import { startEngine } from '../analysis/browser-engine.ts';
import { queConviene, relato, revisa, sirve, type Momento } from '../analysis/revision.ts';
import { dayOf } from '../mastery/mastery.ts';
import { isApproved, isOpen, logActivity } from '../mastery/plan.ts';
import { quoted, san } from '../rules/names.ts';
import { fenOf, load, play } from '../rules/position.ts';
import type { OpenGame, SavedGame } from '../storage/state.ts';
import type { Tarea } from '../tareas/types.ts';
import { Message } from './block.tsx';
import { Board } from './board.tsx';
import { Dialog, Sheet, Stage } from './parts.tsx';
import { dayDate } from './result.tsx';
import { course, isInCourse, skillOf } from './skills.ts';
import { useStore } from './store.ts';
import { TaskScreen } from './task.tsx';
import { useRival } from './use-rival.ts';

export const INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const REGLAS = 'primera-partida';
const GUARDADAS = 30;
/** Jugadas propias en las que se hace la pausa para pensar. */
const PAUSAS = [6, 12, 20];
const RESULTADO = { ganada: 'Ganaste', perdida: 'Ganó el rival', tablas: 'Tablas' };

/** Partida completa contra Stockfish: preparar, jugar, revisar. */
export function Game() {
  const { state } = useStore();
  const [reviewing, setReviewing] = useState<number>();
  if (!isApproved(state, REGLAS)) {
    return (
      <Message titulo="Las partidas se abren al final de la primera etapa">
        <p>Primero hay que conocer todas las reglas. Mientras tanto, las lecciones traen mini-partidas con pocas piezas.</p>
        <a class="principal" href="#/inicio">Volver a tu sesión</a>
      </Message>
    );
  }
  if (state.partidaAbierta) return <Playing key={state.partidas?.length ?? 0} open={state.partidaAbierta} onReview={() => setReviewing((state.partidas?.length ?? 0))} />;
  const chosen = reviewing !== undefined ? state.partidas?.[Math.min(reviewing, state.partidas.length - 1)] : undefined;
  if (chosen) return <Review key={reviewing} index={state.partidas!.indexOf(chosen)} game={chosen} onClose={() => setReviewing(undefined)} />;
  return <Setup onReview={setReviewing} />;
}

/** Sube después de dos victorias seguidas y baja después de dos derrotas. */
export function nivelSugerido(games: SavedGame[] = []): number {
  const last = games.at(-1);
  if (!last) return 1;
  const pair = games.slice(-2);
  const same = pair.length === 2 && pair.every((g) => g.nivel === last.nivel);
  if (same && pair.every((g) => g.resultado === 'ganada')) return Math.min(NIVELES.length, last.nivel + 1);
  if (same && pair.every((g) => g.resultado === 'perdida')) return Math.max(1, last.nivel - 1);
  return last.nivel;
}

function Setup({ onReview }: { onReview: (index: number) => void }) {
  const { state, update } = useStore();
  const games = state.partidas ?? [];
  const [level, setLevel] = useState(nivelSugerido(games));
  const [side, setSide] = useState<'white' | 'black'>(games.at(-1)?.bando === 'white' ? 'black' : 'white');
  return (
    <Message titulo="Partida contra la computadora">
      <p>Juega con calma, sin reloj. Al terminar reviso la partida y elijo como máximo tres momentos importantes.</p>
      <fieldset>
        <legend>Rival</legend>
        {NIVELES.map((n) => (
          <label key={n.nivel}><input type="radio" name="nivel" checked={level === n.nivel} onChange={() => setLevel(n.nivel)} /> {n.nombre}: {n.detalle.startsWith('Stockfish') ? n.detalle : n.detalle.charAt(0).toLowerCase() + n.detalle.slice(1)}</label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Tus piezas</legend>
        <label><input type="radio" name="bando" checked={side === 'white'} onChange={() => setSide('white')} /> Blancas, empiezas tú</label>
        <label><input type="radio" name="bando" checked={side === 'black'} onChange={() => setSide('black')} /> Negras, empieza el rival</label>
      </fieldset>
      <button type="button" class="principal" onClick={() => update((s) => ({ ...s, partidaAbierta: { nivel: level, bando: side, jugadas: [] } }))}>Jugar</button>
      {games.length > 0 && (
        <>
          <h2>Tus últimas partidas</h2>
          <ul class="lista">
            {games.map((g, i) => ({ g, i })).slice(-5).reverse().map(({ g, i }) => (
              <li key={i}><button type="button" class="enlace" onClick={() => onReview(i)}>{RESULTADO[g.resultado]}, nivel {g.nivel}, {dayDate(g.dia)}</button></li>
            ))}
          </ul>
        </>
      )}
      <a class="enlace" href="#/inicio">Volver al inicio</a>
    </Message>
  );
}

function Playing({ open, onReview }: { open: OpenGame; onReview: () => void }) {
  const { state, notation, update, now } = useStore();
  const game = useRival(INICIO, open.bando, open.nivel, (moves) => finalDe(INICIO, moves) !== 'sigue', open.jugadas);
  const [leaving, setLeaving] = useState(false);
  /** Jugada elegida en una pausa: falta decir qué contestará el rival. */
  const [pending, setPending] = useState<string>();
  const [foreseen, setForeseen] = useState<Record<string, string>>(open.previstas ?? {});
  useEffect(() => {
    update((s) => (s.partidaAbierta ? { ...s, partidaAbierta: { ...s.partidaAbierta, jugadas: game.moves, previstas: foreseen } } : s));
  }, [game.moves, foreseen]);

  const end = finalDe(INICIO, game.moves);
  const own = game.positions.filter((p) => p.turn === open.bando).length;
  const method = isApproved(state, 'rutina');
  const pause = game.mine && !game.over && PAUSAS.includes(own);
  const finish = (resultado: SavedGame['resultado']) => {
    update((s) => {
      const { partidaAbierta: _open, ...rest } = s;
      const saved: SavedGame = { ...open, jugadas: game.moves, previstas: foreseen, dia: dayOf(now()), resultado };
      return logActivity({ ...rest, partidas: [...(s.partidas ?? []), saved].slice(-GUARDADAS) }, 'partida', 'completa', now());
    });
    onReview();
  };
  const result: SavedGame['resultado'] = end === 'mate' ? (game.mine ? 'perdida' : 'ganada') : 'tablas';
  const WHY: Record<string, string> = {
    mate: result === 'ganada' ? 'Diste jaque mate.' : 'El rival dio jaque mate.', ahogado: 'Tablas: un rey quedó ahogado.',
    repeticion: 'Tablas: la misma posición apareció tres veces.', insuficiente: 'Tablas: no quedan piezas suficientes para dar mate.', cincuenta: 'Tablas: 50 jugadas sin captura ni movimiento de peón.',
  };
  const titulo = game.over ? RESULTADO[result]
    : pending ? '¿Qué responderá el rival?'
    : game.status === 'cargando' ? 'Preparando a tu rival'
    : game.status === 'error' ? 'Tu rival no responde'
    : pause ? 'Pausa para pensar'
    : game.mine ? 'Te toca' : `Rival de nivel ${open.nivel}`;
  const after = pending ? play(game.pos, pending) : undefined;
  const last = game.moves.at(-1);
  const move = (uci: string) => {
    if (pending) {
      setForeseen({ ...foreseen, [game.moves.length]: uci });
      setPending(undefined);
      return game.move(pending);
    }
    if (pause && method && !play(game.pos, uci).isEnd()) return setPending(uci);
    game.move(uci);
  };
  return (
    <>
      <Stage
        clave={`juego-${game.over}-${pause}-${game.status === 'cargando'}-${pending ?? ''}`}
        avance={`Partida, jugada ${Math.max(1, own)}`}
        titulo={titulo}
        tablero={<Board fen={fenOf(after ?? game.pos)} etiqueta="Partida" orientacion={open.bando} ultima={pending ?? last} {...(pending || game.canMove ? { onMove: move } : {})} />}
        principal={game.over ? { texto: 'Revisar la partida', accion: () => finish(result) } : game.status === 'error' && { texto: 'Cargar al rival otra vez', accion: game.retry }}
        acciones={!game.over && (pending
          ? <button type="button" class="enlace" onClick={() => setPending(undefined)}>Cambiar mi jugada</button>
          : <button type="button" class="enlace" onClick={() => setLeaving(true)}>Abandonar la partida</button>)}
      >
        <p>{game.over ? WHY[end]
          : pending ? 'Tu jugada está en el tablero, pero aún puedes cambiarla. Mueve la pieza con la que crees que contestará.'
          : game.status === 'cargando' ? 'Cargando a tu rival. La primera vez descarga 1.8 MB.'
          : game.status === 'error' ? `${game.error} La partida está guardada.`
          : !game.mine ? 'El rival está pensando.'
          : pause && method ? 'Antes de mover: ¿qué quiere el rival? ¿Quién está mejor? Busca dos o tres candidatas y sigue cada una hasta su respuesta más molesta.'
          : pause ? 'Antes de mover: ¿qué hizo el rival con su última jugada? ¿Tu rey está en jaque? ¿Qué puede capturar cada bando?'
          : game.pos.isCheck() ? 'Tu rey está en jaque.' : last ? `El rival jugó ${quoted(game.positions.at(-2)!, last, notation)}.` : 'Empiezas tú.'}</p>
      </Stage>
      {leaving && (
        <Dialog titulo="Abandonar la partida" onClose={() => setLeaving(false)}>
          <p>Contará como victoria del rival. Si solo quieres descansar, cierra la app: la partida se guarda en cada jugada.</p>
          <button type="button" class="principal" onClick={() => { setLeaving(false); finish('perdida'); }}>Abandonar y revisar</button>
        </Dialog>
      )}
    </>
  );
}

const CAUSA: Record<Momento['clase'], string> = {
  'regla': 'Regla del juego', 'amenaza-no-vista': 'No viste lo que quería el rival', 'candidata-omitida': 'Te faltó considerar una jugada',
  'calculo-incompleto': 'Faltó ver la respuesta del rival', 'mala-evaluacion': 'La cuenta no salía', 'concepto-faltante': 'Falta un concepto', 'sin-clasificar': 'Sin causa clara',
};

function Review({ index, game, onClose }: { index: number; game: SavedGame; onClose: () => void }) {
  const { state, notation, update } = useStore();
  const [advance, setAdvance] = useState(0);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  /** Momento que se está viendo. Al pasar del último se muestra el resumen. */
  const [at, setAt] = useState(0);
  const moments = game.momentos;
  useEffect(() => {
    if (moments) return;
    let alive = true;
    let close = () => {};
    setError('');
    (async () => {
      const engine = await startEngine();
      close = engine.close;
      if (!alive) return engine.close();
      const found = await revisa(INICIO, game.jugadas, game.bando, engine.analyse, (x) => alive && setAdvance(x), game.previstas);
      engine.close();
      if (alive) update((s) => ({ ...s, partidas: s.partidas!.map((g, i) => (i === index ? { ...g, momentos: found } : g)) }));
    })().catch((reason: Error) => alive && setError(reason.message));
    return () => {
      alive = false;
      close();
    };
  }, [attempt, moments === undefined]);

  if (!moments) {
    return (
      <Message titulo={error ? 'No pude revisar la partida' : 'Revisando tu partida'}>
        {error
          ? <><p>{error} La partida está guardada y puedes revisarla después.</p><button type="button" class="principal" onClick={() => setAttempt(attempt + 1)}>Revisar otra vez</button></>
          : <><p>Stockfish mira cada posición y busca los momentos que más cambiaron el resultado.</p><progress max={1} value={advance} aria-label="Avance de la revisión" /></>}
        <button type="button" class="enlace" onClick={onClose}>Dejarlo para después</button>
      </Message>
    );
  }
  const m = moments[at];
  if (m) {
    const pos = load(m.fen);
    const best = Object.keys(m.j)[0]!;
    const n = Math.floor(m.indice / 2) + 1;
    const saw = m.respuesta && play(pos, m.jugada);
    const expected = game.previstas?.[m.indice];
    const task: Tarea = {
      id: `revision-${index}-${at}`,
      titulo: `Jugada ${n}: ¿qué era mejor?`,
      texto: `${relato(m, notation)}${expected && saw && expected !== m.respuesta ? ` En la pausa esperabas ${quoted(saw, expected, notation)}.` : ''} Vuelve a la posición de antes y busca algo mejor.`,
      vista: { fen: m.fen, orientacion: game.bando },
      accion: { tipo: 'jugada' },
      revisa: ([u]) => (sirve(m, u!)
        ? { bien: true, texto: `Esa jugada mantiene la partida como la mejor de Stockfish.` }
        : { bien: false, texto: `${u === m.jugada ? 'Es la misma de la partida.' : 'Tampoco resuelve el problema.'}${m.j[u!]?.[1] ? ` El rival contesta ${quoted(play(pos, u!), m.j[u!]![1]!, notation)}.` : ''}` }),
      correcta: [best],
      solucion: { texto: `Stockfish prefiere ${quoted(pos, best, notation)}.`, vista: { flechas: [{ desde: best.slice(0, 2), hasta: best.slice(2, 4), papel: 'ataca' }] } },
      pista: saw ? `Tu jugada fue ${quoted(pos, m.jugada, notation)} y el rival podía contestar ${quoted(saw, m.respuesta!, notation)}.` : `Tu jugada fue ${quoted(pos, m.jugada, notation)}.`,
    };
    return <TaskScreen key={at} tarea={task} tipo="leccion" avance={`Revisión, momento ${at + 1} de ${moments.length}`} onNext={() => setAt(at + 1)} textoSiguiente={at + 1 < moments.length ? 'Ver el siguiente momento' : 'Ver qué practicar'} />;
  }

  const target = queConviene(moments);
  const advice = target && isInCourse(target) ? whereToGo(target) : undefined;
  return (
    <Message titulo={RESULTADO[game.resultado]}>
      {moments.length === 0
        ? <p>No encontré errores importantes tuyos en esta partida. Si te resultó fácil, prueba el siguiente nivel.</p>
        : <Sheet titulo="Momentos importantes" renglones={moments.map((x) => ({ rotulo: `Jugada ${Math.floor(x.indice / 2) + 1}: ${san(load(x.fen), x.jugada, notation)}`, texto: CAUSA[x.clase] }))} />}
      {moments.map((x, i) => x.clase !== 'sin-clasificar' && (
        <button type="button" class="enlace" key={i} onClick={() => discard(i)}>Jugada {Math.floor(x.indice / 2) + 1}: no fue eso</button>
      ))}
      {advice && <p>{advice.texto}</p>}
      {advice ? <a class="principal" href={`#/leccion/${advice.skill}`}>{advice.accion}</a> : <a class="principal" href="#/inicio">Volver al inicio</a>}
      {moments.length > 0 && <button type="button" class="enlace" onClick={() => setAt(0)}>Ver los momentos otra vez</button>}
      <button type="button" class="enlace" onClick={onClose}>Ir a partidas</button>
    </Message>
  );

  /** Quien jugó sabe mejor qué pensó: ese momento deja de contar para la recomendación. */
  function discard(which: number) {
    const momentos = moments!.map((x, i) => (i === which ? { ...x, clase: 'sin-clasificar' as const } : x));
    update((s) => ({ ...s, partidas: s.partidas!.map((g, i) => (i === index ? { ...g, momentos } : g)) }));
  }
  /** La habilidad que explica el error o, si aún no se abre, la lección que lleva a ella. */
  function whereToGo(skill: string): { skill: string; texto: string; accion: string } {
    const { titulo } = skillOf(skill);
    if (isApproved(state, skill)) return { skill, texto: `Lo que más conviene practicar es «${titulo}». Ya la aprobaste: una ronda corta te ayudará a usarla en partida.`, accion: 'Practicar ahora' };
    if (isOpen(state, skillOf(skill))) return { skill, texto: `Lo que más conviene practicar es «${titulo}».`, accion: 'Abrir esa lección' };
    const next = course.find((s) => !isApproved(state, s.id) && isOpen(state, s) && leadsTo(s.id, skill)) ?? course.find((s) => !isApproved(state, s.id) && isOpen(state, s))!;
    return { skill: next.id, texto: `Lo que falló se aprende en «${titulo}». Para llegar ahí, sigue con «${next.titulo}».`, accion: 'Seguir con esa lección' };
  }
}

/** `from` está en el camino de prerrequisitos de `to`. */
function leadsTo(from: string, to: string): boolean {
  const { prerequisitos } = skillOf(to);
  return prerequisitos.includes(from) || prerequisitos.some((p) => leadsTo(from, p));
}
