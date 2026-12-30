import { curriculum } from '../curriculum/index.ts';
import type { DetailedSkill, Skill } from '../curriculum/types.ts';
import { lecciones } from '../lecciones/index.ts';
import { RULES } from '../mastery/pick.ts';
import type { SkillRules } from '../mastery/types.ts';
import { SCREENS } from './lesson.tsx';

export const HANGING = 'capturar-gratis';
const byId = new Map<string, Skill>(curriculum.map((s) => [s.id, s]));

/** Habilidades que ya tienen lección, en el orden del curso. */
export const course = curriculum.filter((s): s is DetailedSkill => s.nivel === 'detalle' && (lecciones.has(s.id) || s.id === HANGING));
export const skillOf = (id: string): Skill => {
  const skill = byId.get(id);
  if (!skill) throw new Error(`No existe la habilidad ${id}`);
  return skill;
};
export const isInCourse = (id: string) => course.some((s) => s.id === id);
export const rulesOf = (id: string): SkillRules => lecciones.get(id)?.reglas ?? RULES;
export const screensOf = (id: string) => lecciones.get(id)?.pasos.length ?? SCREENS.length;
