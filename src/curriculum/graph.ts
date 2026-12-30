import type { Skill } from './types.ts';

/** Todos los prerrequisitos de una habilidad, directos e indirectos. */
export function ancestors(id: string, byId: Map<string, Skill>): Set<string> {
  const seen = new Set<string>();
  const stack = [...(byId.get(id)?.prerequisitos ?? [])];
  while (stack.length > 0) {
    const next = stack.pop()!;
    if (seen.has(next)) continue;
    seen.add(next);
    stack.push(...(byId.get(next)?.prerequisitos ?? []));
  }
  return seen;
}

export function textsOf(skill: Skill): string[] {
  const texts = [skill.titulo, skill.objetivo, ...skill.ensena.map((c) => c.termino)];
  if (skill.nivel === 'mapa') return texts;
  return [
    ...texts,
    ...skill.ensena.map((c) => c.definicion),
    ...skill.explicacion,
    ...skill.ejemplos.map((e) => e.texto),
    ...skill.errores.map((e) => e.texto),
    ...skill.ejercicios.map((e) => e.texto),
    skill.dominio,
  ];
}

const termRegex = (pattern: string) => new RegExp(`(?<![\\p{L}])(?:${pattern})(?![\\p{L}])`, 'iu');

/** Devuelve la lista de problemas del grafo. Vacía significa que se puede publicar. */
export function checkGraph(skills: Skill[]): string[] {
  const problems: string[] = [];
  const byId = new Map<string, Skill>();
  for (const skill of skills) {
    if (byId.has(skill.id)) problems.push(`Habilidad repetida: ${skill.id}`);
    byId.set(skill.id, skill);
  }

  for (const skill of skills) {
    for (const pre of skill.prerequisitos) {
      const target = byId.get(pre);
      if (!target) problems.push(`${skill.id}: prerrequisito inexistente "${pre}"`);
      else if (target.etapa > skill.etapa) problems.push(`${skill.id}: "${pre}" pertenece a una etapa posterior`);
    }
    if (ancestors(skill.id, byId).has(skill.id)) problems.push(`${skill.id}: forma parte de un ciclo`);
  }
  if (skills.filter((s) => s.prerequisitos.length === 0).length !== 1) {
    problems.push('Debe existir exactamente una habilidad inicial');
  }

  const teachers = new Map<string, { skill: string; regex: RegExp; termino: string }>();
  for (const skill of skills) {
    for (const concept of skill.ensena) {
      const previous = teachers.get(concept.id);
      if (previous) problems.push(`Concepto "${concept.id}" enseñado en ${previous.skill} y en ${skill.id}`);
      teachers.set(concept.id, { skill: skill.id, regex: termRegex(concept.patron), termino: concept.termino });
    }
  }

  for (const skill of skills) {
    const known = ancestors(skill.id, byId).add(skill.id);
    for (const { skill: teacher, regex, termino } of teachers.values()) {
      if (known.has(teacher)) continue;
      const text = textsOf(skill).find((t) => regex.test(t));
      if (text) problems.push(`${skill.id}: usa "${termino}" antes de enseñarlo (${teacher}). Texto: ${text}`);
    }
    if (skill.nivel === 'detalle') {
      for (const error of skill.errores) {
        if (error.repasar && !known.has(error.repasar)) {
          problems.push(`${skill.id}: manda a repasar "${error.repasar}", que no es prerrequisito`);
        }
      }
    }
  }
  return problems;
}
