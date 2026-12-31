import { useMemo } from 'preact/hooks';
import { curriculum } from '../curriculum/index.ts';
import { dayOf, stateOf } from '../mastery/mastery.ts';
import { isSessionDone, MEZCLA, nextActivity, sessionOf, type Activity } from '../mastery/plan.ts';
import { leccion } from '../content/leccion.ts';
import { etapas } from '../curriculum/index.ts';
import { lecciones } from '../lecciones/index.ts';
import { fenOf, loadLoose, play } from '../rules/position.ts';
import type { Vista } from '../tareas/types.ts';
import { Board } from './board.tsx';
import { INICIO } from './game.tsx';
import type { Line } from './parts.tsx';
import { Icono, Page } from './shell.tsx';
import { course, HANGING, screensOf, skillOf } from './skills.ts';
import { pendingBlock } from './result.tsx';
import { go, useStore } from './store.ts';
import { faltaCopia, type AppState } from '../storage/state.ts';

/** Tablero que representa lo que sigue: el de la explicación de esa habilidad. */
function boardOf(activity: Activity, fresh: boolean): Vista {
  const start = { fen: INICIO };
  if (fresh || !('skill' in activity) || activity.skill === MEZCLA) return start;
  const board = lecciones.get(activity.skill)?.pasos.find((p) => p.tipo === 'idea')?.tablero;
  if (!board) return activity.skill === HANGING ? { fen: leccion.intento.fen } : start;
  const { previa = [], ...rest } = board;
  return previa.length > 0 ? { ...rest, fen: fenOf(previa.reduce(play, loadLoose(board.fen))), ultima: previa.at(-1) } : rest;
}

const DONE: Record<string, string> = { leccion: 'Lección', propia: 'Práctica', examen: 'Examen', repaso: 'Repaso', partida: 'Partida' };

/** Lo que sigue, en un renglón. */
function describe(activity: Activity, state: AppState, now: Date): Line & { detalle?: string } {
  if (activity.tipo === 'nada') return { rotulo: 'Al día', texto: 'No queda ninguna lección pendiente' };
  if (activity.tipo === 'partida') return { rotulo: 'Partida', texto: 'Una partida completa con revisión' };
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
      {session.hechas.length > 0 && (
        <section>
          <h2>Hecho hoy</h2>
          <ul class="grupo">
            {session.hechas.map((entry, i) => {
              const [kind, skill] = entry.split(':') as [string, string];
              return <li class="renglon-lista" key={i}><span class="estado" data-estado="Aprobada"><Icono nombre="bien" /></span><span class="crece">{kind === 'partida' ? 'Partida completa con revisión' : skillOf(skill).titulo}</span><span class="dato">{DONE[kind]}</span></li>;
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
        </section>
      )}
      {finished && <p>Terminaste las lecciones. Desde aquí cada sesión mezcla todo el curso, refuerza lo que peor recuerdas y te pide partidas.</p>}
      {faltaCopia(state, dayOf(today)) && <p class="recordatorio"><Icono nombre="info" /><span>Tu avance solo vive en este dispositivo{state.ultimaCopia ? ' y la última copia ya tiene dos semanas' : ''}. <a href="#/ajustes">Guardar una copia</a></span></p>}
    </Page>
  );
}
