import type { Chess } from 'chessops/chess';
import { useEffect, useRef, useState } from 'preact/hooks';
import { startEngine, type BrowserEngine } from '../analysis/browser-engine.ts';
import { CALIDAD, califica, costo, mira, parte, ventaja, type Analisis, type Calidad, type Vistazo } from '../analysis/calidad.ts';
import { SMALL_LOSS } from '../analysis/score.ts';
import { fenOf } from '../rules/position.ts';
import { Icono } from './shell.tsx';

const RAPIDO = 300;
const LENTO = 800;

/**
 * Evalúa la posición mientras se juega, con un motor aparte del que contesta.
 * Una jugada que parece un fallo espera una segunda mirada: es mejor tardar que acusar de más.
 */
export function useEvaluacion(positions: Chess[], moves: string[], on: boolean) {
  const engine = useRef<BrowserEngine | undefined>(undefined);
  const seen = useRef(new Map<string, Vistazo & { ms: number }>());
  const busy = useRef(false);
  const [, refresh] = useState(0);
  const latest = useRef({ positions, moves });
  latest.current = { positions, moves };

  const look = (i: number) => (latest.current.positions[i] ? seen.current.get(fenOf(latest.current.positions[i]!)) : undefined);
  /** La calificación, o el tiempo que falta mirar para poder darla. */
  const grade = (i: number): Calidad | undefined => {
    const { positions: all, moves: list } = latest.current;
    const [before, after] = [look(i), look(i + 1)];
    if (i < 0 || !list[i] || !before || !after) return undefined;
    if (costo(before, after, list[i]!) >= SMALL_LOSS && Math.min(before.ms, after.ms) < LENTO) return undefined;
    return califica(all[i]!, list[i]!, before, after, list[i - 1]);
  };
  const next = (): [number, number] | undefined => {
    const last = latest.current.positions.length - 1;
    for (const i of [last, last - 1, last - 2]) if (i >= 0 && !look(i)) return [i, RAPIDO];
    for (const i of [last - 1, last - 2]) if (i >= 0 && !grade(i)) for (const j of [i, i + 1]) if (look(j)!.ms < LENTO) return [j, LENTO];
    return undefined;
  };
  const work = async () => {
    if (busy.current || !engine.current) return;
    busy.current = true;
    const mine = engine.current;
    try {
      for (let task = next(); task && engine.current === mine; task = next()) {
        const pos = latest.current.positions[task[0]]!;
        const found = await mira(pos, mine.analyse, task[1]);
        if (engine.current !== mine) return;
        seen.current.set(fenOf(pos), { ...found, ms: pos.isEnd() ? LENTO : task[1] });
        refresh((n) => n + 1);
      }
    } catch {
      // Sin evaluación la partida sigue igual: la barra se queda en el último valor.
    } finally {
      busy.current = false;
    }
  };
  useEffect(() => {
    if (!on) return;
    let alive = true;
    startEngine().then((ready) => {
      if (!alive) return ready.close();
      engine.current = ready;
      void work();
    }, () => {});
    return () => {
      alive = false;
      busy.current = false;
      engine.current?.close();
      engine.current = undefined;
    };
  }, [on]);
  useEffect(() => { void work(); }, [moves.length, moves.at(-1), on]);

  if (!on) return { valor: undefined, calidad: () => undefined };
  // Mientras se calcula la posición nueva, se conserva la anterior.
  let valor: number | undefined;
  for (let i = positions.length - 1; i >= 0 && valor === undefined; i--) {
    const v = look(i);
    if (v) valor = positions[i]!.turn === 'white' ? v.valor : -v.valor;
  }
  return { valor, calidad: (i: number) => grade(i) };
}

/** Barra junto al tablero: la parte clara es de las blancas y la oscura de las negras. */
export function BarraEvaluacion({ valor, abajo }: { valor: number | undefined; abajo: 'white' | 'black' }) {
  const white = parte(valor ?? 0);
  return (
    <div class="evaluacion" role="img" aria-label={valor === undefined ? 'Calculando quién va mejor' : ventaja(valor)} data-abajo={abajo}>
      <span style={{ height: `${white}%` }} />
    </div>
  );
}

/** Calificación con su signo y su nombre. */
export function Nota({ calidad }: { calidad: Calidad }) {
  const { nombre, signo, tono } = CALIDAD[calidad];
  return <span class="nota-jugada" data-tono={tono}>{signo ? <b aria-hidden="true">{signo}</b> : tono === 'bien' ? <Icono nombre="bien" /> : null}<span class="nota-nombre">{nombre}</span></span>;
}

interface GraficaProps { analisis: Analisis; /** Posición que se muestra: 0 es antes de la primera jugada. */ en: number; abajo: 'white' | 'black'; onIr: (n: number) => void; texto: string }

/** Quién iba mejor durante la partida. Se recorre tocando, arrastrando o con las flechas del teclado. */
export function Grafica({ analisis, en, abajo, onIr, texto }: GraficaProps) {
  const last = analisis.v.length - 1;
  const x = (i: number) => (last === 0 ? 0 : (i / last) * 100);
  // La parte de abajo es del bando que se ve abajo en el tablero.
  const y = (v: number) => (abajo === 'white' ? 100 - parte(v) : parte(v));
  const points = analisis.v.map((v, i) => `${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(' ');
  const go = (e: PointerEvent) => {
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    onIr(Math.max(0, Math.min(last, Math.round(((e.clientX - box.left) / box.width) * last))));
  };
  const keys = (e: KeyboardEvent) => {
    const to = { ArrowLeft: en - 1, ArrowDown: en - 1, ArrowRight: en + 1, ArrowUp: en + 1, Home: 0, End: last, PageUp: en + 10, PageDown: en - 10 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    onIr(Math.max(0, Math.min(last, to)));
  };
  const [up, down] = abajo === 'white' ? ['Negras', 'Blancas'] : ['Blancas', 'Negras'];
  return (
    <div class="grafica" data-abajo={abajo}>
      <div
        class="grafica-plano" role="slider" tabIndex={0} aria-label="Jugada de la partida" aria-valuemin={0} aria-valuemax={last} aria-valuenow={en} aria-valuetext={texto}
        onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); go(e); }}
        onPointerMove={(e) => { if (e.buttons > 0) go(e); }}
        onKeyDown={keys}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polygon points={`0,100 ${points} 100,100`} />
          <line x1="0" x2="100" y1="50" y2="50" vector-effect="non-scaling-stroke" />
        </svg>
        <span class="grafica-lado" aria-hidden="true">{up}</span>
        <span class="grafica-lado" aria-hidden="true">{down}</span>
        {analisis.c.map((c, i) => (c === 'error' || c === 'grave') && <i key={i} data-grave={c === 'grave'} style={{ left: `${x(i + 1)}%`, top: `${y(analisis.v[i + 1]!)}%` }} />)}
        <span class="grafica-aqui" style={{ left: `${x(en)}%` }} />
      </div>
    </div>
  );
}

