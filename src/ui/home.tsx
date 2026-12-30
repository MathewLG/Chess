import { curriculum } from '../curriculum/index.ts';
import { dayOf, stateOf } from '../mastery/mastery.ts';
import { isApproved, isSessionDone, MEZCLA, nextActivity, sessionOf, type Activity } from '../mastery/plan.ts';
import { Sheet, type Line } from './parts.tsx';
import { course, screensOf, skillOf } from './skills.ts';
import { pendingBlock } from './result.tsx';
import { go, useStore } from './store.ts';
import { faltaCopia, type AppState } from '../storage/state.ts';

const DONE: Record<string, string> = { leccion: 'Lección', propia: 'Práctica', examen: 'Examen', repaso: 'Repaso', partida: 'Partida' };

/** Lo que sigue, en un renglón. */
function describe(activity: Activity, state: AppState, now: Date): Line {
  if (activity.tipo === 'nada') return { rotulo: 'Al día', texto: 'No queda ninguna lección pendiente' };
  if (activity.tipo === 'partida') return { rotulo: 'Partida', texto: 'Una partida completa con revisión' };
  const { titulo } = skillOf(activity.skill);
  if (activity.tipo === 'practica') return { rotulo: 'Práctica', texto: activity.skill === MEZCLA ? 'Posiciones mezcladas de todo el curso' : titulo };
  if (activity.tipo === 'repaso') return { rotulo: 'Repaso', texto: titulo };
  const p = state.habilidades[activity.skill];
  if (p?.paso === undefined) return { rotulo: 'Lección nueva', texto: titulo };
  const block = pendingBlock(p, now);
  if (block) return { rotulo: DONE[block]!, texto: titulo };
  return { rotulo: 'Lección', texto: `${titulo}, pantalla ${(p.paso as number) + 1} de ${screensOf(activity.skill)}` };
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
  const lines: Line[] = [
    ...session.hechas.map((entry) => {
      const [kind, skill] = entry.split(':') as [string, string];
      return { rotulo: `${DONE[kind]}, hecho`, texto: kind === 'partida' ? 'Partida completa con revisión' : skillOf(skill).titulo };
    }),
    { ...next, rotulo: session.hechas.length > 0 ? `Sigue: ${next.rotulo.toLowerCase()}` : next.rotulo },
  ];
  return (
    <main class="hoja">
      <p class="marca">Maestro</p>
      <h1>{fresh ? 'Ajedrez desde cero' : done ? 'La sesión de hoy está completa' : 'Tu sesión de hoy'}</h1>
      {fresh
        ? <p>No necesitas saber nada. Empiezas por el tablero vacío y cada palabra se explica la primera vez que aparece. Una sesión dura de 15 a 20 minutos.</p>
        : done && <p>Descansar también ayuda a recordar. Si tienes ganas, puedes seguir.</p>}
      <Sheet titulo="Sesión de hoy" renglones={lines} />
      <button type="button" class="principal" onClick={start}>
        {fresh ? 'Empezar la primera lección' : done ? 'Seguir un poco más' : 'Continuar la sesión de hoy'}
      </button>
      {fresh && <a class="secundario" href="#/diagnostico">Ya sé algo de ajedrez</a>}
      {finished && <p>Terminaste las lecciones. Desde aquí cada sesión mezcla todo el curso, refuerza lo que peor recuerdas y te pide partidas.</p>}
      {!fresh && <p>{approved} de {course.length} habilidades aprobadas{weak > 0 ? `. ${weak} ${weak === 1 ? 'necesita' : 'necesitan'} repaso` : ''}.</p>}
      {faltaCopia(state, dayOf(today)) && <p>Tu avance solo vive en este dispositivo{state.ultimaCopia ? ' y la última copia ya tiene dos semanas' : ''}. <a href="#/ajustes">Guardar una copia</a></p>}
      <nav aria-label="Más opciones">
        <a href="#/mapa">Mapa del curso</a>
        {isApproved(state, 'primera-partida') && <a href="#/partida">Jugar una partida</a>}
        <a href="#/ajustes">Ajustes</a>
        <a href="#/acerca">Acerca de</a>
      </nav>
    </main>
  );
}
