import { useEffect, useState } from 'preact/hooks';
import { curriculum } from '../curriculum/index.ts';
import { construye, lecciones } from '../lecciones/index.ts';
import { acreditadas, aplica, siguienteTramo, TRAMOS, type Resultados } from '../mastery/diagnostico.ts';
import type { Tarea } from '../tareas/types.ts';
import type { Notation } from '../rules/names.ts';
import { Message } from './block.tsx';
import { Sheet } from './parts.tsx';
import { Page } from './shell.tsx';
import { go, useStore } from './store.ts';
import { TaskScreen } from './task.tsx';

const skills = new Map(curriculum.map((s) => [s.id, s]));

/** Diagnóstico corto. Se detiene en cuanto aparece algo que hay que aprender. */
export function Placement() {
  const { state, update, now } = useStore();
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState<Resultados>({});
  const [index, setIndex] = useState(0);
  const [asked, setAsked] = useState(0);
  const [task, setTask] = useState<Tarea>();
  const [good, setGood] = useState<boolean>();
  const [failure, setFailure] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const stage = siguienteTramo(done);
  const used = Object.keys(state.habilidades).length > 0;

  useEffect(() => {
    setTask(undefined);
    setGood(undefined);
    if (!started || !stage) return;
    let alive = true;
    const [skill, place] = stage.pregunta[index]!;
    const leccion = lecciones.get(skill)!;
    setFailure(false);
    Promise.resolve(leccion.datos?.()).then(() => {
      if (!alive) return;
      let id: string | undefined;
      for (let i = 0; i < 100 && !id; i++) id = leccion.bloques.examen[place]!(Math.random);
      const level: Notation = done.notacion ? 'es' : done.casillas || skill === 'tablero' ? 'casillas' : 'palabras';
      setTask(construye(leccion, id!, level));
      update((s) => ({ ...s, vistas: s.vistas.includes(id!) ? s.vistas : [...s.vistas, id!] }));
    }).catch(() => alive && setFailure(true));
    return () => { alive = false; };
  }, [started, stage?.id, index, attempt]);

  if (!started) {
    return (
      <Page titulo="¿Dónde empiezas?" volver={{ href: '#/inicio', texto: 'Inicio' }}>
        <p>Si nunca has jugado, empieza desde cero: cada palabra se explica la primera vez que aparece.</p>
        <button type="button" class="principal" onClick={() => go('leccion/tablero')}>Empezar desde cero</button>
        <h2>Ya sé algo</h2>
        <p>Resuelve unas posiciones. Son de 1 a {TRAMOS.reduce((n, t) => n + t.pregunta.length, 0)} y se detiene pronto si algo te falta. Las últimas piden calcular; tómate tu tiempo.</p>
        {used && <p>Lo que ya aprobaste no cambia: el diagnóstico solo puede agregar.</p>}
        <button type="button" class="secundario" onClick={() => setStarted(true)}>Hacer el diagnóstico</button>
      </Page>
    );
  }
  if (!stage) {
    const ids = acreditadas(done, skills);
    const next = curriculum.find((s) => s.nivel === 'detalle' && !ids.includes(s.id) && !state.habilidades[s.id]?.aprobadaEl && s.prerequisitos.every((p) => ids.includes(p) || state.habilidades[p]?.aprobadaEl));
    return (
      <Page titulo={ids.length > 0 ? 'Ya sé dónde empiezas' : 'Empiezas desde el principio'}>
        {ids.length > 0
          ? <p>Doy por sabidas {ids.length} habilidades. No me quedo solo con esto: aparecerán en tus repasos y, si alguna falla, volverá a practicarse.</p>
          : <p>Es lo mejor para no dejar huecos. La primera lección dura unos cinco minutos.</p>}
        <Sheet titulo="Resultado" renglones={TRAMOS.filter((t) => done[t.id] !== undefined).map((t) => ({ rotulo: t.nombre, texto: done[t.id] ? 'Lo sabes' : 'Por aprender' }))} />
        {next && <p>Tu primera lección: «{next.titulo}».</p>}
        <button type="button" class="principal" onClick={() => { update((s) => aplica(s, ids, now())); go(next ? `leccion/${next.id}` : 'inicio'); }}>{next ? 'Empezar ahí' : 'Ir al inicio'}</button>
        {ids.length > 0 && <button type="button" class="secundario" onClick={() => go('leccion/tablero')}>Prefiero empezar desde cero</button>}
      </Page>
    );
  }
  if (failure) return <Message titulo="No se cargó la pregunta"><p>Revisa tu conexión. Tus respuestas siguen aquí.</p><button type="button" class="principal" onClick={() => setAttempt(attempt + 1)}>Cargar otra vez</button></Message>;
  if (!task) return <Message titulo={stage.nombre}><p role="status">Preparando la posición.</p></Message>;

  const advance = (ok: boolean) => {
    setAsked(asked + 1);
    if (ok && index + 1 < stage.pregunta.length) return setIndex(index + 1);
    setIndex(0);
    setDone({ ...done, [stage.id]: ok });
  };
  return (
    <TaskScreen
      key={task.id}
      tarea={task}
      tipo="examen"
      avance={`Diagnóstico, ${asked + 1}`}
      onAttempt={(a) => setGood(a.correcta)}
      onNext={() => advance(good === true)}
      onSkip={() => advance(false)}
      textoSiguiente="Seguir"
    />
  );
}
