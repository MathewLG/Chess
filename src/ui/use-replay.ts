import { useEffect, useMemo, useState } from 'preact/hooks';
import { fenOf, loadLoose, play } from '../rules/position.ts';
import type { Vista } from '../tareas/types.ts';

const STEP_MS = 800;

/** Muestra una por una las jugadas previas a la pregunta. */
export function useReplay({ fen, previa = [] }: Vista) {
  const [shown, setShown] = useState(0);
  const playing = shown < previa.length;
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setShown((n) => n + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [shown, playing]);
  const current = useMemo(() => {
    const done = previa.slice(0, shown);
    return done.length === 0 ? fen : fenOf(done.reduce(play, loadLoose(fen)));
  }, [fen, shown]);
  return { fen: current, played: shown > 0 ? previa[shown - 1] : undefined, playing, replay: () => setShown(0) };
}
