import { useEffect, useState } from 'preact/hooks';
import { finalDe } from '../analysis/meta.ts';
import { NIVELES } from '../analysis/rival.ts';
import { startEngine } from '../analysis/browser-engine.ts';
import { queConviene, relato, revisa, sirve, type Momento } from '../analysis/revision.ts';
import { dayOf } from '../mastery/mastery.ts';
import { isApproved, isOpen, logActivity } from '../mastery/plan.ts';
import { quoted, san } from '../rules/names.ts';
import { fenOf, INICIO, load, play } from '../rules/position.ts';
import type { OpenGame, SavedGame } from '../storage/state.ts';
import type { Tarea } from '../tareas/types.ts';
import { Message } from './block.tsx';
import { empieza, OPCIONES, type Asiento, type Bando, type Opciones } from '../partida/libre.ts';
import { Analizada, comienzos } from './analizada.tsx';
import { Board, Pieza } from './board.tsx';
import { Libre } from './libre.tsx';
import { Auxiliar, Dialog, Sheet, Stage } from './parts.tsx';
import { dayDate } from './result.tsx';
import { Icono, Page } from './shell.tsx';
import { course, isInCourse, skillOf } from './skills.ts';
import { useStore } from './store.ts';
import { TaskScreen } from './task.tsx';
import { useRival } from './use-rival.ts';

export const REGLAS = 'primera-partida';
const GUARDADAS = 30;
/** Jugadas propias en las que se hace la pausa para pensar. */
const PAUSAS = [6, 12, 20];
const RESULTADO = { ganada: 'Ganaste', perdida: 'Ganó el rival', tablas: 'Tablas' };

/** Partida completa contra Stockfish: preparar, jugar, revisar. */
export function Game({ que }: { que: string | undefined }) {
  const { state } = useStore();
  const [reviewing, setReviewing] = useState<number>();
  if (state.partidaAbierta) return <Playing key={state.partidas?.length ?? 0} open={state.partidaAbierta} onReview={() => setReviewing((state.partidas?.length ?? 0))} />;
  if (state.libre) return <Libre key={state.libre.id} open={state.libre} onReview={() => setReviewing(state.partidas?.length ?? 0)} />;
  const chosen = reviewing !== undefined ? state.partidas?.[Math.min(reviewing, state.partidas.length - 1)] : undefined;
  if (chosen) return <Review key={reviewing} index={state.partidas!.indexOf(chosen)} game={chosen} onClose={() => setReviewing(undefined)} />;
  return <Setup pide={que === 'pc' || que === 'dos' ? que : undefined} onReview={setReviewing} />;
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

const RELOJES = [
  { id: 'sin', texto: 'Sin reloj' }, { id: '5+0', texto: '5 min' }, { id: '10+0', texto: '10 min' },
  { id: '15+10', texto: '15 + 10' }, { id: '30+0', texto: '30 min' }, { id: 'otro', texto: 'Otro' },
];
const MINUTOS = [1, 2, 3, 5, 10, 15, 20, 30, 45, 60, 90, 120];
const SEGUNDOS = [0, 1, 2, 3, 5, 10, 15, 20, 30, 60];

type Modo = 'guiada' | Opciones['modo'];

function Setup({ pide, onReview }: { pide: Modo | undefined; onReview: (index: number) => void }) {
  const { state, update, now } = useStore();
  const games = state.partidas ?? [];
  const ready = isApproved(state, REGLAS);
  const last = state.opcionesLibre ?? OPCIONES;
  const [mode, setMode] = useState<Modo>(pide ?? state.opcionesLibre?.modo ?? (ready ? 'guiada' : 'pc'));
  const [level, setLevel] = useState(state.opcionesLibre?.nivel ?? nivelSugerido(games));
  const [side, setSide] = useState<Bando>(state.opcionesLibre?.bando ?? (games.at(-1)?.bando === 'white' ? 'black' : 'white'));
  const [seat, setSeat] = useState<Asiento>(last.asiento);
  const saved = last.reloj ? `${last.reloj.minutos}+${last.reloj.incremento}` : 'sin';
  const [clock, setClock] = useState(RELOJES.some((r) => r.id === saved) ? saved : 'otro');
  const [minutes, setMinutes] = useState(last.reloj?.minutos ?? 10);
  const [extra, setExtra] = useState(last.reloj?.incremento ?? 0);
  const [live, setLive] = useState(last.evalua ?? true);
  const guided = mode === 'guiada';
  const start = () => {
    if (guided) return update(({ opcionesLibre: _free, ...s }) => ({ ...s, partidaAbierta: { nivel: level, bando: side, jugadas: [] } }));
    const [m, i] = clock === 'otro' ? [minutes, extra] : clock.split('+').map(Number);
    const options: Opciones = { modo: mode, nivel: level, bando: side, asiento: seat, evalua: live, ...(clock === 'sin' ? {} : { reloj: { minutos: m!, incremento: i! } }) };
    update((s) => ({ ...s, opcionesLibre: options, libre: empieza(options, now().getTime()) }));
  };
  return (
    <Page titulo="Partidas" seccion="partidas">
      <fieldset>
        <legend class="oculto">Tipo de partida</legend>
        <div class="segmentos">
          {([['guiada', 'Guiada'], ['pc', 'Libre'], ['dos', 'Dos personas']] as const).map(([value, text]) => (
            <label key={value}><input type="radio" name="modo" checked={mode === value} onChange={() => setMode(value)} /><span>{text}</span></label>
          ))}
        </div>
        <p class="nota">{{
          guiada: 'Contra la computadora, sin reloj y con pausas para pensar. Al terminar reviso la partida y elijo como máximo tres momentos importantes.',
          pc: 'Contra la computadora, sin pausas ni consejos. Tú eliges el tiempo.',
          dos: 'Dos personas en este dispositivo, por turnos.',
        }[mode]}</p>
      </fieldset>
      {guided && !ready ? (
        <>
          <p>La partida guiada se abre al final de la primera etapa, cuando ya conoces todas las reglas. Mientras tanto, las lecciones traen partidas cortas con pocas piezas.</p>
          <a class="principal" href="#/inicio">Volver a tu sesión</a>
        </>
      ) : (
        <>
          {mode !== 'dos' && (
            <fieldset>
              <legend>Tus piezas</legend>
              <div class="bandos">
                {([['white', 'Blancas', 'Empiezas tú'], ['black', 'Negras', 'Empieza el rival']] as const).map(([value, name, detail]) => (
                  <label key={value}>
                    <input type="radio" name="bando" checked={side === value} onChange={() => setSide(value)} />
                    <Pieza rol="king" color={value} />
                    <span><strong>{name}</strong><span class="dato">{detail}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {!guided && (
            <fieldset>
              <legend>Tiempo para cada quien</legend>
              <div class="segmentos tres">
                {RELOJES.map((r) => <label key={r.id}><input type="radio" name="reloj" checked={clock === r.id} onChange={() => setClock(r.id)} /><span>{r.texto}</span></label>)}
              </div>
              {clock === 'otro' && (
                <div class="pareja">
                  <label class="campo">Minutos<select value={minutes} onChange={(e) => setMinutes(Number(e.currentTarget.value))}>{MINUTOS.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
                  <label class="campo">Segundos extra<select value={extra} onChange={(e) => setExtra(Number(e.currentTarget.value))}>{SEGUNDOS.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
                </div>
              )}
              {(clock === '15+10' || clock === 'otro') && <p class="nota">{clock === 'otro' ? '' : '15 minutos y 10 segundos extra. '}Los segundos extra se suman después de cada jugada.</p>}
            </fieldset>
          )}
          {mode === 'dos' ? (
            <fieldset>
              <legend>Cómo se sientan</legend>
              <div class="grupo">
                {([['frente', 'Frente a frente', 'Las piezas negras se ven derechas desde el otro lado'], ['gira', 'Del mismo lado', 'El tablero gira en cada turno'], ['fijo', 'Sin girar', 'Las blancas siempre abajo']] as const).map(([value, name, detail]) => (
                  <label class="renglon-lista" key={value}>
                    <input type="radio" name="asiento" checked={seat === value} onChange={() => setSeat(value)} />
                    <span class="crece"><strong>{name}</strong><span class="dato">{detail}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <fieldset>
              <legend>Rival</legend>
              <div class="grupo">
                {NIVELES.map((n) => (
                  <label class="renglon-lista" key={n.nivel}>
                    <input type="radio" name="nivel" checked={level === n.nivel} onChange={() => setLevel(n.nivel)} />
                    <span class="crece"><strong>{n.nombre}</strong><span class="dato">{n.detalle}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {!guided && (
            <fieldset>
              <legend>Quién va mejor</legend>
              <div class="segmentos">
                {([[true, 'Mostrar'], [false, 'Ocultar']] as const).map(([value, text]) => (
                  <label key={text}><input type="radio" name="evalua" checked={live === value} onChange={() => setLive(value)} /><span>{text}</span></label>
                ))}
              </div>
              <p class="nota">{live ? 'Una barra junto al tablero indica quién va mejor y cada jugada recibe una calificación. Es una ayuda: en un torneo no la tendrías.' : 'Juegas sin ayuda. Al terminar puedes analizar la partida completa.'}</p>
            </fieldset>
          )}
          <div class="jugar"><button type="button" class="principal" onClick={start}>Jugar</button></div>
        </>
      )}
      {games.length > 0 && mode !== 'dos' && (
        <section>
          <h2>Tus últimas partidas</h2>
          <ul class="grupo">
            {games.map((g, i) => ({ g, i })).slice(-5).reverse().map(({ g, i }) => (
              <li key={i}>
                <button type="button" class="renglon-lista" onClick={() => onReview(i)}>
                  <Pieza rol="king" color={g.bando} />
                  <span class="crece"><strong>{RESULTADO[g.resultado]}</strong><span class="dato">Nivel {g.nivel}, {dayDate(g.dia)}</span></span>
                  <Icono nombre="adelante" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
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
          ? <div class="auxiliares"><Auxiliar icono="regresar" onClick={() => setPending(undefined)}>Cambiar mi jugada</Auxiliar></div>
          : <div class="auxiliares"><Auxiliar icono="abandonar" onClick={() => setLeaving(true)}>Abandonar la partida</Auxiliar></div>)}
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
  const [at, setAt] = useState(game.momentos?.length ?? 0);
  const [whole, setWhole] = useState(false);
  const moments = game.momentos;
  useEffect(() => {
    if (moments) return;
    let alive = true;
    let close = () => {};
    setError('');
    (async () => {
      const [engine, known] = await Promise.all([startEngine(), comienzos()]);
      close = engine.close;
      if (!alive) return engine.close();
      const { momentos, analisis } = await revisa(INICIO, game.jugadas, game.bando, engine.analyse, (x) => alive && setAdvance(x), game.previstas, game.analisis, known);
      engine.close();
      if (alive) update((s) => ({ ...s, partidas: s.partidas!.map((g, i) => (i === index ? { ...g, momentos, analisis } : g)) }));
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
        <button type="button" class="secundario" onClick={onClose}>Dejarlo para después</button>
      </Message>
    );
  }
  if (whole) {
    return (
      <Analizada
        jugadas={game.jugadas} abajo={game.bando} nombres={game.bando === 'white' ? { white: 'Tú', black: 'Rival' } : { white: 'Rival', black: 'Tú' }} analisis={game.analisis}
        onAnalisis={(analisis) => update((s) => ({ ...s, partidas: s.partidas!.map((g, i) => (i === index ? { ...g, analisis } : g)) }))} onClose={() => setWhole(false)}
      />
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
    <Page titulo={RESULTADO[game.resultado]} seccion="partidas" volver={{ href: '#/partida', texto: 'Partidas' }}>
      {moments.length === 0
        ? <p>No encontré errores importantes tuyos en esta partida. Si te resultó fácil, prueba el siguiente nivel.</p>
        : <Sheet titulo="Momentos importantes" renglones={moments.map((x) => ({ rotulo: `Jugada ${Math.floor(x.indice / 2) + 1}: ${san(load(x.fen), x.jugada, notation)}`, texto: CAUSA[x.clase] }))} />}
      <div class="auxiliares">
        {moments.map((x, i) => x.clase !== 'sin-clasificar' && <Auxiliar icono="cerrar" key={i} onClick={() => discard(i)}>Jugada {Math.floor(x.indice / 2) + 1}: no fue eso</Auxiliar>)}
      </div>
      {advice && <p>{advice.texto}</p>}
      {advice ? <a class="principal" href={`#/leccion/${advice.skill}`}>{advice.accion}</a> : <a class="principal" href="#/inicio">Volver al inicio</a>}
      <button type="button" class="secundario" onClick={() => setWhole(true)}>Ver la partida jugada por jugada</button>
      {moments.length > 0 && <button type="button" class="secundario" onClick={() => setAt(0)}>Ver los momentos otra vez</button>}
      <button type="button" class="secundario" onClick={onClose}>Ir a partidas</button>
    </Page>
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
