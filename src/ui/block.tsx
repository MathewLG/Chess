import { useEffect, useState } from 'preact/hooks';
import { loadPositions } from '../content/positions.ts';
import type { PositionSet, TrainingPosition } from '../content/types.ts';
import { closeBlock, currentId, dismissDiagnosis, isComplete, openBlock, record } from '../mastery/mastery.ts';
import { pick, POOL } from '../mastery/pick.ts';
import type { BlockKind } from '../mastery/types.ts';
import { progressOf } from '../storage/state.ts';
import { Exercise } from './exercise.tsx';
import { go, SKILL, useStore } from './store.ts';

const NAME: Record<BlockKind, string> = { propia: 'Práctica', examen: 'Examen', repaso: 'Repaso' };
/** Lugares del bloque que piden el porqué. Son fijos para no delatar qué posición es engañosa. */
const ASKS_WHY: Record<BlockKind, number[]> = { propia: [2, 5], examen: [1, 4, 6], repaso: [1] };

export function BlockScreen({ tipo }: { tipo: BlockKind }) {
  const { state, progress, update, updateProgress, now } = useStore();
  const [set, setSet] = useState<PositionSet>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [shown, setShown] = useState<string>();
  const [empty, setEmpty] = useState(false);
  const block = progress.bloque?.tipo === tipo ? progress.bloque : undefined;

  useEffect(() => {
    setFailed(false);
    loadPositions().then(setSet, () => setFailed(true));
  }, [attempt]);

  useEffect(() => {
    if (!set || block) return;
    const ids = pick(tipo, set[POOL[tipo]], new Set(state.vistas), Math.random);
    if (!ids) return setEmpty(true);
    update((s) => ({
      ...s,
      vistas: [...new Set([...s.vistas, ...ids])],
      habilidades: { ...s.habilidades, [SKILL]: openBlock(progressOf(s, SKILL), tipo, ids, new Set(s.vistas)) },
    }));
  }, [set, block === undefined, tipo]);

  const finish = () => {
    updateProgress((p) => closeBlock(p, now()));
    go('resultado');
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
  const position: TrainingPosition | undefined = set[POOL[tipo]].find((p) => p.id === id);
  if (!position) {
    return (
      <Message titulo="Este bloque ya no se puede continuar">
        <p>Una de sus posiciones no existe en esta versión. Tus lecciones y repasos siguen guardados.</p>
        <button type="button" class="principal" onClick={() => updateProgress(({ bloque: _lost, ...rest }) => rest)}>Empezar el bloque con otras posiciones</button>
      </Message>
    );
  }
  const last = index === block.ids.length - 1;
  return (
    <Exercise
      key={id}
      posicion={position}
      tipo={tipo}
      avance={`${NAME[tipo]}, ${index + 1} de ${block.ids.length}`}
      porque={ASKS_WHY[tipo].includes(index)}
      onAttempt={(a) => { setShown(id); updateProgress((p) => record(p, a)); }}
      onDismiss={() => updateProgress((p) => dismissDiagnosis(p, id))}
      onNext={() => (last ? finish() : setShown(undefined))}
      textoSiguiente={last ? 'Ver mi resultado' : 'Pasar a otra posición'}
    />
  );
}

export function Message({ titulo, children }: { titulo: string; children: preact.ComponentChildren }) {
  return (
    <main class="hoja">
      <header class="encabezado"><a href="#/inicio">Inicio</a></header>
      <h1>{titulo}</h1>
      {children}
    </main>
  );
}
