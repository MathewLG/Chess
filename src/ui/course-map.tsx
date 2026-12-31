import { useState } from 'preact/hooks';
import { curriculum, etapas } from '../curriculum/index.ts';
import type { Skill } from '../curriculum/types.ts';
import { isReviewDue, stateOf } from '../mastery/mastery.ts';
import { isOpen } from '../mastery/plan.ts';
import type { NombreIcono } from './iconos.ts';
import { Icono, Page } from './shell.tsx';
import { useStore } from './store.ts';

const NAME = { 'en-progreso': 'En progreso', 'aprobada': 'Aprobada', 'consolidada': 'Dominada', 'necesita-repaso': 'Necesita repaso' } as const;

const ICONO: Record<string, NombreIcono> = { 'En progreso': 'progreso', 'Aprobada': 'bien', 'Dominada': 'bien', 'Necesita repaso': 'repasar', 'Toca repasar': 'repasar', 'Disponible': 'disponible', 'Cerrada': 'cerrada' };

/** Todo el curso, con lo dominado, lo que está en progreso y lo que pide repaso. */
export function CourseMap() {
  const { state, now } = useStore();
  const label = (s: Skill): string => {
    const p = state.habilidades[s.id];
    const status = p ? stateOf(p) : 'nueva';
    if (status === 'nueva') return isOpen(state, s) ? 'Disponible' : 'Cerrada';
    if (status !== 'en-progreso' && p && isReviewDue(p, now())) return 'Toca repasar';
    return NAME[status];
  };
  const stages = Object.entries(etapas).map(([n, name]) => {
    const skills = curriculum.filter((s) => s.etapa === Number(n)).map((s) => ({ ...s, estado: label(s) }));
    return { n: Number(n), name, skills, hechas: skills.filter((s) => state.habilidades[s.id]?.aprobadaEl).length };
  });
  // Se abre la etapa en la que va; las demás quedan en un renglón.
  const [current] = useState(() => (stages.find((e) => e.skills.some((s) => ['En progreso', 'Disponible'].includes(s.estado))) ?? stages[0]!).n);
  return (
    <Page titulo="Mapa del curso" seccion="curso" ancha>
      <p class="entrada">Cada habilidad se abre al aprobar las que necesita. Dominada significa que también pasaste dos repasos en días distintos.</p>
      <a class="grupo renglon-lista" href="#/camino"><Icono nombre="ruta" /><span class="crece"><strong>El camino completo</strong><span class="dato">Qué hay después de las lecciones y cuánto trabajo pide</span></span><Icono nombre="adelante" /></a>
      <div class="etapas">
        {stages.map((e) => {
          const asks = e.skills.filter((s) => ['Toca repasar', 'Necesita repaso'].includes(s.estado)).length;
          return (
            <details key={e.n} class="grupo" open={e.n === current}>
              <summary>
                <span class="crece">
                  <h2 id={`etapa-${e.n}`}>Etapa {e.n}. {e.name}</h2>
                  <span class="dato">{e.hechas === e.skills.length ? 'Completa' : `${e.hechas} de ${e.skills.length}`}{asks > 0 ? `, ${asks} por repasar` : ''}</span>
                  <span class="tramos" aria-hidden="true">{e.skills.map((s) => <span key={s.id} data-hecho={state.habilidades[s.id]?.aprobadaEl !== undefined} />)}</span>
                </span>
                <Icono nombre="abajo" />
              </summary>
              <ul class="habilidades">
                {e.skills.map((s) => {
                  const inside = <><span class="estado" data-estado={s.estado}><Icono nombre={ICONO[s.estado]!} /></span><span class="crece">{s.titulo}</span><span class="dato">{s.estado}</span></>;
                  return <li key={s.id}>{s.estado === 'Cerrada' ? <span class="renglon-lista cerrada">{inside}</span> : <a class="renglon-lista" href={`#/habilidad/${s.id}`}>{inside}</a>}</li>;
                })}
              </ul>
            </details>
          );
        })}
      </div>
    </Page>
  );
}
