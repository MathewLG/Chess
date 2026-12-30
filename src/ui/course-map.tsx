import { curriculum, etapas } from '../curriculum/index.ts';
import type { Skill } from '../curriculum/types.ts';
import { isReviewDue, stateOf } from '../mastery/mastery.ts';
import { isOpen } from '../mastery/plan.ts';
import { Message } from './block.tsx';
import { isInCourse } from './skills.ts';
import { useStore } from './store.ts';

const NAME = { 'en-progreso': 'En progreso', 'aprobada': 'Aprobada', 'consolidada': 'Dominada', 'necesita-repaso': 'Necesita repaso' } as const;

/** Todo el curso, con lo dominado, lo que está en progreso y lo que pide repaso. */
export function CourseMap() {
  const { state, now } = useStore();
  const label = (s: Skill): string => {
    const p = state.habilidades[s.id];
    const status = p ? stateOf(p) : 'nueva';
    if (status === 'nueva') return !isInCourse(s.id) ? '' : isOpen(state, s) ? 'Disponible' : 'Cerrada';
    if (status !== 'en-progreso' && p && isReviewDue(p, now())) return 'Toca repasar';
    return NAME[status];
  };
  const stages = Object.entries(etapas).map(([n, name]) => ({ n: Number(n), name, skills: curriculum.filter((s) => s.etapa === Number(n)) }));
  return (
    <Message titulo="Mapa del curso">
      <p>Cada habilidad se abre al aprobar las que necesita. Dominada significa que también pasaste dos repasos en días distintos.</p>
      {stages.filter((e) => e.skills.some((s) => isInCourse(s.id))).map((e) => (
        <section key={e.n} aria-labelledby={`etapa-${e.n}`}>
          <h2 id={`etapa-${e.n}`}>Etapa {e.n}. {e.name}</h2>
          <ul class="mapa">
            {e.skills.map((s) => {
              const text = label(s);
              const linked = isInCourse(s.id) && text !== 'Cerrada';
              return (
                <li key={s.id} data-estado={text}>
                  {linked ? <a href={`#/habilidad/${s.id}`}>{s.titulo}</a> : <span>{s.titulo}</span>}
                  <span>{text}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <h2>Lo que vendría después</h2>
      <p>Estas etapas están planeadas y todavía no tienen lecciones: {stages.filter((e) => !e.skills.some((s) => isInCourse(s.id))).map((e) => e.name.toLowerCase()).join(', ')}.</p>
    </Message>
  );
}
