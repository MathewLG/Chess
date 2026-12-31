import { useEffect, useMemo, useState } from 'preact/hooks';
import { cargaEstudio, ESTUDIOS, fichaDe, PARTIDAS } from '../estudios/carga.ts';
import { conNotacion, type Area, type CapituloListo, type EstudioListo, type Ficha, type Paso } from '../estudios/formato.ts';
import { capituloPendiente, conPalabras, empezado, juzga, siguienteEstudio, terminaCapitulo, tocaRepetir, type Veredicto } from '../estudios/motor.ts';
import { dayOf } from '../mastery/mastery.ts';
import { isApproved, logActivity } from '../mastery/plan.ts';
import { UNA } from '../lecciones/avanzado/comun.ts';
import { san } from '../rules/names.ts';
import { fenOf, load, play } from '../rules/position.ts';
import { parseSquare } from 'chessops/util';
import { Message } from './block.tsx';
import { Board } from './board.tsx';
import { Explore } from './explore.tsx';
import { Explorador } from './explorador.tsx';
import { Auxiliar, Stage } from './parts.tsx';
import { Icono, Page } from './shell.tsx';
import { skillOf } from './skills.ts';
import { go, useStore } from './store.ts';

const AREAS: { area: Area; texto: string }[] = [
  { area: 'Finales', texto: 'Posiciones que se repiten en miles de partidas y tienen una respuesta exacta.' },
  { area: 'Ataque y cálculo', texto: 'Cómo se abre un rey y cuándo vale la pena entregar piezas.' },
  { area: 'Estrategia', texto: 'Qué hacer cuando no hay nada que capturar.' },
  { area: 'Estructuras de peones', texto: 'Cada forma de peones trae sus propios planes para los dos bandos.' },
  { area: 'Aperturas', texto: 'Las ideas detrás de las primeras jugadas, no listas para memorizar.' },
  { area: 'Partidas comentadas', texto: 'Partidas históricas completas, jugada por jugada.' },
  { area: 'Composiciones', texto: 'Posiciones inventadas para sorprender. Afilan la imaginación.' },
];

export function Estudios({ que }: { que: string | undefined }) {
  const { state } = useStore();
  const [anyway, setAnyway] = useState(false);
  if (que === 'aperturas') return <Explorador />;
  if (que === 'adivina') return <Adivina />;
  const [id, cap] = (que ?? '').split('.') as [string, string?];
  const ficha = fichaDe(id);
  if (!ficha) return <Portada />;
  if (!isApproved(state, ficha.antes) && !state.estudios?.[id] && !anyway) {
    return (
      <Message titulo={ficha.titulo}>
        <p>Este estudio usa ideas de la lección «{skillOf(ficha.antes).titulo}», que todavía no apruebas.</p>
        <a class="principal" href="#/estudios">Elegir otro estudio</a>
        <button type="button" class="secundario" onClick={() => setAnyway(true)}>Ya conozco esas ideas, abrirlo</button>
      </Message>
    );
  }
  return <Abierto key={id} ficha={ficha} inicial={cap === undefined ? undefined : Number(cap)} />;
}

function Estado({ ficha }: { ficha: Ficha }) {
  const { state, now } = useStore();
  const e = state.estudios?.[ficha.id];
  const [text, icon, tone] = !isApproved(state, ficha.antes) && !e ? ['Más adelante', 'cerrada', 'Cerrada'] as const
    : empezado(e) ? [`${Object.keys(e!.ronda).length} de ${ficha.capitulos}`, 'progreso', 'En progreso'] as const
    : tocaRepetir(e, now()) ? ['Toca repetir', 'repasar', 'Toca repasar'] as const
    : e?.hechoEl ? [`${e.ultima![0]} de ${e.ultima![1]}`, 'bien', 'Aprobada'] as const : [undefined, 'disponible', 'Disponible'] as const;
  return (
    <a class="renglon-lista" href={`#/estudios/${ficha.id}`}>
      <span class="estado" data-estado={tone}><Icono nombre={icon} /></span>
      <span class="crece"><strong>{ficha.titulo}</strong><span class="dato">{ficha.resumen}</span>{text && <span class="dato">{e?.hechoEl && !empezado(e) && !tocaRepetir(e, now()) ? `Encontraste ${text}` : text}</span>}</span>
    </a>
  );
}

function Portada() {
  const { state, now } = useStore();
  const all = state.estudios ?? {};
  const next = siguienteEstudio(ESTUDIOS, all, (s) => isApproved(state, s), now());
  const done = ESTUDIOS.filter((f) => all[f.id]?.hechoEl).length;
  const games = PARTIDAS.filter((f) => all[f.id]?.hechoEl).length;
  return (
    <Page titulo="Estudios" seccion="estudios" ancha>
      <p class="entrada">Aquí se estudia despacio. Cada estudio toma un solo tema y lo trabaja a fondo: ves las jugadas, encuentras las importantes y pruebas qué pasa con las otras.</p>
      <section class="veredicto">
        <p class="marcador"><strong>{done}</strong> de {ESTUDIOS.length} estudios terminados</p>
        {next
          ? <><p>{empezado(all[next.id]) ? 'Dejaste a medias' : tocaRepetir(all[next.id], now()) ? 'Toca repetir' : 'Sigue'} «{next.titulo}». {next.resumen}</p><a class="principal" href={`#/estudios/${next.id}`}>{empezado(all[next.id]) ? 'Continuar el estudio' : 'Abrir el estudio'}</a></>
          : <p>{done === 0 ? 'Se abren conforme avanzas en las lecciones: los primeros, con las de finales y táctica. Si ya conoces el tema, puedes abrir cualquiera.' : 'No hay ninguno pendiente hoy. Los terminados vuelven a las dos semanas y a los dos meses.'}</p>}
      </section>
      <section>
        <h2>Para explorar</h2>
        <ul class="grupo">
          {PARTIDAS.length > 0 && <li><a class="renglon-lista" href="#/estudios/adivina"><Icono nombre="partidas" /><span class="crece"><strong>Adivina la jugada</strong><span class="dato">{PARTIDAS.length} partidas de grandes jugadores. Te sientas en su lugar y decides antes de ver qué hicieron.{games > 0 ? ` Llevas ${games}.` : ''}</span></span><Icono nombre="adelante" /></a></li>}
          <li><a class="renglon-lista" href="#/estudios/aperturas"><Icono nombre="explorar" /><span class="crece"><strong>Explorador de aperturas</strong><span class="dato">Mueve las piezas y mira cómo se llama cada camino y qué se suele jugar después.</span></span><Icono nombre="adelante" /></a></li>
        </ul>
      </section>
      <div class="etapas">
        {AREAS.map(({ area, texto }) => {
          const list = ESTUDIOS.filter((f) => f.area === area);
          if (list.length === 0) return null;
          return (
            <details class="grupo" key={area} open={next?.area === area}>
              <summary><span class="crece"><h2>{area}</h2><span class="dato">{list.filter((f) => all[f.id]?.hechoEl).length} de {list.length}</span></span><Icono nombre="abajo" /></summary>
              <p class="prosa nota">{texto}</p>
              <ul class="habilidades">{list.map((f) => <li key={f.id}><Estado ficha={f} /></li>)}</ul>
            </details>
          );
        })}
      </div>
    </Page>
  );
}

/** Partidas completas, agrupadas por quien hay que imitar. */
function Adivina() {
  const { state } = useStore();
  const all = state.estudios ?? {};
  const groups = useMemo(() => {
    const by = new Map<string, Ficha[]>();
    for (const f of PARTIDAS) (by.get(f.resumen) ?? by.set(f.resumen, []).get(f.resumen)!).push(f);
    return [...by];
  }, []);
  const pending = PARTIDAS.filter((f) => !all[f.id]?.hechoEl);
  return (
    <Page titulo="Adivina la jugada" seccion="estudios" volver={{ href: '#/estudios', texto: 'Estudios' }} ancha>
      <p class="entrada">Juegas en el lugar de un gran jugador. Decides, y después ves qué hizo. Cuenta cualquier jugada que Stockfish considere igual de buena, aunque no sea la de la partida.</p>
      {pending.length > 0 && <button type="button" class="principal" onClick={() => go(`estudios/${pending[Math.floor(Math.random() * pending.length)]!.id}`)}>Abrir una al azar</button>}
      <div class="etapas">
        {groups.map(([player, list]) => (
          <details class="grupo" key={player}>
            <summary><span class="crece"><h2>{player}</h2><span class="dato">{list.filter((f) => all[f.id]?.hechoEl).length} de {list.length}</span></span><Icono nombre="abajo" /></summary>
            <ul class="habilidades">
              {list.map((f) => { const e = all[f.id]; return <li key={f.id}><a class="renglon-lista" href={`#/estudios/${f.id}`}><span class="crece"><strong>{f.titulo}</strong><span class="dato">{f.jugadas} jugadas por decidir</span></span><span class="dato">{e?.ultima ? `${e.ultima[0]} de ${e.ultima[1]}` : ''}</span></a></li>; })}
            </ul>
          </details>
        ))}
      </div>
    </Page>
  );
}

function Abierto({ ficha, inicial }: { ficha: Ficha; inicial: number | undefined }) {
  const { state, update, now } = useStore();
  const [study, setStudy] = useState<EstudioListo>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [cap, setCap] = useState(() => (inicial !== undefined && inicial < ficha.capitulos ? inicial : capituloPendiente(state.estudios?.[ficha.id], ficha.capitulos)));
  const [result, setResult] = useState<[number, number]>();
  useEffect(() => {
    let alive = true;
    setFailed(false);
    cargaEstudio(ficha.id).then((s) => alive && setStudy(s), () => alive && setFailed(true));
    return () => { alive = false; };
  }, [attempt]);
  const e = state.estudios?.[ficha.id];
  if (failed) {
    return (
      <Message titulo="No se cargó el estudio">
        <p>Se descarga la primera vez que lo abres. Revisa la conexión y vuelve a cargarlo.</p>
        <button type="button" class="principal" onClick={() => setAttempt(attempt + 1)}>Cargar el estudio otra vez</button>
      </Message>
    );
  }
  if (!study) return <Message titulo={ficha.titulo}><p role="status">Cargando el estudio.</p></Message>;
  if (result) {
    const finished = !empezado(e);
    const next = capituloPendiente(e, ficha.capitulos);
    const [good, asked] = finished ? e!.ultima! : result;
    return (
      <Page titulo={finished ? (ficha.capitulos > 1 ? 'Estudio terminado' : 'Partida terminada') : 'Capítulo terminado'} seccion="estudios" volver={{ href: PARTIDAS.includes(ficha) ? '#/estudios/adivina' : '#/estudios', texto: PARTIDAS.includes(ficha) ? 'Adivina la jugada' : 'Estudios' }}>
        <section class="veredicto" data-tono={good * 2 >= asked ? 'bien' : 'mal'}>
          {asked > 0 && <p class="marcador"><strong>{good}</strong> de {asked} jugadas a la primera</p>}
          <p>{finished
            ? (PARTIDAS.includes(ficha) ? 'Cuando algo no coincida, pregúntate qué vio esa persona que tú no buscaste.' : e!.vueltas <= 2 ? `Lo volverás a ver en ${e!.vueltas === 1 ? 'dos semanas' : 'dos meses'}, para comprobar que se quedó.` : 'Ya lo repasaste tres veces. Puedes abrirlo cuando quieras.')
            : `Sigue el capítulo ${next + 1} de ${ficha.capitulos}: «${study.capitulos[next]!.titulo}».`}</p>
        </section>
        {finished ? <><a class="principal" href="#/inicio">Seguir con la sesión</a>{PARTIDAS.includes(ficha) && <a class="secundario" href="#/estudios/adivina">Elegir otra partida</a>}</> : <button type="button" class="principal" onClick={() => { setCap(next); setResult(undefined); }}>Siguiente capítulo</button>}
        {!finished && <a class="secundario" href="#/inicio">Dejarlo aquí por hoy</a>}
      </Page>
    );
  }
  const finish = (r: [number, number]) => {
    update((s) => logActivity({ ...s, estudios: terminaCapitulo(s.estudios ?? {}, ficha, cap, r, now()), ultimoEstudio: dayOf(now()) }, 'estudio', ficha.id, now(), Math.min(20, 3 + r[1])));
    setResult(r);
    scrollTo({ top: 0 });
  };
  return <Capitulo key={cap} capitulo={study.capitulos[cap]!} avance={ficha.capitulos > 1 ? `${ficha.titulo}, ${cap + 1} de ${ficha.capitulos}` : ficha.titulo} partida={study.partida} onFin={finish} />;
}

/** Por dónde va la lectura: la línea principal o una variante dentro de otra. */
interface Hilo { fen: string; pasos: Paso[]; i: number }
const PASO_MS = 550;

function Capitulo({ capitulo: c, avance, partida, onFin }: { capitulo: CapituloListo; avance: string; partida: EstudioListo['partida']; onFin: (r: [number, number]) => void }) {
  const { notation } = useStore();
  /** El último es el que se está viendo. */
  const [stack, setStack] = useState<Hilo[]>([{ fen: c.fen, pasos: c.pasos, i: 0 }]);
  const [running, setRunning] = useState(false);
  const [opening, setOpening] = useState(true);
  const [solved, setSolved] = useState<Record<number, boolean>>({});
  const [missed, setMissed] = useState(false);
  const [verdict, setVerdict] = useState<{ uci: string; v: Veredicto }>();
  const [hint, setHint] = useState(false);
  const [closing, setClosing] = useState(false);
  const [trying, setTrying] = useState(false);
  const top = stack.at(-1)!;
  const inside = stack.length > 1;
  const positions = useMemo(() => { const list = [load(top.fen)]; for (const p of top.pasos) list.push(play(list.at(-1)!, p.u)); return list; }, [top.fen, top.pasos]);
  const pos = positions[top.i]!;
  const last = top.pasos[top.i - 1];
  const next = top.pasos[top.i];
  const text = (t: string) => conNotacion(t, notation);
  const asks = !inside && next?.b === 1 && solved[top.i] === undefined;
  const asked = c.pasos.filter((p) => p.b).length;

  const advance = (i: number) => setStack((s) => [...s.slice(0, -1), { ...s.at(-1)!, i }]);
  // Entre un comentario y otro las jugadas pasan solas.
  useEffect(() => {
    if (!running) return;
    const stop = top.i > 0 && (last?.t || last?.v || asks) || !next || asks;
    if (stop) return setRunning(false);
    const timer = setTimeout(() => advance(top.i + 1), PASO_MS);
    return () => clearTimeout(timer);
  }, [running, top.i, stack.length]);
  const forward = () => { setOpening(false); setVerdict(undefined); setHint(false); setMissed(false); if (asks) return; advance(top.i + 1); setRunning(true); };
  const back = () => {
    setRunning(false); setVerdict(undefined); setClosing(false);
    if (closing) return;
    if (top.i === 0) return inside ? setStack(stack.slice(0, -1)) : setOpening(true);
    let i = top.i - 1;
    while (i > 0 && !top.pasos[i - 1]!.t && !(top.pasos[i]!.b && !inside)) i--;
    advance(i);
  };
  const settle = (ok: boolean) => { if (solved[top.i] === undefined) setSolved({ ...solved, [top.i]: ok }); };
  const onMove = (uci: string) => {
    const v = juzga(next!, uci);
    setVerdict({ uci, v });
    if (!v.bien) return setMissed(true);
    settle(!missed && !hint);
    advance(top.i + 1);
  };
  const reveal = () => { settle(false); setVerdict(undefined); advance(top.i + 1); };

  const good = Object.values(solved).filter(Boolean).length;
  const wrong = verdict && !verdict.v.bien ? verdict.v : undefined;
  const shown = wrong ? play(pos, verdict!.uci) : pos;
  const refute = wrong && wrong.respuesta ? wrong.respuesta : undefined;
  const board = (
    <Board
      fen={fenOf(shown)}
      etiqueta={c.titulo}
      orientacion={c.bando}
      ultima={wrong ? verdict!.uci : last?.u}
      flechas={refute ? [{ desde: refute.slice(0, 2), hasta: refute.slice(2, 4), papel: 'ataca' }] : []}
      {...(asks && !wrong && !opening ? { onMove } : {})}
    />
  );
  const number = (i: number) => {
    const first = load(top.fen);
    const n = Math.floor((i + (first.turn === 'black' ? 1 : 0)) / 2) + first.fullmoves;
    return `${n}${positions[i]!.turn === 'white' ? '.' : '...'} ${san(positions[i]!, top.pasos[i]!.u, notation)}`;
  };
  const from = last && !running ? (() => { let i = top.i - 1; while (i > 0 && !top.pasos[i - 1]!.t && !top.pasos[i]!.b) i--; return top.pasos.slice(i, top.i).map((_, k) => number(i + k)).join(' '); })() : '';

  if (opening) {
    return (
      <Stage clave="inicio" avance={avance} titulo={c.titulo} tablero={board} principal={{ texto: asks ? 'Empezar' : 'Ver las jugadas', accion: () => { setOpening(false); if (!asks) { setRunning(true); } } }}>
        {partida && <p class="nota">{partida.blancas} con blancas, {partida.negras} con negras. {partida.lugar}.</p>}
        {c.texto.map((t, i) => <p key={i}>{text(t)}</p>)}
        {asked > 0 && <p class="nota">Juegas con las {c.bando === 'white' ? 'blancas' : 'negras'}. {asked === 1 ? 'Hay una jugada por encontrar.' : `Hay ${asked} jugadas por encontrar.`}</p>}
      </Stage>
    );
  }
  const finished = !next && !inside && !running;
  const cierre = finished && c.cierre !== undefined && !closing && last?.t !== undefined;
  const title = wrong ? 'Todavía no' : asks ? (next!.q ? text(next!.q) : '¿Qué juegas aquí?') : closing || (finished && !cierre) ? (c.cierre ? 'Lo que hay que llevarse' : partida ? 'Fin de la partida' : 'Fin del capítulo') : verdict?.v.bien ? (verdict.v.igual ? 'Bien' : 'También sirve') : inside ? 'Otra posibilidad' : c.titulo;
  const side = pos.turn === 'white' ? 'blancas' : 'negras';
  return (
    <>
      <Stage
        clave={`${stack.length}-${top.i}-${asks}-${verdict?.uci ?? ''}-${closing}`}
        avance={avance}
        titulo={title}
        tono={wrong ? 'mal' : verdict?.v.bien ? 'bien' : undefined}
        tablero={board}
        onBack={!running && !wrong ? back : undefined}
        principal={running ? undefined
          : wrong ? { texto: 'Intentar otra vez', accion: () => setVerdict(undefined) }
          : asks ? undefined
          : cierre ? { texto: 'Continuar', accion: () => setClosing(true) }
          : finished ? { texto: 'Terminar', accion: () => onFin([good, asked]) }
          : !next ? { texto: 'Volver a la línea principal', accion: () => { setVerdict(undefined); setStack(stack.slice(0, -1)); } }
          : { texto: 'Continuar', accion: forward }}
        acciones={running ? undefined : (
          <div class="auxiliares">
            {asks && !wrong && !hint && <Auxiliar icono="pista" onClick={() => setHint(true)}>Ver una pista (no contará como acierto propio)</Auxiliar>}
            {asks && (wrong || missed || hint) && <Auxiliar icono="ver" onClick={reveal}>Ver la jugada</Auxiliar>}
            {asks && !wrong && top.i > 0 && <Auxiliar icono="regresar" onClick={back}>Leer lo anterior</Auxiliar>}
            {!asks && !closing && last?.v?.map((v, i) => (
              <Auxiliar key={i} icono="duda" onClick={() => { setVerdict(undefined); setStack([...stack, { fen: fenOf(positions[top.i - 1]!), pasos: v, i: 0 }]); setRunning(true); }}>¿Y si {san(positions[top.i - 1]!, v[0]!.u, notation)}?</Auxiliar>
            ))}
            {!asks && !closing && inside && next && <Auxiliar icono="regresar" onClick={() => setStack(stack.slice(0, -1))}>Volver a la línea principal</Auxiliar>}
            {!shown.isEnd() && (!asks || missed) && <Auxiliar icono="explorar" onClick={() => setTrying(true)}>Probar contra la computadora</Auxiliar>}
          </div>
        )}
      >
        {wrong ? (
          <p>Con {san(pos, verdict!.uci, notation)} {conPalabras(wrong.valor)}, y aquí hay una jugada con la que {conPalabras(wrong.mejor)}.{refute ? ` La respuesta que duele es ${san(shown, refute, notation)}.` : ''}</p>
        ) : closing || (finished && !cierre) ? (
          <>{!closing && from && <p><strong>{from}</strong></p>}{(c.cierre ?? [partida ? `Así terminó. Ganaron las ${c.bando === 'black' ? 'negras' : 'blancas'}.` : 'Llegaste al final de este capítulo.']).map((t, i) => <p key={i}>{text(t)}</p>)}</>
        ) : (
          <>
            {from && !running && <p><strong>{from}</strong></p>}
            {verdict?.v.bien && !verdict.v.igual && <p>{san(positions[top.i - 1]!, verdict.uci, notation)} conserva lo mismo. Aquí seguimos con {san(positions[top.i - 1]!, last!.u, notation)}.</p>}
            {last?.t && !running && <p>{text(last.t)}</p>}
            {asks && <p>Juegan las {side}.{hint ? ` Se mueve ${UNA[pos.board.get(parseSquare(next!.u.slice(0, 2))!)!.role]}.` : ''}</p>}
          </>
        )}
      </Stage>
      {trying && <Explore fen={fenOf(shown)} onClose={() => setTrying(false)} />}
    </>
  );
}
