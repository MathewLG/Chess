import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { Progress } from '../mastery/types.ts';
import { isApproved } from '../mastery/plan.ts';
import type { Notation } from '../rules/names.ts';
import { progressOf, type AppState } from '../storage/state.ts';

export interface Store {
  state: AppState;
  update(change: (state: AppState) => AppState): void;
  now(): Date;
}

export const StoreContext = createContext<Store | undefined>(undefined);
/** Habilidad que se está viendo. */
export const SkillContext = createContext('tablero');

/** Lo más que se puede usar para nombrar jugadas según lo que ya se enseñó. */
export function notationOf(state: AppState): Notation {
  if (state.ajustes.notacion !== 'curso') return state.ajustes.notacion;
  return isApproved(state, 'notacion') ? 'es' : isApproved(state, 'tablero') ? 'casillas' : 'palabras';
}

export const withProgress = (state: AppState, skill: string, change: (p: Progress) => Progress): AppState =>
  ({ ...state, habilidades: { ...state.habilidades, [skill]: change(progressOf(state, skill)) } });

export function useStore() {
  const store = useContext(StoreContext);
  const skill = useContext(SkillContext);
  if (!store) throw new Error('Falta StoreContext');
  const { state, update } = store;
  return {
    ...store,
    skill,
    notation: notationOf(state),
    progress: progressOf(state, skill),
    updateProgress: (change: (p: Progress) => Progress) => update((s) => withProgress(s, skill, change)),
  };
}

const PAGES = ['inicio', 'mapa', 'ajustes', 'acerca', 'diagnostico', 'partida', 'problemas', 'estudios', 'camino'] as const;
export type Page = (typeof PAGES)[number];
export type Route = { page: Page; que?: string | undefined } | { page: 'habilidad' | 'leccion' | 'resultado'; skill: string };

export function parseRoute(hash: string, exists: (skill: string) => boolean): Route {
  const [page, skill] = hash.replace(/^#\//, '').split('/');
  if ((page === 'habilidad' || page === 'leccion' || page === 'resultado') && skill && exists(skill)) return { page, skill };
  return { page: PAGES.find((p) => p === page) ?? 'inicio', ...(skill ? { que: skill } : {}) };
}

export const go = (path: string) => {
  location.hash = `/${path}`;
};
