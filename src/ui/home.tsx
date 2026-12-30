import { useState } from 'preact/hooks';
import { currentId, hits, isReviewDue, REVIEW, EXAM, passes, PRACTICE, startLesson, stateOf, STEPS } from '../mastery/mastery.ts';
import type { Block, Progress } from '../mastery/types.ts';
import type { Diagnosis } from '../analysis/diagnosis.ts';
import { Refresher, Sheet, type Line } from './parts.tsx';
import { stepTitle } from './lesson.tsx';
import { habilidad } from './refresher-data.ts';
import { Message } from './block.tsx';
import { go, useStore } from './store.ts';

const longDate = (value: Date | string) => new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(value));
const dayDate = (day: string) => longDate(`${day}T12:00:00`);

/** Bloque que se abre al entrar a la lección, o `undefined` si toca un paso de la lección. */
export function pendingBlock(p: Progress, now: Date) {
  if (p.bloque) return p.bloque.tipo;
  if (p.aprobadaEl) return isReviewDue(p, now) ? 'repaso' as const : 'propia' as const;
  return p.paso === 'propia' || p.paso === 'examen' ? p.paso : undefined;
}

function summary(p: Progress, now: Date): { estado: string; detalle: string; accion: string } {
  const state = stateOf(p);
  const open = p.bloque && currentId(p.bloque) ? `posición ${p.bloque.intentos.length + 1} de ${p.bloque.ids.length}` : undefined;
  if (state === 'nueva') return { estado: 'Sin empezar', detalle: habilidad.objetivo, accion: 'Empezar la lección' };
  if (p.bloque?.tipo === 'repaso') return { estado: 'Repaso a medias', detalle: open ?? 'Falta ver el resultado', accion: 'Continuar el repaso' };
  if (state === 'en-progreso') {
    return { estado: 'En progreso', detalle: `${stepTitle(p.paso!)}${open ? `, ${open}` : ''}`, accion: 'Continuar la lección' };
  }
  const name = { 'aprobada': 'Aprobada', 'consolidada': 'Consolidada', 'necesita-repaso': 'Necesita repaso' }[state];
  if (p.bloque) return { estado: name, detalle: `Práctica${open ? `, ${open}` : ''}`, accion: 'Continuar la práctica' };
  if (isReviewDue(p, now)) return { estado: name, detalle: `Hoy toca repasarla con ${REVIEW.total} posiciones nuevas`, accion: 'Hacer el repaso de hoy' };
  return { estado: name, detalle: `Próximo repaso: ${longDate(p.tarjeta!.due)}`, accion: `Practicar con ${PRACTICE.total} posiciones` };
}

export function Home() {
  const { progress: p, updateProgress, now } = useStore();
  const [refresher, setRefresher] = useState(false);
  const { estado, detalle, accion } = summary(p, now());
  const at = p.aprobadaEl ? STEPS.length : p.paso ? STEPS.indexOf(p.paso) : 0;
  const start = () => {
    if (!p.paso) updateProgress(startLesson);
    go('leccion');
  };
  return (
    <main class="hoja">
      <p class="marca">Maestro</p>
      <h1>{habilidad.titulo}</h1>
      <Sheet titulo="Estado" renglones={[{ rotulo: estado, texto: detalle }]} />
      <button type="button" class="principal" onClick={start}>{accion}</button>

      <h2>La lección</h2>
      <ol class="pasos">
        {STEPS.map((step, i) => (
          <li key={step} {...(i === at && p.paso ? { 'aria-current': 'step' as const } : {})}>
            <span>{stepTitle(step)}</span>
            <span>{i < at ? 'Hecho' : i === at && p.paso ? 'Aquí vas' : ''}</span>
          </li>
        ))}
      </ol>
      <h2>Si nunca has jugado</h2>
      <p>Esta versión de prueba trae una sola habilidad, la 22 del curso. Las 21 anteriores todavía no están en la app. Aquí tienes un resumen de lo que esta lección usa de ellas.</p>
      <a class="secundario boton" href="#/bases">Ver cómo se mueven y cuánto valen las piezas</a>
      <button type="button" class="enlace" onClick={() => setRefresher(true)}>Repasar piezas atacadas y defendidas</button>
      <nav aria-label="Más opciones">
        <a href="#/ajustes">Ajustes y copia de tu progreso</a>
        <a href="#/acerca">Acerca de y licencias</a>
      </nav>
      {refresher && <Refresher onClose={() => setRefresher(false)} />}
    </main>
  );
}

const CLASS_NAME: Record<Diagnosis['clase'], string> = {
  'regla': 'regla del juego',
  'amenaza-no-vista': 'no viste una amenaza',
  'candidata-omitida': 'te faltó considerar una captura',
  'calculo-incompleto': 'te detuviste una jugada antes',
  'mala-evaluacion': 'la cuenta no salía',
  'concepto-faltante': 'contaste mal una defensa',
  'sin-clasificar': 'sin causa clara',
};

function attemptLine(block: Block, index: number): Line {
  const a = block.intentos[index]!;
  const result = a.correcta ? (a.ayuda ? 'Bien, con ayuda' : a.nueva ? 'Bien' : 'Bien, ya la conocías') : 'Fallada';
  return { rotulo: `Posición ${index + 1}`, texto: a.clase && !a.descartado ? `${result}: ${CLASS_NAME[a.clase]}` : result };
}

export function Result() {
  const { progress: p } = useStore();
  const [refresher, setRefresher] = useState(false);
  const block = p.ultimo;
  if (!block) {
    return <Message titulo="Todavía no hay resultados"><p>Aparecen al terminar una práctica, un examen o un repaso.</p><a class="principal" href="#/inicio">Volver al inicio</a></Message>;
  }
  const ok = passes(block);
  const count = `${hits(block)} de ${block.ids.length} en el primer intento`;
  const nextReview = p.tarjeta && `El siguiente repaso es el ${longDate(p.tarjeta.due)}.`;
  const lesson = !p.aprobadaEl;
  const view = {
    propia: lesson
      ? ok
        ? { titulo: 'Ya puedes hacer el examen', texto: `${count}. El examen mezcla piezas colgadas y defendidas, sin decirte cuál es cuál. Ahí es normal fallar más. Se aprueba con ${EXAM.aciertos} de ${EXAM.total}.`, accion: 'Hacer el examen' }
        : { titulo: 'Conviene otra ronda', texto: `${count}. Con ${PRACTICE.suficientes} se abre el examen.`, accion: 'Practicar con otras 6' }
      : { titulo: 'Práctica terminada', texto: `${count}. ${nextReview}`, accion: undefined },
    examen: ok
      ? { titulo: 'Habilidad aprobada', texto: `${count}. ${nextReview} Se consolida con dos repasos correctos en días distintos.`, accion: undefined }
      : { titulo: 'Todavía no', texto: `${count}. Se aprueba con ${EXAM.aciertos}, sin ayuda y con posiciones nuevas. Practica otra ronda y haz un examen distinto.`, accion: 'Practicar con otras 6' },
    repaso: ok
      ? { titulo: stateOf(p) === 'consolidada' ? 'Habilidad consolidada' : 'Repaso correcto', texto: `${count}. ${nextReview}`, accion: undefined }
      : { titulo: 'Necesita repaso', texto: `${count}. Hacían falta ${REVIEW.aciertos}. ${nextReview}`, accion: 'Practicar con otras 6' },
  }[block.tipo];
  const missedDefense = block.intentos.some((a) => !a.descartado && ['concepto-faltante', 'calculo-incompleto', 'candidata-omitida'].includes(a.clase ?? ''));
  return (
    <main class="hoja">
      <header class="encabezado"><a href="#/inicio">Inicio</a></header>
      <h1>{view.titulo}</h1>
      <p>{view.texto}</p>
      {view.accion
        ? <a class="principal" href="#/leccion">{view.accion}</a>
        : <a class="principal" href="#/inicio">Volver al inicio</a>}
      <Sheet titulo="Resultado por posición" renglones={block.intentos.map((_, i) => attemptLine(block, i))} />
      {missedDefense && <button type="button" class="enlace" onClick={() => setRefresher(true)}>Repasar piezas atacadas y defendidas</button>}
      {p.repasos.length > 0 && <p>Repasos: {p.repasos.map((r) => `${dayDate(r.dia)}, ${r.bien ? 'bien' : 'fallado'}`).join('; ')}.</p>}
      {refresher && <Refresher onClose={() => setRefresher(false)} />}
    </main>
  );
}
