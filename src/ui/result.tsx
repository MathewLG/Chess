import { useState } from 'preact/hooks';
import type { Diagnosis } from '../analysis/diagnosis.ts';
import { hits, isReviewDue, passes, stateOf } from '../mastery/mastery.ts';
import { isSessionDone } from '../mastery/plan.ts';
import type { Block, Progress } from '../mastery/types.ts';
import { Auxiliar, Refresher, Sheet, type Line } from './parts.tsx';
import { Page } from './shell.tsx';
import { HANGING, rulesOf, skillOf } from './skills.ts';
import { useStore } from './store.ts';

export const longDate = (value: Date | string) => new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(value));
export const dayDate = (day: string) => longDate(`${day}T12:00:00`);

/** Bloque que se abre al entrar a la lección, o `undefined` si toca una pantalla de la lección. */
export function pendingBlock(p: Progress, now: Date) {
  if (p.bloque) return p.bloque.tipo;
  if (p.aprobadaEl) return isReviewDue(p, now) ? 'repaso' as const : 'propia' as const;
  return p.paso === 'propia' || p.paso === 'examen' ? p.paso : undefined;
}

const CLASS_NAME: Record<Diagnosis['clase'], string> = {
  'regla': 'regla del juego',
  'amenaza-no-vista': 'no viste una amenaza',
  'candidata-omitida': 'te faltó considerar una jugada',
  'calculo-incompleto': 'te detuviste una jugada antes',
  'mala-evaluacion': 'la cuenta no salía',
  'concepto-faltante': 'la razón no corresponde',
  'sin-clasificar': 'sin causa clara',
};

function attemptLine(block: Block, index: number): Line {
  const a = block.intentos[index]!;
  const result = a.correcta ? (a.ayuda ? 'Bien, con ayuda' : a.nueva ? 'Bien' : 'Bien, ya la conocías') : 'Fallada';
  return { rotulo: `Posición ${index + 1}`, texto: a.clase && !a.descartado ? `${result}: ${CLASS_NAME[a.clase]}` : result };
}

export function Result() {
  const { state, skill, progress: p, now } = useStore();
  const [refresher, setRefresher] = useState(false);
  const block = p.ultimo;
  if (!block) {
    return <Page titulo="Todavía no hay resultados" seccion="curso"><p>Aparecen al terminar una práctica, un examen o un repaso.</p><a class="principal" href="#/inicio">Volver al inicio</a></Page>;
  }
  const rules = rulesOf(skill);
  const ok = passes(block, rules);
  const count = `${hits(block)} de ${block.ids.length} en el primer intento`;
  const nextReview = p.tarjeta && `El siguiente repaso es el ${longDate(p.tarjeta.due)}.`;
  const more = `Practicar con otras ${rules.propia.total}`;
  const { examen, propia, repaso } = rules;
  const foresight = examen.previstas ? ` Además hay que anticipar la respuesta del rival en al menos ${examen.previstas}.` : '';
  const view = {
    propia: !p.aprobadaEl
      ? ok
        ? { titulo: 'Ya puedes hacer el examen', texto: `${count}. El examen trae posiciones nuevas, sin pistas y mezcladas. Ahí es normal fallar más. Se aprueba con ${examen.aciertos} de ${examen.total}.${foresight}`, accion: 'Hacer el examen' }
        : { titulo: 'Conviene otra ronda', texto: `${count}. Con ${propia.aciertos} se abre el examen.`, accion: more }
      : { titulo: 'Práctica terminada', texto: `${count}. ${nextReview}`, accion: undefined },
    examen: ok
      ? { titulo: 'Habilidad aprobada', texto: `${count}. ${nextReview} Se consolida con dos repasos correctos en días distintos.`, accion: undefined }
      : { titulo: 'Todavía no', texto: `${count}. Se aprueba con ${examen.aciertos}, sin ayuda y con posiciones nuevas.${foresight} Practica otra ronda y haz un examen distinto.`, accion: more },
    repaso: ok
      ? { titulo: stateOf(p) === 'consolidada' ? 'Habilidad consolidada' : 'Repaso correcto', texto: `${count}. ${nextReview}`, accion: undefined }
      : { titulo: 'Necesita repaso', texto: `${count}. Hacían falta ${repaso.aciertos}. ${nextReview}`, accion: more },
  }[block.tipo];
  const missedDefense = skill === HANGING && block.intentos.some((a) => !a.descartado && ['concepto-faltante', 'calculo-incompleto', 'candidata-omitida'].includes(a.clase ?? ''));
  return (
    <Page titulo={view.titulo} seccion="curso" volver={{ href: `#/habilidad/${skill}`, texto: skillOf(skill).titulo }}>
      <section class="veredicto" data-tono={ok ? 'bien' : 'mal'}>
        <p class="marcador"><strong>{hits(block)}</strong> de {block.ids.length}</p>
        <div class="tramos" aria-hidden="true">{block.intentos.map((a, i) => <span key={i} data-hecho={a.correcta} />)}</div>
        <p>{view.texto}</p>
      </section>
      {view.accion
        ? <a class="principal" href={`#/leccion/${skill}`}>{view.accion}</a>
        : <a class="principal" href="#/inicio">{isSessionDone(state, now()) ? 'Cerrar la sesión de hoy' : 'Seguir con la sesión'}</a>}
      <h2>Posición por posición</h2>
      <Sheet titulo="Resultado por posición" renglones={block.intentos.map((_, i) => attemptLine(block, i))} />
      {missedDefense && <div class="auxiliares"><Auxiliar icono="leer" onClick={() => setRefresher(true)}>Repasar piezas atacadas y defendidas</Auxiliar></div>}
      {p.repasos.length > 0 && <p>Repasos: {p.repasos.map((r) => `${dayDate(r.dia)}, ${r.bien ? 'bien' : 'fallado'}`).join('; ')}.</p>}
      {refresher && <Refresher onClose={() => setRefresher(false)} />}
    </Page>
  );
}
