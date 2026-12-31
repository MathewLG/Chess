import { useMemo } from 'preact/hooks';
import { curriculum } from '../curriculum/index.ts';
import { dayOf, stateOf } from '../mastery/mastery.ts';
import { fichaDe } from '../estudios/carga.ts';
import { temaDe } from '../problemas/temas.ts';
import { ANTES_DE_PROBLEMAS, isSessionDone, metaDe, MEZCLA, nextActivity, sessionOf, type Activity } from '../mastery/plan.ts';
import { leccion } from '../content/leccion.ts';
import { etapas } from '../curriculum/index.ts';
import { capituloPendiente } from '../estudios/motor.ts';
import { lecciones } from '../lecciones/index.ts';
import { fenOf, INICIO, loadLoose, play } from '../rules/position.ts';
import type { Vista } from '../tareas/types.ts';
import { Board } from './board.tsx';
import type { Line } from './parts.tsx';
import { Icono, Page } from './shell.tsx';
import { course, HANGING, screensOf, skillOf } from './skills.ts';
import { pendingBlock } from './result.tsx';
import { go, useStore } from './store.ts';
import { faltaCopia, type AppState } from '../storage/state.ts';

/** Tablero que representa lo que sigue: el de la explicación de esa habilidad. */
function boardOf(activity: Activity, fresh: boolean): Vista {
  const start = { fen: INICIO };
  const skill = activity.tipo === 'problemas' ? ANTES_DE_PROBLEMAS : activity.tipo === 'estudio' ? fichaDe(activity.id)!.antes : 'skill' in activity ? activity.skill : MEZCLA;
  if (fresh || skill === MEZCLA) return start;
  const board = lecciones.get(skill)?.pasos.find((p) => p.tipo === 'idea')?.tablero;
  if (!board) return skill === HANGING ? { fen: leccion.intento.fen } : start;
  const { previa = [], ...rest } = board;
  return previa.length > 0 ? { ...rest, fen: fenOf(previa.reduce(play, loadLoose(board.fen))), ultima: previa.at(-1) } : rest;
}

const DONE: Record<string, string> = { leccion: 'Lección', propia: 'Práctica', examen: 'Examen', repaso: 'Repaso', partida: 'Partida', problemas: 'Problemas', estudio: 'Estudio' };
const SERIES: Record<string, string> = { hoy: 'Problemas mezclados', repetir: 'Los que fallaste', largo: 'Cálculo largo', ciegas: 'Sin mover las piezas', reloj: 'Contra reloj' };

/** Nombre de algo ya hecho: `tipo:qué`. */
function nombreDe(kind: string, what: string): string {
  if (kind === 'partida') return 'Partida completa con revisión';
  if (kind === 'problemas') return SERIES[what] ?? temaDe(what)?.nombre ?? 'Problemas';
  if (kind === 'estudio') return fichaDe(what)?.titulo ?? 'Estudio';
  return skillOf(what).titulo;
}

/** Lo que sigue, en un renglón. */
function describe(activity: Activity, state: AppState, now: Date): Line & { detalle?: string } {
  if (activity.tipo === 'nada') return { rotulo: 'Al día', texto: 'No queda ninguna lección pendiente' };
  if (activity.tipo === 'partida') return { rotulo: 'Partida', texto: 'Una partida completa con revisión' };
  if (activity.tipo === 'problemas') return { rotulo: 'Problemas', texto: SERIES[activity.que]!, detalle: activity.que === 'repetir' ? 'Para comprobar que ya los ves' : 'Diez posiciones de partidas reales' };
  if (activity.tipo === 'estudio') { const f = fichaDe(activity.id)!; return { rotulo: f.area === 'Adivina la jugada' ? 'Adivina la jugada' : 'Estudio', texto: f.titulo, detalle: f.area === 'Adivina la jugada' ? f.resumen : `Capítulo ${capituloPendiente(state.estudios?.[f.id], f.capitulos) + 1} de ${f.capitulos}` }; }
  const { titulo } = skillOf(activity.skill);
  if (activity.tipo === 'practica') return { rotulo: 'Práctica', texto: activity.skill === MEZCLA ? 'Posiciones mezcladas de todo el curso' : titulo };
  if (activity.tipo === 'repaso') return { rotulo: 'Repaso', texto: titulo };
  const p = state.habilidades[activity.skill];
  if (p?.paso === undefined) return { rotulo: 'Lección nueva', texto: titulo };
  const block = pendingBlock(p, now);
  if (block) return { rotulo: DONE[block]!, texto: titulo };
  return { rotulo: 'Lección', texto: titulo, detalle: `Pantalla ${(p.paso as number) + 1} de ${screensOf(activity.skill)}` };
}

export function Home() {
  const { state, now } = useStore();
  const today = now();
  const activity = nextActivity(state, course, today);
  const session = sessionOf(state, today);
  const next = describe(activity, state, today);
  const done = isSessionDone(state, today);
  const fresh = Object.keys(state.habilidades).length === 0;
  const approved = curriculum.filter((s) => state.habilidades[s.id]?.aprobadaEl).length;
  const finished = approved === course.length;
  const weak = curriculum.filter((s) => { const p = state.habilidades[s.id]; return p && stateOf(p) === 'necesita-repaso'; }).length;

  const start = () => {
    if (activity.tipo === 'partida' || activity.tipo === 'nada') return go('partida');
    if (activity.tipo === 'problemas') return go(`problemas/${activity.que}`);
    if (activity.tipo === 'estudio') return go(`estudios/${activity.id}`);
    go(`leccion/${activity.skill}`);
  };
  const board = useMemo(() => boardOf(activity, fresh), [JSON.stringify(activity), fresh]);
  const stage = 'skill' in activity && activity.skill !== MEZCLA ? skillOf(activity.skill).etapa : undefined;
  const ofStage = curriculum.filter((s) => s.etapa === stage);
  const doneInStage = ofStage.filter((s) => state.habilidades[s.id]?.aprobadaEl).length;
  return (
    <Page titulo={fresh ? 'Ajedrez desde cero' : done ? 'La sesión de hoy está completa' : 'Tu sesión de hoy'} seccion="inicio" ancha>
      {fresh
        ? <p class="entrada">No necesitas saber nada. Empiezas por el tablero vacío y cada palabra se explica la primera vez que aparece. Una sesión dura de 15 a 20 minutos.</p>
        : done && <p class="entrada">Descansar también ayuda a recordar. Si tienes ganas, puedes seguir.</p>}
      <section class="fieltro" aria-label="Lo que sigue">
        <div class="fieltro-tablero" inert><Board fen={board.fen} etiqueta="Vista previa" orientacion={board.orientacion ?? 'white'} coordenadas={false} destinos={board.destinos} foco={board.foco} flechas={board.flechas ?? []} ultima={board.ultima} /></div>
        <div class="fieltro-texto">
          <p>{next.rotulo}</p>
          <h2>{next.texto}</h2>
          {next.detalle && <p>{next.detalle}</p>}
          <button type="button" class="principal" onClick={start}>
            {fresh ? 'Empezar la primera lección' : done ? 'Seguir un poco más' : 'Continuar la sesión de hoy'}
          </button>
          {fresh && <a class="secundario" href="#/diagnostico">Ya sé algo de ajedrez</a>}
        </div>
      </section>
      <section>
        <h2>Jugar</h2>
        {state.libre || state.partidaAbierta
          ? <a class="grupo renglon-lista" href="#/partida"><Icono nombre="partidas" /><span class="crece"><strong>Volver a tu partida</strong><span class="dato">Se quedó donde la dejaste</span></span><Icono nombre="adelante" /></a>
          : (
            <ul class="grupo">
              <li><a class="renglon-lista" href="#/partida/pc"><Icono nombre="partidas" /><span class="crece"><strong>Contra la computadora</strong><span class="dato">Tú eliges el nivel y el tiempo</span></span><Icono nombre="adelante" /></a></li>
              <li><a class="renglon-lista" href="#/partida/dos"><Icono nombre="partidas" /><span class="crece"><strong>Dos personas</strong><span class="dato">Por turnos en este dispositivo</span></span><Icono nombre="adelante" /></a></li>
            </ul>
          )}
      </section>
      {session.hechas.length > 0 && (
        <section>
          <h2>Hecho hoy</h2>
          <ul class="grupo">
            {session.hechas.map((entry, i) => {
              const [kind, skill] = entry.split(':') as [string, string];
              return <li class="renglon-lista" key={i}><span class="estado" data-estado="Aprobada"><Icono nombre="bien" /></span><span class="crece">{nombreDe(kind, skill)}</span><span class="dato">{DONE[kind]}</span></li>;
            })}
          </ul>
        </section>
      )}
      {!fresh && (
        <section>
          <h2>Tu avance</h2>
          <a class="grupo resumen" href="#/mapa">
            <span class="crece">
              {stage !== undefined && <strong>Etapa {stage}. {etapas[stage]}</strong>}
              {stage !== undefined && <span class="tramos" aria-hidden="true">{ofStage.map((s) => <span key={s.id} data-hecho={state.habilidades[s.id]?.aprobadaEl !== undefined} />)}</span>}
              {stage !== undefined && <span class="dato">{doneInStage} de {ofStage.length} en esta etapa</span>}
              <span class="dato">{approved} de {course.length} habilidades aprobadas{weak > 0 ? `. ${weak} ${weak === 1 ? 'necesita' : 'necesitan'} repaso` : ''}</span>
            </span>
            <Icono nombre="adelante" />
          </a>
          <a class="grupo renglon-lista" href="#/camino"><Icono nombre="ruta" /><span class="crece"><strong>El camino completo</strong><span class="dato">Sesión de {metaDe(state)} minutos al día</span></span><Icono nombre="adelante" /></a>
        </section>
      )}
      {finished && <p>Terminaste las lecciones. Desde aquí cada sesión mezcla todo el curso, refuerza lo que peor recuerdas y te pide partidas.</p>}
      {faltaCopia(state, dayOf(today)) && <p class="recordatorio"><Icono nombre="info" /><span>Tu avance solo vive en este dispositivo{state.ultimaCopia ? ' y la última copia ya tiene dos semanas' : ''}. <a href="#/ajustes">Guardar una copia</a></span></p>}
    </Page>
  );
}
