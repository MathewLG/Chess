import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { Progress } from '../mastery/types.ts';
import { progressOf, type AppState } from '../storage/state.ts';

export const SKILL = 'capturar-gratis';

export interface Store {
  state: AppState;
  update(change: (state: AppState) => AppState): void;
  now(): Date;
}

export const StoreContext = createContext<Store | undefined>(undefined);

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('Falta StoreContext');
  const { state, update } = store;
  return {
    ...store,
    notation: state.ajustes.notacion,
    progress: progressOf(state, SKILL),
    updateProgress: (change: (p: Progress) => Progress) =>
      update((s) => ({ ...s, habilidades: { ...s.habilidades, [SKILL]: change(progressOf(s, SKILL)) } })),
  };
}

export type Route = 'inicio' | 'leccion' | 'resultado' | 'ajustes' | 'acerca' | 'bases';
export const ROUTES: Route[] = ['inicio', 'leccion', 'resultado', 'ajustes', 'acerca', 'bases'];
export const go = (route: Route) => {
  location.hash = `/${route}`;
};
