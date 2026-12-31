import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { dayOf } from '../mastery/mastery.ts';
import { ANTES_DE_PROBLEMAS as ANTES, isApproved, logActivity } from '../mastery/plan.ts';
import { carga, TAMANOS } from '../problemas/carga.ts';
import { elige, EXIGENCIAS, inicial, nivelVisible, porRepetir, registra, repite, type EstadoProblemas, type Exigencia, type Pedido, type Servido } from '../problemas/motor.ts';
import { aCiegas, tareaDe } from '../problemas/tarea.ts';
import { ARCHIVO, NIVELES } from '../problemas/formato.ts';
import { TEMAS, temaDe, type Grupo } from '../problemas/temas.ts';
import { fenOf, load, play } from '../rules/position.ts';
import type { AppState } from '../storage/state.ts';
import { Message } from './block.tsx';
import { Board } from './board.tsx';
import { Explore } from './explore.tsx';
import type { NombreIcono } from './iconos.ts';
import { Auxiliar, Stage } from './parts.tsx';
import { Icono, Page } from './shell.tsx';
import { skillOf } from './skills.ts';
import { go, useStore } from './store.ts';
import { TaskScreen } from './task.tsx';

export const SERIE = 10;
export const estadoDe = (s: AppState): EstadoProblemas => s.problemas ?? inicial(Object.values(s.habilidades).filter((p) => p.aprobadaEl).length);
const TOTAL = TAMANOS.reduce((a, b) => a + b, 0) * ARCHIVO;
const miles = (n: number) => n.toLocaleString('es-MX');

export function Problemas({ que }: { que: string | undefined }) {
  const { state, now, notation } = useStore();
  const [anyway, setAnyway] = useState(false);
  const known = que === undefined || que === 'hoy' || que === 'repetir' || que === 'largo' || que === 'ciegas' || que === 'reloj' || temaDe(que);
  if (!que || !known) return <Portada />;
  if (que === 'ciegas' && (notation === 'palabras' || notation === 'casillas')) {
    return (
      <Message titulo="Primero, a leer jugadas">
        <p>En este ejercicio las jugadas se leen escritas, con las letras y los números del tablero. Eso se aprende en la lección «{skillOf('notacion').titulo}».</p>
        <a class="principal" href="#/problemas">Volver a los problemas</a>
      </Message>
    );
  }
  if (!isApproved(state, ANTES) && !state.problemas && !anyway) {
    return (
      <Message titulo="Mejor después de unas lecciones">
        <p>Los problemas piden conocer todas las reglas, cuánto vale cada pieza y qué es un jaque mate. Todo eso se enseña antes de la lección «{skillOf(ANTES).titulo}». Desde ahí aparecen solos en tu sesión.</p>
        <p>Si ya sabes jugar, puedes empezar ahora. El nivel se ajusta a ti en los primeros diez.</p>
        <a class="principal" href="#/inicio">Seguir con las lecciones</a>
        <button type="button" class="secundario" onClick={() => setAnyway(true)}>Ya sé jugar, abrir los problemas</button>
      </Message>
    );
  }
  if (que === 'reloj') return <Reloj />;
  return <Serie key={que} que={que} hoy={dayOf(now())} />;
}

const FORMAS: { que: string; nombre: string; texto: string; icono: NombreIcono }[] = [
  { que: 'largo', nombre: 'Cálculo largo', texto: 'Cuatro o más jugadas tuyas. Se resuelven completos antes de tocar una pieza.', icono: 'calculo' },
  { que: 'ciegas', nombre: 'Sin mover las piezas', texto: 'Lees las jugadas, imaginas la posición y contestas.', icono: 'ciegas' },
  { que: 'reloj', nombre: 'Contra reloj', texto: 'Tres minutos de posiciones fáciles, para reconocerlas de un vistazo.', icono: 'reloj' },
];
const GRUPOS: Grupo[] = ['Táctica', 'Mates', 'Decisiones', 'Finales'];
const EXIGE: Record<Exigencia, string> = { comoda: 'Más fáciles', normal: 'A mi nivel', dura: 'Más difíciles' };

function Portada() {
  const { state, now, update } = useStore();
  const e = estadoDe(state);
  const today = now();
  const again = porRepetir(e, today).length;
  const [doneToday] = e.dias[dayOf(today)] ?? [0];
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() - 6 + i); return { d, n: e.dias[dayOf(d)]?.[0] ?? 0 }; });
  const top = Math.max(SERIE, ...week.map((w) => w.n));
  return (
    <Page titulo="Problemas" seccion="problemas" ancha>
      <p class="entrada">{miles(TOTAL)} posiciones de partidas reales, cada una con una mejor jugada comprobada. Es lo que más horas pide: ver el mismo patrón muchas veces hasta reconocerlo sin buscarlo.</p>
      <section class="veredicto">
        <p class="marcador"><strong>Nivel {nivelVisible(e)}</strong> de {NIVELES.length}</p>
        <p>{e.hechos === 0
          ? 'El nivel sube y baja con tus respuestas. Los primeros diez problemas sirven para encontrarlo.'
          : `${miles(e.hechos)} ${e.hechos === 1 ? 'problema hecho' : 'problemas hechos'}, ${Math.round((e.bien / e.hechos) * 100)} % a la primera. Hoy llevas ${doneToday}.`}</p>
        {e.hechos > 0 && (
          <ol class="semana" aria-label="Problemas por día, última semana">
            {week.map(({ d, n }) => (
              <li key={d.getTime()}><span class="columna" aria-hidden="true"><span style={{ height: `${(n / top) * 100}%` }} /></span><span class="cifra">{n}</span><span class="dato">{new Intl.DateTimeFormat('es-MX', { weekday: 'short' }).format(d)}</span></li>
            ))}
          </ol>
        )}
        <a class="principal" href="#/problemas/hoy">Resolver {SERIE} problemas mezclados</a>
        {again > 0 && <a class="secundario" href="#/problemas/repetir">Repetir {again === 1 ? 'el que fallaste' : `los ${again} que fallaste`}</a>}
        <fieldset>
          <legend>¿Qué tan difíciles?</legend>
          <div class="segmentos tres">
            {(Object.keys(EXIGENCIAS) as Exigencia[]).map((x) => (
              <label key={x}><input type="radio" name="exigencia" checked={(e.exigencia ?? 'normal') === x} onChange={() => update((s) => ({ ...s, problemas: { ...estadoDe(s), exigencia: x } }))} />{EXIGE[x]}</label>
            ))}
          </div>
        </fieldset>
      </section>
      <section>
        <h2>Otras formas de entrenar</h2>
        <ul class="grupo">
          {FORMAS.map((f) => (
            <li key={f.que}><a class="renglon-lista" href={`#/problemas/${f.que}`}><Icono nombre={f.icono} /><span class="crece"><strong>{f.nombre}</strong><span class="dato">{f.texto}{f.que === 'reloj' && e.marca ? ` Tu mejor marca: ${e.marca}.` : ''}</span></span><Icono nombre="adelante" /></a></li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Por tema</h2>
        <p class="nota">Sirve para aprender un patrón. Para comprobar que ya lo reconoces, vuelve a los mezclados.</p>
        <div class="etapas">
          {GRUPOS.map((g) => (
            <details class="grupo" key={g}>
              <summary><span class="crece"><h3>{g}</h3></span><span class="dato">{TEMAS.filter((t) => t.grupo === g).length} temas</span><Icono nombre="abajo" /></summary>
              <ul class="habilidades">
                {TEMAS.filter((t) => t.grupo === g).map((t) => {
                  const [n, ok] = e.temas[t.id] ?? [0, 0];
                  return <li key={t.id}><a class="renglon-lista" href={`#/problemas/${t.id}`}><span class="crece"><strong>{t.nombre}</strong><span class="dato">{t.que}</span></span><span class="dato">{n > 0 ? `${ok} de ${n}` : ''}</span></a></li>;
                })}
              </ul>
            </details>
          ))}
        </div>
      </section>
    </Page>
  );
}

/** Diez problemas seguidos, o los que tocaba repetir. */
function Serie({ que, hoy }: { que: string; hoy: string }) {
  const { state, update, now, notation } = useStore();
  const estado = useRef(estadoDe(state));
  estado.current = estadoDe(state);
  const repeat = que === 'repetir';
  const [queue] = useState(() => (repeat ? porRepetir(estado.current, now()).slice(0, 20) : []));
  const total = repeat ? queue.length : SERIE;
  const [index, setIndex] = useState(0);
  const [served, setServed] = useState<Servido | 'agotado'>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [trying, setTrying] = useState<string>();
  const tema = temaDe(que);
  const pedido: Pedido = que === 'largo' ? { largo: 4 } : que === 'ciegas' ? { largo: 2, ajuste: -350 } : { tema: tema?.id };

  useEffect(() => {
    if (index >= total) return;
    let alive = true;
    setServed(undefined);
    setFailed(false);
    const next = async (): Promise<Servido | 'agotado'> => {
      if (!repeat) return (await elige(estado.current, TAMANOS, pedido, Math.random, carga)) ?? 'agotado';
      const { a, id } = queue[index]!;
      const list = await carga(a);
      const indice = list.findIndex((p) => p.id === id);
      return indice < 0 ? 'agotado' : { archivo: a, indice, problema: list[indice]! };
    };
    next().then((s) => alive && setServed(s), () => alive && setFailed(true));
    return () => { alive = false; };
  }, [index, attempt]);

  const task = useMemo(() => {
    if (!served || served === 'agotado') return undefined;
    return que === 'ciegas' ? aCiegas(served.problema, notation) : tareaDe(served.problema, notation, tema?.id);
  }, [served]);

  if (total === 0) return <Message titulo="Nada que repetir hoy"><p>Los problemas que fallas vuelven al día siguiente y después cada vez más espaciados.</p><a class="principal" href="#/problemas">Ver los problemas</a></Message>;
  if (index >= total) {
    const good = results.filter(Boolean).length;
    return (
      <Page titulo="Serie terminada" seccion="problemas" volver={{ href: '#/problemas', texto: 'Problemas' }}>
        <section class="veredicto" data-tono={good * 2 >= total ? 'bien' : 'mal'}>
          <p class="marcador"><strong>{good}</strong> de {total} a la primera</p>
          <div class="tramos" aria-hidden="true">{results.map((ok, i) => <span key={i} data-hecho={ok} />)}</div>
          <p>{repeat ? 'Los que salieron bien vuelven más adelante. Los demás, mañana.' : `Vas en el nivel ${nivelVisible(estado.current)}. ${good < total ? 'Los que fallaste vuelven mañana, y otra vez a los tres días, a la semana y a las tres semanas.' : 'Los siguientes serán un poco más difíciles.'}`}</p>
        </section>
        <a class="principal" href="#/inicio">Seguir con la sesión</a>
        {!repeat && <button type="button" class="secundario" onClick={() => { setResults([]); setIndex(0); setAttempt(attempt + 1); }}>Otros {SERIE}</button>}
      </Page>
    );
  }
  const avance = `${tema?.nombre ?? { hoy: 'Problemas', repetir: 'Repetir', largo: 'Cálculo largo', ciegas: 'Sin mover' }[que]}, ${index + 1} de ${total}`;
  if (failed) {
    return (
      <Message titulo="No se cargaron los problemas">
        <p>Se descargan la primera vez que hacen falta. Lo que ya resolviste está guardado. Revisa la conexión y vuelve a cargarlos.</p>
        <button type="button" class="principal" onClick={() => setAttempt(attempt + 1)}>Cargar los problemas otra vez</button>
      </Message>
    );
  }
  if (served === 'agotado') {
    return <Message titulo="No quedan problemas nuevos aquí"><p>{repeat ? 'Este problema ya no existe en esta versión.' : 'Ya viste todos los que hay de este tipo.'}</p><button type="button" class="principal" onClick={() => (repeat ? setIndex(index + 1) : go('problemas'))}>{repeat ? 'Pasar al siguiente' : 'Elegir otro tema'}</button></Message>;
  }
  if (!served || !task) return <Message titulo="Problemas"><p role="status">Cargando el problema.</p></Message>;
  const last = index === total - 1;
  const onAttempt = ({ correcta, ayuda }: { correcta: boolean; ayuda: boolean }) => {
    const ok = correcta && !ayuda;
    setResults([...results, ok]);
    update((s) => {
      const e = estadoDe(s);
      const next = { ...s, problemas: repeat ? repite(e, served.problema.id, ok, now()) : registra(e, served, ok, now()) };
      return last && results.length + 1 >= total ? logActivity(next, 'problemas', que, now(), Math.max(1, Math.round(total * 0.8))) : next;
    });
  };
  const from = fenOf(play(load(served.problema.fen), served.problema.jugadas[0]!));
  return (
    <>
      <TaskScreen
        key={`${served.problema.id}-${index}`}
        tarea={task}
        tipo="propia"
        avance={avance}
        onAttempt={onAttempt}
        onNext={() => setIndex(index + 1)}
        textoSiguiente={last ? 'Ver mi resultado' : 'Siguiente problema'}
        extra={<Auxiliar icono="explorar" onClick={() => setTrying(from)}>Probar otras jugadas contra la computadora</Auxiliar>}
      />
      {trying && <Explore fen={trying} onClose={() => setTrying(undefined)} />}
    </>
  );
}

const SEGUNDOS = 180;
const FALLAS = 3;
/** Posiciones fáciles, una tras otra. Una jugada equivocada pasa a la siguiente. */
function Reloj() {
  const { state, update, now, notation: _ } = useStore();
  const estado = useRef(estadoDe(state));
  estado.current = estadoDe(state);
  const [phase, setPhase] = useState<'antes' | 'jugando' | 'final'>('antes');
  const [ends, setEnds] = useState(0);
  const [left, setLeft] = useState(SEGUNDOS);
  const [good, setGood] = useState(0);
  const [bad, setBad] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const [current, setCurrent] = useState<Servido>();
  const [failed, setFailed] = useState(false);
  const [note, setNote] = useState('');
  const [best] = useState(estado.current.marca ?? 0);

  const next = (score: number) => {
    setDone([]);
    // Empieza muy fácil y sube con cada acierto.
    elige(estado.current, TAMANOS, { fija: Math.min(estado.current.nivel, 500 + score * 25) }, Math.random, carga).then((s) => (s ? setCurrent(s) : setFailed(true)), () => setFailed(true));
  };
  const start = () => { setPhase('jugando'); setGood(0); setBad(0); setNote(''); setFailed(false); setCurrent(undefined); setLeft(SEGUNDOS); setEnds(Date.now() + SEGUNDOS * 1000); next(0); };
  const finish = (score: number) => {
    setPhase('final');
    update((s) => { const e = estadoDe(s); return logActivity({ ...s, problemas: { ...e, marca: Math.max(e.marca ?? 0, score) } }, 'problemas', 'reloj', now(), 3); });
  };
  useEffect(() => {
    if (phase !== 'jugando') return;
    const timer = setInterval(() => {
      const rest = Math.max(0, Math.ceil((ends - Date.now()) / 1000));
      setLeft(rest);
      if (rest === 0) finish(good);
    }, 250);
    return () => clearInterval(timer);
  }, [phase, ends, good]);

  if (failed) return <Message titulo="No se cargaron los problemas"><p>Revisa la conexión y empieza otra vez.</p><button type="button" class="principal" onClick={start}>Empezar otra vez</button></Message>;
  if (phase === 'antes') {
    return <Message titulo="Contra reloj"><p>Tienes tres minutos. Empieza con posiciones muy fáciles y suben poco a poco. A la tercera equivocación se termina.</p><p>Es para reconocer rápido lo que ya sabes. Lo difícil se piensa sin reloj.</p><button type="button" class="principal" onClick={start}>Empezar</button></Message>;
  }
  if (phase === 'final') {
    return (
      <Page titulo={left === 0 ? 'Se acabó el tiempo' : 'Tres equivocaciones'} seccion="problemas" volver={{ href: '#/problemas', texto: 'Problemas' }}>
        <section class="veredicto" data-tono="bien">
          <p class="marcador"><strong>{good}</strong> {good === 1 ? 'resuelto' : 'resueltos'}</p>
          <p>{good > best ? (best > 0 ? `Tu mejor marca era ${best}.` : 'Es tu primera marca.') : `Tu mejor marca es ${best}.`} Los que fallaste vuelven mañana, sin reloj.</p>
        </section>
        <button type="button" class="principal" onClick={start}>Otra vez</button>
        <a class="secundario" href="#/problemas">Ver los problemas</a>
      </Page>
    );
  }
  if (!current) return <Message titulo="Contra reloj"><p role="status">Cargando el problema.</p></Message>;
  const { problema } = current;
  const pos = [problema.jugadas[0]!, ...done].reduce(play, load(problema.fen));
  const side = play(load(problema.fen), problema.jugadas[0]!).turn;
  const line = problema.jugadas.slice(1);
  const settle = (ok: boolean) => {
    update((s) => ({ ...s, problemas: { ...registra(estadoDe(s), current, ok, now()), nivel: estadoDe(s).nivel } }));
    setNote(ok ? 'Bien.' : 'No era esa.');
    if (ok) { setGood(good + 1); return next(good + 1); }
    setBad(bad + 1);
    if (bad + 1 >= FALLAS) return finish(good);
    next(good);
  };
  const onMove = (uci: string) => {
    const at = done.length;
    if (play(pos, uci).isCheckmate()) return settle(true);
    if (uci !== line[at]) return settle(false);
    if (at + 1 >= line.length) return settle(true);
    setDone([...done, uci, line[at + 1]!]);
  };
  return (
    <Stage
      clave="reloj"
      avance="Contra reloj"
      titulo={`Juegan las ${side === 'white' ? 'blancas' : 'negras'}`}
      tablero={<Board fen={fenOf(pos)} etiqueta="Contra reloj" orientacion={side} ultima={done.at(-1) ?? problema.jugadas[0]} onMove={onMove} />}
    >
      <p class="cronometro"><Icono nombre="reloj" /><strong>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</strong><span class="dato">{good} resueltos, {bad} de {FALLAS} fallas</span></p>
      <p role="status">{note}</p>
    </Stage>
  );
}
