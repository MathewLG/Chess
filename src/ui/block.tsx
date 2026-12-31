import { useEffect, useLayoutEffect, useMemo, useState } from 'preact/hooks';
import { loadPositions } from '../content/positions.ts';
import type { PositionSet, TrainingPosition } from '../content/types.ts';
import { eligeTareas, sinInjustas } from '../lecciones/bloque.ts';
import { construye, lecciones } from '../lecciones/index.ts';
import type { Leccion } from '../lecciones/types.ts';
import { closeBlock, currentId, dismissDiagnosis, isComplete, openBlock, record } from '../mastery/mastery.ts';
import { pick, POOL } from '../mastery/pick.ts';
import { logActivity } from '../mastery/plan.ts';
import type { Attempt, BlockKind } from '../mastery/types.ts';
import { Exercise } from './exercise.tsx';
import { BarraDeTrabajo } from './parts.tsx';
import { rulesOf } from './skills.ts';
import { go, useStore, withProgress } from './store.ts';
import { TaskScreen } from './task.tsx';

const NAME: Record<BlockKind, string> = { propia: 'Práctica', examen: 'Examen', repaso: 'Repaso' };
/** Lugares del bloque que piden el porqué. Son fijos para no delatar qué posición es engañosa. */
const ASKS_WHY: Record<BlockKind, number[]> = { propia: [2, 5], examen: [1, 4, 6], repaso: [1] };

export function BlockScreen({ tipo }: { tipo: BlockKind }) {
  const { state, skill, progress, update, updateProgress, now } = useStore();
  const leccion = lecciones.get(skill);
  /** Posiciones de «Capturar lo que está colgado», o `listo` si la lección no carga nada aparte. */
  const [set, setSet] = useState<PositionSet | 'listo'>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [shown, setShown] = useState<string>();
  const [empty, setEmpty] = useState(false);
  const block = progress.bloque?.tipo === tipo ? progress.bloque : undefined;

  useEffect(() => {
    setFailed(false);
    const ready: Promise<PositionSet | 'listo'> = leccion ? Promise.resolve(leccion.datos?.()).then(() => 'listo') : loadPositions();
    ready.then(setSet, () => setFailed(true));
  }, [attempt, leccion]);

  useEffect(() => {
    if (!set || block) return;
    const ids = leccion ? eligeTareas(leccion, tipo, state.vistas, Math.random)
      : pick(tipo, (set as PositionSet)[POOL[tipo]], new Set(state.vistas), Math.random);
    if (!ids) return setEmpty(true);
    const known = new Set(leccion?.finito ? [] : state.vistas);
    update((s) => ({
      ...withProgress(s, skill, (p) => openBlock(p, tipo, ids, known)),
      // Las más recientes quedan al final: así se sabe cuáles se vieron hace más tiempo.
      vistas: [...s.vistas.filter((id) => !ids.includes(id)), ...ids],
    }));
  }, [set, block === undefined, tipo]);

  useLayoutEffect(() => {
    const ids = leccion && block && sinInjustas(leccion, block, Math.random);
    if (ids) update((s) => ({ ...withProgress(s, skill, (p) => ({ ...p, bloque: { ...block, ids } })), vistas: [...s.vistas, ...ids.filter((id) => !block.ids.includes(id))] }));
  }, [skill, tipo]);

  const finish = () => {
    update((s) => logActivity(withProgress(s, skill, (p) => closeBlock(p, now(), rulesOf(skill))), tipo, skill, now()));
    go(`resultado/${skill}`);
  };

  // Si la app se cerró después de la última respuesta, el bloque se cierra al volver.
  const pending = block && isComplete(block) && !shown;
  useEffect(() => {
    if (pending) finish();
  }, [pending]);

  if (failed) {
    return (
      <Message titulo="No se cargaron las posiciones">
        <p>Tu progreso está guardado. Revisa la conexión y vuelve a cargarlas.</p>
        <button type="button" class="principal" onClick={() => setAttempt(attempt + 1)}>Cargar las posiciones otra vez</button>
      </Message>
    );
  }
  if (empty) {
    return (
      <Message titulo="Ya no quedan posiciones nuevas">
        <p>Viste todas las posiciones de este bloque y las repetidas no cuentan para aprobar. Puedes seguir practicando con las conocidas.</p>
        <a class="principal" href="#/inicio">Volver al inicio</a>
      </Message>
    );
  }
  if (!set || !block || pending) return <Message titulo={NAME[tipo]}><p role="status">Cargando posiciones.</p></Message>;

  const id = shown ?? currentId(block)!;
  const index = block.ids.indexOf(id);
  const last = index === block.ids.length - 1;
  const common = {
    tipo,
    avance: `${NAME[tipo]}, ${index + 1} de ${block.ids.length}`,
    onAttempt: (a: Omit<Attempt, 'nueva'>) => { setShown(id); updateProgress((p) => record(p, a)); },
    onNext: () => (last ? finish() : setShown(undefined)),
    onDismiss: () => updateProgress((p) => dismissDiagnosis(p, id)),
    textoSiguiente: last ? 'Ver mi resultado' : 'Pasar a otra posición',
  };
  if (leccion) return <GeneratedTask key={id} leccion={leccion} id={id} {...common} onLost={() => updateProgress(({ bloque: _lost, ...rest }) => rest)} />;
  const position: TrainingPosition | undefined = (set as PositionSet)[POOL[tipo]].find((p) => p.id === id);
  if (!position) return <LostBlock onLost={() => updateProgress(({ bloque: _lost, ...rest }) => rest)} />;
  return <Exercise key={id} posicion={position} {...common} porque={ASKS_WHY[tipo].includes(index)} />;
}

type TaskProps = Omit<Parameters<typeof TaskScreen>[0], 'tarea'> & { leccion: Leccion; id: string; onLost: () => void };

function GeneratedTask({ leccion, id, onLost, ...props }: TaskProps) {
  const { notation } = useStore();
  const task = useMemo(() => {
    try {
      return construye(leccion, id, notation);
    } catch {
      return undefined;
    }
  }, [leccion, id, notation]);
  if (!task) return <LostBlock onLost={onLost} />;
  return <TaskScreen {...props} tarea={task} onReview={(skill) => go(`habilidad/${skill}`)} />;
}

function LostBlock({ onLost }: { onLost: () => void }) {
  return (
    <Message titulo="Este bloque ya no se puede continuar">
      <p>Una de sus posiciones no existe en esta versión. Tus lecciones y repasos siguen guardados.</p>
      <button type="button" class="principal" onClick={onLost}>Empezar el bloque con otras posiciones</button>
    </Message>
  );
}

/** Aviso a mitad de una actividad: sin navegación, con la salida a la vista. */
export function Message({ titulo, children }: { titulo: string; children: preact.ComponentChildren }) {
  return (
    <main class="aviso-pagina">
      <BarraDeTrabajo avance="" />
      <div>
        <h1>{titulo}</h1>
        {children}
      </div>
    </main>
  );
}
