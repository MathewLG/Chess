import * as etapa2 from '../curriculum/stages/02-seguridad.ts';
import type { DetailedSkill } from '../curriculum/types.ts';

const skills = Object.values(etapa2).flat() as DetailedSkill[];
const find = (id: string) => {
  const skill = skills.find((s) => s.id === id);
  if (!skill) throw new Error(`Falta la habilidad ${id}`);
  return skill;
};

export const stage = find('defendida');
export const habilidad = find('capturar-gratis');
