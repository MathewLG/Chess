import { curriculum, etapas } from '../curriculum/index.ts';
import type { Skill } from '../curriculum/types.ts';
import { isReviewDue, stateOf } from '../mastery/mastery.ts';
import { isOpen } from '../mastery/plan.ts';
import { Message } from './block.tsx';
import { useStore } from './store.ts';

const NAME = { 'en-progreso': 'En progreso', 'aprobada': 'Aprobada', 'consolidada': 'Dominada', 'necesita-repaso': 'Necesita repaso' } as const;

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
  const stages = Object.entries(etapas).map(([n, name]) => ({ n: Number(n), name, skills: curriculum.filter((s) => s.etapa === Number(n)) }));
  const current = stages.find((e) => e.skills.some((s) => ['En progreso', 'Disponible'].includes(label(s))));
  const jump = () => {
    const heading = document.getElementById(`etapa-${current!.n}`)!;
    heading.scrollIntoView();
    heading.focus({ preventScroll: true });
  };
  return (
    <Message titulo="Mapa del curso">
      <p>Cada habilidad se abre al aprobar las que necesita. Dominada significa que también pasaste dos repasos en días distintos.</p>
      {current && current.n > 1 && <button type="button" class="enlace" onClick={jump}>Ir a donde vas: etapa {current.n}</button>}
      {stages.map((e) => (
        <section key={e.n} aria-labelledby={`etapa-${e.n}`}>
          <h2 id={`etapa-${e.n}`} tabIndex={-1}>Etapa {e.n}. {e.name}</h2>
          <ul class="mapa">
            {e.skills.map((s) => {
              const text = label(s);
              const linked = text !== 'Cerrada';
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
    </Message>
  );
}
