import type { Skill } from '../curriculum/types.ts';
import { dayOf, isReviewDue } from './mastery.ts';
import { ESTUDIOS, PARTIDAS } from '../estudios/carga.ts';
import { diasSinEstudio, siguienteEstudio } from '../estudios/motor.ts';
import { porRepetir } from '../problemas/motor.ts';
import { META_BASE, type AppState, type Session } from '../storage/state.ts';

export type Activity = { tipo: 'repaso' | 'leccion' | 'practica'; skill: string } | { tipo: 'problemas'; que: string } | { tipo: 'estudio'; id: string } | { tipo: 'partida' } | { tipo: 'nada' };

/** Minutos estimados. Sirven para cerrar la sesión del día, no se muestran como medición. */
export const MINUTOS = { leccion: 5, propia: 4, examen: 4, repaso: 2, partida: 10, problemas: 8, estudio: 8 } as const;
/** Con esta habilidad ya se conocen todas las reglas, el valor de las piezas y el mate en una. */
export const ANTES_DE_PROBLEMAS = 'mate-en-uno';
/** Parte del tiempo que va a cada cosa, además de repasos y lecciones. */
const PARTE = { problemas: 0.4, estudio: 0.3 };
const DIAS_ENTRE_ESTUDIOS = 3;
/** Con sesiones así de largas cabe un estudio cada día. */
const SESION_LARGA = 45;
const REPETIR_DESDE = 5;
const DIAS_ENTRE_PARTIDAS = 3;
/** Habilidad cuya práctica junta posiciones de todo el curso sin anunciar el tema. */
export const MEZCLA = 'plan-entrenamiento';

export const isApproved = (state: AppState, skill: string) => state.habilidades[skill]?.aprobadaEl !== undefined;
export const isOpen = (state: AppState, skill: Skill) => skill.prerequisitos.every((id) => isApproved(state, id));

export const sessionOf = (state: AppState, now: Date): Session =>
  state.sesion?.dia === dayOf(now) ? state.sesion : { dia: dayOf(now), minutos: 0, hechas: [] };

export const isSessionDone = (state: AppState, now: Date) => sessionOf(state, now).minutos >= metaDe(state);
export const metaDe = (state: AppState): number => state.ajustes.meta ?? META_BASE;

export function logActivity(state: AppState, kind: keyof typeof MINUTOS, skill: string, now: Date, minutos: number = MINUTOS[kind]): AppState {
  const session = sessionOf(state, now);
  return { ...state, sesion: { ...session, minutos: session.minutos + minutos, hechas: [...session.hechas, `${kind}:${skill}`] } };
}

/** Qué toca ahora. El orden: terminar lo abierto, repasar lo vencido, problemas, jugar si ya pasaron varios días, estudiar y aprender. */
export function nextActivity(state: AppState, skills: readonly Skill[], now: Date): Activity {
  const progress = (id: string) => state.habilidades[id];
  const open = skills.find((s) => progress(s.id)?.bloque?.tipo === 'repaso');
  if (open) return { tipo: 'repaso', skill: open.id };

  const { hechas: done, minutos } = sessionOf(state, now);
  const veces = (kind: string) => done.filter((d) => d.startsWith(`${kind}:`)).length;
  const meta = metaDe(state);
  // Tres repasos en quince minutos, y uno más por cada quince de más.
  if (veces('repaso') < 2 + Math.round(meta / 15)) {
    const due = skills
      .filter((s) => { const p = progress(s.id); return p?.tarjeta !== undefined && isReviewDue(p, now); })
      .sort((a, b) => new Date(progress(a.id)!.tarjeta!.due).getTime() - new Date(progress(b.id)!.tarjeta!.due).getTime());
    if (due[0]) return { tipo: 'repaso', skill: due[0].id };
  }

  const series = veces('problemas');
  if ((isApproved(state, ANTES_DE_PROBLEMAS) || state.problemas) && cabe('problemas', series, minutos, meta)) return { tipo: 'problemas', que: queProblemas(state, done, series, now) };

  if (isApproved(state, 'primera-partida') && !done.some((d) => d.startsWith('partida:')) && daysSinceGame(state, now) >= DIAS_ENTRE_PARTIDAS) return { tipo: 'partida' };

  const studied = veces('estudio');
  const study = siguienteEstudio(ESTUDIOS, state.estudios ?? {}, (s) => isApproved(state, s), now) ?? siguienteEstudio(PARTIDAS, state.estudios ?? {}, (s) => isApproved(state, s), now);
  if (study && (studied === 0 ? meta >= SESION_LARGA || diasSinEstudio(state.ultimoEstudio, now) >= DIAS_ENTRE_ESTUDIOS : cabe('estudio', studied, minutos, meta))) return { tipo: 'estudio', id: study.id };

  const pending = skills.filter((s) => s.nivel === 'detalle' && !isApproved(state, s.id) && isOpen(state, s));
  const next = pending.find((s) => progress(s.id)?.paso !== undefined) ?? pending[0];
  return next ? { tipo: 'leccion', skill: next.id } : entrenamiento(state, skills, done);
}

/** Otra vez lo mismo, si no pasa de su parte ni de lo que ya se hizo ni de la sesión completa. */
const cabe = (kind: keyof typeof PARTE, times: number, minutos: number, meta: number): boolean =>
  times === 0 || ((times + 1) * MINUTOS[kind] <= PARTE[kind] * meta && (times + 1) * MINUTOS[kind] <= PARTE[kind] * (minutos + MINUTOS[kind]));

/** Primero lo fallado. En sesiones largas se alternan formas distintas de calcular. */
function queProblemas(state: AppState, done: readonly string[], series: number, now: Date): string {
  if (state.problemas && !done.includes('problemas:repetir') && porRepetir(state.problemas, now).length >= REPETIR_DESDE) return 'repetir';
  if (series % 4 === 2 && isApproved(state, 'mate-en-dos')) return 'largo';
  if (series % 4 === 3 && isApproved(state, 'visualizar')) return 'ciegas';
  return 'hoy';
}

/** Con el curso aprobado, cada día se mezcla todo y se refuerza lo que peor se recuerda. */
function entrenamiento(state: AppState, skills: readonly Skill[], done: readonly string[]): Activity {
  const fresh = (id: string) => isApproved(state, id) && !done.some((d) => d.endsWith(`:${id}`));
  if (fresh(MEZCLA)) return { tipo: 'practica', skill: MEZCLA };
  const stability = (id: string) => state.habilidades[id]!.tarjeta?.stability ?? 0;
  const [weakest] = skills.filter((s) => s.etapa >= 4 && fresh(s.id)).sort((a, b) => stability(a.id) - stability(b.id));
  return weakest ? { tipo: 'practica', skill: weakest.id } : { tipo: 'nada' };
}

function daysSinceGame(state: AppState, now: Date): number {
  const last = state.partidas?.at(-1)?.dia ?? state.habilidades['primera-partida']?.aprobadaEl;
  if (!last) return Infinity;
  return Math.round((new Date(`${dayOf(now)}T12:00:00`).getTime() - new Date(`${last}T12:00:00`).getTime()) / 86_400_000);
}
