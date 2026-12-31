import { useEffect, useState } from 'preact/hooks';
import { startEngine } from '../analysis/browser-engine.ts';
import { analizaPartida, CALIDAD, CALIDADES, esFallo, precision, ventaja, type Analisis, type DeApertura } from '../analysis/calidad.ts';
import { cargaArbol, clave } from '../aperturas/arbol.ts';
import { quoted, san } from '../rules/names.ts';
import { fenOf, INICIO, load, play } from '../rules/position.ts';
import { Message } from './block.tsx';
import { Board } from './board.tsx';
import { BarraEvaluacion, Grafica, Nota } from './evaluacion.tsx';
import { Explore } from './explore.tsx';
import { Auxiliar, Dialog, Stage } from './parts.tsx';
import { useStore } from './store.ts';

/** Comienzos conocidos. Si el explorador no se puede cargar, esas jugadas se califican como las demás. */
export const comienzos = (): Promise<DeApertura> => cargaArbol().then(
  (tree): DeApertura => (pos, uci) => tree.nodos[clave(pos)]?.slice(1).some((s) => (s as unknown as [string])[0] === uci) ?? false,
  (): DeApertura => () => false,
);

interface Props {
  jugadas: string[];
  abajo: 'white' | 'black';
  nombres: Record<'white' | 'black', string>;
  analisis: Analisis | undefined;
  onAnalisis: (a: Analisis) => void;
  onClose: () => void;
}

/** La partida completa, jugada por jugada: quién iba mejor y qué tan buena fue cada una. */
export function Analizada({ jugadas, abajo, nombres, analisis, onAnalisis, onClose }: Props) {
  const [advance, setAdvance] = useState(0);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (analisis) return;
    let alive = true;
    let close = () => {};
    setError('');
    (async () => {
      const [engine, known] = await Promise.all([startEngine(), comienzos()]);
      close = engine.close;
      if (!alive) return engine.close();
      const found = await analizaPartida(INICIO, jugadas, engine.analyse, (x) => alive && setAdvance(x), known);
      engine.close();
      if (alive) onAnalisis(found);
    })().catch((reason: Error) => alive && setError(reason.message));
    return () => {
      alive = false;
      close();
    };
  }, [attempt, analisis === undefined]);
  if (analisis) return <Recorrido jugadas={jugadas} abajo={abajo} nombres={nombres} a={analisis} onClose={onClose} />;
  return (
    <Message titulo={error ? 'No pude analizar la partida' : 'Analizando la partida'}>
      {error
        ? <><p>{error} La partida sigue guardada.</p><button type="button" class="principal" onClick={() => setAttempt(attempt + 1)}>Analizar otra vez</button></>
        : <><p>Stockfish, un programa que juega mejor que cualquier persona, mira cada posición y califica cada jugada.</p><progress max={1} value={advance} aria-label="Avance del análisis" /></>}
      <button type="button" class="secundario" onClick={onClose}>Dejarlo para después</button>
    </Message>
  );
}

/** Cuánto vale la ventaja. Los mates se cuentan en jugadas. */
function cuanto(v: number): string {
  if (Math.abs(v) >= 100_000) return '';
  if (Math.abs(v) > 99_000) return `, con jaque mate en ${100_000 - Math.abs(v)} ${100_000 - Math.abs(v) === 1 ? 'jugada' : 'jugadas'}`;
  return Math.abs(v) < 55 ? '' : `, como si tuvieran ${(Math.abs(v) / 100).toFixed(1)} peones de más`;
}

function Recorrido({ jugadas, abajo, nombres, a, onClose }: { jugadas: string[]; abajo: 'white' | 'black'; nombres: Props['nombres']; a: Analisis; onClose: () => void }) {
  const { notation } = useStore();
  /** 0 es antes de la primera jugada, con el resumen. */
  const [at, setAt] = useState(0);
  const [better, setBetter] = useState(false);
  const [dialog, setDialog] = useState<'signos' | 'probar'>();
  const positions = [load(INICIO)];
  for (const uci of jugadas) positions.push(play(positions.at(-1)!, uci));
  const last = jugadas.length;
  const go = (n: number) => {
    setAt(Math.max(0, Math.min(last, n)));
    setBetter(false);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || document.querySelector('dialog[open]') || (e.target as HTMLElement).closest?.('.tablero')) return;
      if (e.key === 'ArrowRight') go(at + 1);
      if (e.key === 'ArrowLeft') go(at - 1);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [at]);

  const played = at > 0 ? jugadas[at - 1]! : undefined;
  const before = at > 0 ? positions[at - 1]! : undefined;
  const pos = positions[at]!;
  const mark = at > 0 ? a.c[at - 1]! : undefined;
  const best = at > 0 ? a.m[at - 1] : undefined;
  const turn = Math.floor((at - 1) / 2) + 1;
  const side = before?.turn;
  const showing = better && before && best ? play(before, best) : pos;
  const missed = esFallo(mark) && best && best !== played;
  const nextMiss = a.c.findIndex((c, i) => i >= at && esFallo(c));
  const state = pos.isCheckmate() ? 'Jaque mate' : pos.isEnd() ? 'La partida terminó en tablas' : `${ventaja(a.v[at]!)}${cuanto(a.v[at]!)}`;
  const valueText = at === 0 ? 'Antes de la primera jugada' : `Jugada ${turn} de ${nombres[side!]}: ${CALIDAD[mark!].nombre}. ${state}`;

  return (
    <>
      <Stage
        clave="analisis"
        subir={`${at} ${better}`}
        avance={at === 0 ? 'Análisis de la partida' : `Análisis, jugada ${turn}`}
        titulo={at === 0 ? 'Así fue la partida' : <>{nombres[side!]}: <Nota calidad={mark!} /></>}
        tablero={(
          <>
            <BarraEvaluacion valor={better ? a.v[at - 1] : a.v[at]} abajo={abajo} />
            <Board
              fen={fenOf(showing)} etiqueta="Partida analizada" orientacion={abajo} ultima={better ? best! : played}
              signo={mark && !better ? { casilla: played!.slice(2, 4), calidad: mark } : undefined}
            />
          </>
        )}
        principal={at < last ? { texto: at === 0 ? 'Ver la primera jugada' : 'Siguiente jugada', accion: () => go(at + 1) } : { texto: 'Terminar', accion: onClose }}
        onBack={at > 0 ? () => go(at - 1) : undefined}
        etiquetaAtras="Jugada anterior"
        acciones={(
          <>
            <div class="auxiliares">
              {missed && <Auxiliar icono="ver" onClick={() => setBetter(!better)}>{better ? 'Volver a lo que se jugó' : 'Ver qué era mejor'}</Auxiliar>}
              {nextMiss >= 0 && <Auxiliar icono="adelante" onClick={() => go(nextMiss + 1)}>{at === 0 ? 'Ir al primer fallo' : 'Ir al siguiente fallo'}</Auxiliar>}
              {at > 0 && !pos.isEnd() && <Auxiliar icono="duda" onClick={() => setDialog('probar')}>Probar desde aquí</Auxiliar>}
              <Auxiliar icono="info" onClick={() => setDialog('signos')}>Qué significa cada calificación</Auxiliar>
              {at < last && <Auxiliar icono="cerrar" onClick={onClose}>Salir del análisis</Auxiliar>}
            </div>
            <ol class="jugadas calificadas" aria-label="Jugadas">
              {jugadas.map((uci, i) => (
                <li key={i}>
                  <button type="button" aria-current={at === i + 1 ? 'step' : undefined} onClick={() => go(i + 1)}>
                    <span class="dato">{Math.floor(i / 2) + 1}</span>
                    <span class="crece">{notation === 'es' || notation === 'en' ? san(positions[i]!, uci, notation) : `${nombres[positions[i]!.turn]}: ${san(positions[i]!, uci, notation)}`}</span>
                    <Nota calidad={a.c[i]!} />
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}
      >
        <Grafica analisis={a} en={at} abajo={abajo} onIr={go} texto={valueText} />
        {at === 0 ? <Resumen a={a} nombres={nombres} abajo={abajo} /> : (
          <>
            {better && best ? <p>Era mejor {quoted(before!, best, notation)}. {ventaja(a.v[at - 1]!)}{cuanto(a.v[at - 1]!)}.</p>
              : <p>Jugada: {quoted(before!, played!, notation)}. {state}.</p>}
          </>
        )}
      </Stage>
      {dialog === 'signos' && (
        <Dialog titulo="Qué significa cada calificación" onClose={() => setDialog(undefined)}>
          <p>Se compara lo que se jugó con lo mejor que encontró Stockfish. Lo que cuenta es cuánto baja la probabilidad de ganar.</p>
          <dl class="definiciones grupo">
            {CALIDADES.map((c) => <div key={c}><dt><Nota calidad={c} /></dt><dd>{CALIDAD[c].explica}</dd></div>)}
          </dl>
          <p class="nota">La precisión resume lo mismo de 0 a 100: 100 sería elegir siempre la mejor jugada. No mide tu nivel: una partida sencilla da una precisión alta.</p>
        </Dialog>
      )}
      {dialog === 'probar' && <Explore fen={fenOf(pos)} onClose={() => setDialog(undefined)} />}
    </>
  );
}

function Resumen({ a, nombres, abajo }: { a: Analisis; nombres: Props['nombres']; abajo: 'white' | 'black' }) {
  const sides = abajo === 'white' ? (['white', 'black'] as const) : (['black', 'white'] as const);
  const count = (c: (typeof CALIDADES)[number], side: 'white' | 'black') => a.c.filter((x, i) => x === c && (i % 2 === 0) === (side === 'white')).length;
  return (
    <table class="calificaciones">
      <thead><tr><th scope="col"><span class="oculto">Calificación</span></th>{sides.map((s) => <th scope="col" key={s}>{nombres[s]}</th>)}</tr></thead>
      <tbody>
        <tr class="precision"><th scope="row">Precisión</th>{sides.map((s) => <td key={s}>{precision(a, s) ?? 'Sin dato'}</td>)}</tr>
        {CALIDADES.filter((c) => a.c.includes(c)).map((c) => (
          <tr key={c}><th scope="row"><Nota calidad={c} /></th>{sides.map((s) => <td key={s}>{count(c, s)}</td>)}</tr>
        ))}
      </tbody>
    </table>
  );
}
