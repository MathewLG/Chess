import type { Skill } from '../curriculum/types.ts';
import { dayOf, isReviewDue } from './mastery.ts';
import type { AppState, Session } from '../storage/state.ts';

export type Activity = { tipo: 'repaso' | 'leccion' | 'practica'; skill: string } | { tipo: 'partida' } | { tipo: 'nada' };

/** Minutos estimados. Sirven para cerrar la sesión de 15 a 20 minutos, no se muestran como medición. */
export const MINUTOS = { leccion: 5, propia: 4, examen: 4, repaso: 2, partida: 10 } as const;
export const META_MINUTOS = 15;
const REPASOS_POR_DIA = 3;
const DIAS_ENTRE_PARTIDAS = 3;
/** Habilidad cuya práctica junta posiciones de todo el curso sin anunciar el tema. */
export const MEZCLA = 'plan-entrenamiento';

export const isApproved = (state: AppState, skill: string) => state.habilidades[skill]?.aprobadaEl !== undefined;
export const isOpen = (state: AppState, skill: Skill) => skill.prerequisitos.every((id) => isApproved(state, id));

export const sessionOf = (state: AppState, now: Date): Session =>
  state.sesion?.dia === dayOf(now) ? state.sesion : { dia: dayOf(now), minutos: 0, hechas: [] };

export const isSessionDone = (state: AppState, now: Date) => sessionOf(state, now).minutos >= META_MINUTOS;

export function logActivity(state: AppState, kind: keyof typeof MINUTOS, skill: string, now: Date): AppState {
  const session = sessionOf(state, now);
  return { ...state, sesion: { ...session, minutos: session.minutos + MINUTOS[kind], hechas: [...session.hechas, `${kind}:${skill}`] } };
}

/** Qué toca ahora. El orden: terminar lo abierto, repasar lo vencido, jugar si ya pasaron varios días y aprender. */
export function nextActivity(state: AppState, skills: readonly Skill[], now: Date): Activity {
  const progress = (id: string) => state.habilidades[id];
  const open = skills.find((s) => progress(s.id)?.bloque?.tipo === 'repaso');
  if (open) return { tipo: 'repaso', skill: open.id };

  const done = sessionOf(state, now).hechas;
  if (done.filter((d) => d.startsWith('repaso:')).length < REPASOS_POR_DIA) {
    const due = skills
      .filter((s) => { const p = progress(s.id); return p?.tarjeta !== undefined && isReviewDue(p, now); })
      .sort((a, b) => new Date(progress(a.id)!.tarjeta!.due).getTime() - new Date(progress(b.id)!.tarjeta!.due).getTime());
    if (due[0]) return { tipo: 'repaso', skill: due[0].id };
  }

  if (isApproved(state, 'primera-partida') && !done.some((d) => d.startsWith('partida:')) && daysSinceGame(state, now) >= DIAS_ENTRE_PARTIDAS) return { tipo: 'partida' };

  const pending = skills.filter((s) => s.nivel === 'detalle' && !isApproved(state, s.id) && isOpen(state, s));
  const next = pending.find((s) => progress(s.id)?.paso !== undefined) ?? pending[0];
  return next ? { tipo: 'leccion', skill: next.id } : entrenamiento(state, skills, done);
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
