import { writeFileSync } from 'node:fs';
import { curriculum, etapas } from '../src/curriculum/index.ts';
import type { DetailedSkill, Exercise, MapSkill, Skill } from '../src/curriculum/types.ts';

const byId = new Map(curriculum.map((s) => [s.id, s]));
const link = (id: string) => `[${byId.get(id)!.titulo}](#${id})`;
const nodeId = (id: string) => id.replaceAll('-', '_');
const inStage = (etapa: number) => curriculum.filter((s) => s.etapa === etapa);
const FUENTES = { generador: 'posiciones generadas', lichess: 'base de Lichess', propio: 'contenido propio', 'mini-partida': 'mini-partida', partida: 'partida completa' };
const ERRORES = {
  regla: 'regla', 'amenaza-no-vista': 'amenaza no vista', 'candidata-omitida': 'candidata omitida',
  'calculo-incompleto': 'cálculo incompleto', 'mala-evaluacion': 'mala evaluación', 'concepto-faltante': 'concepto faltante',
};

function diagram(skills: Skill[]): string {
  const ids = new Set(skills.map((s) => s.id));
  const external = new Set(skills.flatMap((s) => s.prerequisitos).filter((p) => !ids.has(p)));
  return [
    '```mermaid', 'graph TD',
    ...[...external].map((p) => `  ${nodeId(p)}(["Etapa ${byId.get(p)!.etapa}: ${byId.get(p)!.titulo}"])`),
    ...skills.map((s) => `  ${nodeId(s.id)}["${s.titulo}"]`),
    ...skills.flatMap((s) => s.prerequisitos.map((p) => `  ${nodeId(p)} --> ${nodeId(s.id)}`)),
    '```',
  ].join('\n');
}

const prereqs = (s: Skill) => (s.prerequisitos.length ? s.prerequisitos.map(link).join(', ') : 'ninguno');

const detail = (s: DetailedSkill) => `<a id="${s.id}"></a>

### ${s.titulo}

**Objetivo:** ${s.objetivo}

**Prerrequisitos:** ${prereqs(s)}
${s.piensa ? `\n**Pasos del método que entrena:** ${s.piensa.join(', ')}\n` : ''}${s.ensena.length ? `\n**Términos nuevos:**\n\n${s.ensena.map((c) => `- **${c.termino}**: ${c.definicion}`).join('\n')}\n` : ''}
**Explicación:**

${s.explicacion.map((e, i) => `${i + 1}. ${e}`).join('\n')}

**Ejemplos verificados:**

${s.ejemplos.map((e) => `- ${e.texto}${e.fen ? `\n  \`${e.fen}\`` : ''}`).join('\n')}

**Errores típicos:**

${s.errores.map((e) => `- ${e.texto} (${ERRORES[e.clase]}${e.repasar ? `; repasar: ${link(e.repasar)}` : ''})`).join('\n')}

**Ejercicios:**

${s.ejercicios.map((e) => `- ${e.texto} (${FUENTES[e.fuente]}${e.porque ? '; con «¿Por qué jugaste eso?»' : ''})`).join('\n')}

**Criterio de dominio:** ${s.dominio}
`;

const mapRow = (s: MapSkill) =>
  `| <a id="${s.id}"></a>${s.titulo} | ${s.objetivo} | ${prereqs(s)} | ${s.piensa?.join(', ') ?? ''} |`;

const STEPS = ['observar', 'evaluar', 'candidatas', 'calcular', 'decidir', 'revisar'] as const;
const detailed = curriculum.filter((s): s is DetailedSkill => s.nivel === 'detalle');
const countOf = (etapa: number, ...fuentes: Exercise['fuente'][]) =>
  detailed.filter((s) => s.etapa === etapa).flatMap((s) => s.ejercicios).filter((e) => fuentes.includes(e.fuente)).length;
const stages = Object.entries(etapas).map(([n, title]) => ({ n: Number(n), title, skills: inStage(Number(n)) }));

const doc = `<!-- Archivo generado con "npm run curriculum:render". No editar a mano: la fuente está en src/curriculum/stages. -->

# Currículo

${curriculum.length} habilidades en ${stages.length} etapas. Las etapas 1 a 3 están detalladas; las demás son un mapa sin contenido.

El currículo describe habilidades observables. No equivale a un título ni a un Elo.

Cada ejemplo lleva una lista de afirmaciones verificables. \`npm test\` comprueba que la posición sea legal y que cada afirmación se cumpla según las reglas del juego o Stockfish. La misma prueba detecta ciclos, prerrequisitos inexistentes y términos usados antes de enseñarse.

## El hilo central: aprender a pensar

Saber reglas y temas no basta. Este método atraviesa todo el currículo:

1. **Observar:** qué cambió y qué amenaza el rival.
2. **Evaluar:** quién está mejor, por cuánto y por qué.
3. **Candidatas:** qué dos o tres jugadas merecen análisis.
4. **Calcular:** cuál es la mejor respuesta del rival a cada una y cómo queda la posición.
5. **Decidir:** comparar las posiciones finales y elegir con una razón.
6. **Revisar:** buscar el error antes de soltar la pieza y aprender de él después.

El método se presenta completo en [${byId.get('rutina')!.titulo}](#rutina) y crece por capas. En la etapa 2, evaluar significa rey, piezas colgadas y material. En la etapa 8 son cinco factores y hay que decidir cuál pesa más. En la etapa 11 se decide sin poder calcularlo todo.

Cuántas habilidades entrenan cada paso:

| Etapa | ${STEPS.join(' | ')} |
| --- | ${STEPS.map(() => '---').join(' | ')} |
${stages.map(({ n, title, skills }) => `| ${n}. ${title} | ${STEPS.map((step) => skills.filter((s) => s.piensa?.includes(step)).length || '').join(' | ')} |`).join('\n')}

## Cómo se enseña cada habilidad

Primero hay lección y práctica dirigida; jugar es la forma de aplicar lo aprendido. La secuencia está en [APRENDIZAJE.md](APRENDIZAJE.md): intento, concepto, ejemplo resuelto, contraste, práctica guiada, práctica propia, examen mezclado, aplicación y repaso. Las reglas de movimiento empiezan directo en el concepto, porque no se pueden deducir.

Tipos de actividad definidos hasta ahora, además de la lección:

| Etapa | Lecciones | Prácticas dirigidas | Mini-partidas | Partidas completas |
| --- | --- | --- | --- | --- |
${[1, 2, 3].map((n) => `| ${n}. ${etapas[n]} | ${detailed.filter((s) => s.etapa === n).length} | ${countOf(n, 'generador', 'lichess', 'propio')} | ${countOf(n, 'mini-partida')} | ${countOf(n, 'partida')} |`).join('\n')}

## Regla común de dominio

- Solo cuentan posiciones que el usuario no ha visto, resueltas al primer intento y sin ayuda.
- El examen mezcla el tema nuevo con otros anteriores y no anuncia cuál toca.
- Cumplir el criterio marca la habilidad como **aprobada** y desbloquea lo siguiente.
- Resolver bien dos repasos en días distintos la marca como **consolidada**.
- La app decide qué se repasa y cuándo. No depende de que el usuario crea que ya lo sabe.
- Fallar un repaso la regresa a **necesita repaso**. No bloquea lo ya desbloqueado, pero se atiende primero.

${stages.map(({ n, title, skills }) => `## Etapa ${n}. ${title}

${diagram(skills)}

${skills[0]!.nivel === 'detalle'
    ? skills.map((s) => detail(s as DetailedSkill)).join('\n')
    : `| Habilidad | Objetivo | Prerrequisitos | Pasos del método |\n| --- | --- | --- | --- |\n${skills.map((s) => mapRow(s as MapSkill)).join('\n')}\n`}`).join('\n')}`;

writeFileSync(new URL('../CURRICULUM.md', import.meta.url), doc);
console.log(`CURRICULUM.md: ${curriculum.length} habilidades`);
