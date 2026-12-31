import { useState } from 'preact/hooks';
import type { DetailedSkill } from '../curriculum/types.ts';
import { lecciones } from '../lecciones/index.ts';
import { isReviewDue, stateOf } from '../mastery/mastery.ts';
import { isOpen } from '../mastery/plan.ts';
import { CourseLesson } from './course-lesson.tsx';
import { HangingLesson } from './lesson.tsx';
import { Sheet } from './parts.tsx';
import { longDate, pendingBlock } from './result.tsx';
import { Icono, Page } from './shell.tsx';
import { rulesOf, screensOf, skillOf } from './skills.ts';
import { useStore } from './store.ts';

/** Ficha de una habilidad: en qué va, qué enseña y su resumen para consultar. */
export function SkillPage() {
  const { state, skill: id, progress: p, now } = useStore();
  const [reading, setReading] = useState<number>();
  const skill = skillOf(id) as DetailedSkill;
  const status = stateOf(p);
  const rules = rulesOf(id);
  const leccion = lecciones.get(id);

  if (reading !== undefined) {
    if (leccion) return <CourseLesson leccion={leccion} step={reading} onStep={setReading} final="Terminar la lectura" />;
    return <HangingLesson step={reading} onDone={() => setReading(reading + 1 < screensOf(id) ? reading + 1 : undefined)} />;
  }
  if (status === 'nueva' && !isOpen(state, skill)) {
    return (
      <Page titulo={skill.titulo} volver={{ href: '#/mapa', texto: 'Mapa del curso' }} seccion="curso">
        <p>Esta habilidad se abre cuando apruebes:</p>
        <ul class="grupo">
          {skill.prerequisitos.map((pre) => {
            const ok = state.habilidades[pre]?.aprobadaEl !== undefined;
            return <li key={pre}><a class="renglon-lista" href={`#/habilidad/${pre}`}><span class="estado" data-estado={ok ? 'Aprobada' : 'Cerrada'}><Icono nombre={ok ? 'bien' : 'disponible'} /></span><span class="crece">{skillOf(pre).titulo}</span><span class="dato">{ok ? 'Aprobada' : 'Pendiente'}</span></a></li>;
          })}
        </ul>
      </Page>
    );
  }
  const block = pendingBlock(p, now());
  const due = p.aprobadaEl !== undefined && isReviewDue(p, now());
  const action = status === 'nueva' ? 'Empezar la lección'
    : p.bloque ? `Continuar ${{ propia: 'la práctica', examen: 'el examen', repaso: 'el repaso' }[p.bloque.tipo]}`
    : due ? 'Hacer el repaso'
    : block === 'examen' ? 'Hacer el examen'
    : block === 'propia' ? `Practicar con ${rules.propia.total} posiciones`
    : 'Continuar la lección';
  const detail = {
    'nueva': skill.objetivo,
    'en-progreso': block ? 'Lección terminada' : `Pantalla ${(p.paso as number) + 1} de ${screensOf(id)}`,
    'aprobada': `Próximo repaso: ${p.tarjeta ? longDate(p.tarjeta.due) : ''}`,
    'consolidada': `Próximo repaso: ${p.tarjeta ? longDate(p.tarjeta.due) : ''}`,
    'necesita-repaso': 'El último repaso no salió. Practica y vuelve a intentarlo',
  }[status];
  const name = { 'nueva': 'Sin empezar', 'en-progreso': 'En progreso', 'aprobada': 'Aprobada', 'consolidada': 'Dominada', 'necesita-repaso': 'Necesita repaso' }[status];
  const taught = status !== 'nueva' && status !== 'en-progreso' || block !== undefined;
  return (
    <Page titulo={skill.titulo} volver={{ href: '#/mapa', texto: 'Mapa del curso' }} seccion="curso">
      <Sheet titulo="Estado" renglones={[{ rotulo: name, texto: detail }, { rotulo: 'Se aprueba con', texto: skill.dominio }]} />
      <a class="principal" href={`#/leccion/${id}`}>{action}</a>
      {taught && (
        <>
          <button type="button" class="secundario" onClick={() => setReading(0)}>Ver la lección otra vez</button>
          <h2>Resumen</h2>
          <div class="grupo prosa">{skill.explicacion.map((text) => <p key={text}>{text}</p>)}</div>
          {skill.ensena.length > 0 && (
            <dl class="grupo definiciones">
              {skill.ensena.map((c) => <div key={c.id}><dt>{c.termino.charAt(0).toUpperCase() + c.termino.slice(1)}</dt><dd>{c.definicion}</dd></div>)}
            </dl>
          )}
        </>
      )}
    </Page>
  );
}
