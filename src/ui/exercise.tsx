import { makeFen } from 'chessops/fen';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { arrowsFor, diagnose, isCorrect, outcome, REASONS, type Answer, type Diagnosis, type Reason, type Reasoning } from '../analysis/diagnosis.ts';
import type { TrainingPosition } from '../content/types.ts';
import type { Attempt, BlockKind } from '../mastery/types.ts';
import { captures } from '../rules/captures.ts';
import { san } from '../rules/names.ts';
import { isLegal, load, play } from '../rules/position.ts';
import { Board } from './board.tsx';
import { Explore } from './explore.tsx';
import { Auxiliar, Opciones, Refresher, Sheet, Stage, type Line } from './parts.tsx';
import { useStore } from './store.ts';

interface Props {
  posicion: TrainingPosition;
  tipo: BlockKind;
  avance: string;
  /** Pide candidatas, respuesta esperada y razón además de la jugada. */
  porque: boolean;
  onAttempt: (attempt: Omit<Attempt, 'nueva'>) => void;
  onDismiss: () => void;
  onNext: () => void;
  textoSiguiente: string;
}

type Phase = 'jugar' | 'respuesta' | 'razon' | 'corregir' | 'resultado';
const NONE = 'Ninguna captura conviene';
const REPLY_DELAY = 700;

export function Exercise({ posicion: p, tipo, avance, porque, onAttempt, onDismiss, onNext, textoSiguiente }: Props) {
  const { notation } = useStore();
  const pos = useMemo(() => load(p.fen), [p]);
  const all = useMemo(() => captures(pos), [pos]);
  const [phase, setPhase] = useState<Phase>('jugar');
  const [candidates, setCandidates] = useState<string[]>([]);
  /** Respuesta que se está construyendo. En un segundo intento cambia; `first` no. */
  const [answer, setAnswer] = useState<Answer>();
  const [first, setFirst] = useState<{ answer: Answer; diagnosis?: Diagnosis | undefined; reasoning?: Reasoning | undefined }>();
  const [reply, setReply] = useState<string | null>();
  const [help, setHelp] = useState(false);
  const [notice, setNotice] = useState('');
  const [dismissed, setDismissed] = useState(false);
  const [dialog, setDialog] = useState<'repaso' | 'stockfish'>();
  const [showReply, setShowReply] = useState(false);

  const side = pos.turn === 'white' ? 'blancas' : 'negras';
  const asksWhy = porque && !first;
  const show = (value: Answer) => (value === null ? NONE : san(pos, value, notation));

  /** Con palabras, dos capturas pueden decirse igual: el número las relaciona con su flecha. */
  const numbered = notation === 'palabras';
  const candidate = (uci: string, i: number) => (numbered ? `${i + 1}: ${show(uci)}` : show(uci));

  /** Primer intento: se registra una sola vez. */
  const finish = (value: Answer, reasoning?: Reasoning) => {
    const correct = isCorrect(p, value);
    const diagnosis = reasoning && diagnose(p, value, reasoning, notation);
    setFirst({ answer: value, diagnosis, reasoning });
    onAttempt({ id: p.id, correcta: correct, ayuda: help, engano: p.trampas.length > 0, ...(diagnosis ? { clase: diagnosis.clase } : {}) });
    setPhase(correct || tipo !== 'propia' ? 'resultado' : 'corregir');
  };

  const decide = (value: Answer) => {
    setNotice('');
    setAnswer(value);
    setShowReply(false);
    if (!asksWhy) {
      if (first) setPhase(isCorrect(p, value) ? 'resultado' : 'corregir');
      else finish(value);
    } else {
      setPhase(value === null ? 'razon' : 'respuesta');
    }
  };

  const onMove = (uci: string) => {
    if (!all.some((c) => c.uci === uci)) return setNotice('Aquí solo cuentan las capturas. Si ninguna conviene, usa el botón de abajo.');
    setNotice('');
    if (!asksWhy) return decide(uci);
    setCandidates((list) => (list.includes(uci) ? list : [...list, uci]));
  };

  const giveReason = (razon: Reason) => {
    finish(answer!, { candidatas: candidates, razon, ...(answer !== null && reply !== undefined ? { respuesta: reply } : {}) });
  };

  const retry = () => {
    setAnswer(undefined);
    setPhase('jugar');
  };

  const current = answer !== undefined ? outcome(p, answer, notation) : undefined;
  const afterAnswer = answer ? play(pos, answer) : pos;
  const evidence = phase === 'corregir' && current?.respuesta && isLegal(afterAnswer, current.respuesta) ? current.respuesta : undefined;

  // La respuesta del rival llega después de la captura, para que se vea como dos jugadas.
  useEffect(() => {
    if (!evidence) return;
    const timer = setTimeout(() => setShowReply(true), REPLY_DELAY);
    return () => clearTimeout(timer);
  }, [evidence, answer]);

  const failed = first !== undefined && !isCorrect(p, first.answer);
  const diagnosis = phase === 'resultado' ? first?.diagnosis : undefined;
  const solved = phase === 'resultado' && p.tipo === 'captura' && !failed;

  const board = (() => {
    if (phase === 'respuesta') return { fen: makeFen(afterAnswer.toSetup()), ultima: answer! };
    if (phase === 'corregir' && answer) {
      return evidence && showReply
        ? { fen: makeFen(play(afterAnswer, evidence).toSetup()), ultima: evidence }
        : { fen: makeFen(afterAnswer.toSetup()), ultima: answer };
    }
    if (solved) return { fen: makeFen(play(pos, p.mejor).toSetup()), ultima: p.mejor };
    return { fen: p.fen };
  })();
  const arrows = phase === 'resultado' && !solved
    ? diagnosis?.flechas ?? (p.tipo === 'captura' ? arrowsFor(pos, p.mejor.slice(2, 4)) : [])
    : asksWhy && phase === 'jugar' && candidates.length > 0
      ? candidates.map((uci, i) => ({ desde: uci.slice(0, 2), hasta: uci.slice(2, 4), papel: 'ataca' as const, ...(numbered ? { numero: i + 1 } : {}) }))
    : help && phase === 'jugar' ? [...new Set(all.map((c) => c.casilla))].flatMap((s) => arrowsFor(pos, s)) : [];

  const lines: Line[] = [];
  if (porque && candidates.length > 0) lines.push({ rotulo: 'Consideraste', texto: candidates.map(candidate).join(', ') });
  if (first && phase !== 'jugar') {
    lines.push({ rotulo: 'Tu jugada', texto: show(first.answer), correccion: failed && phase === 'resultado' ? show(p.tipo === 'nada' ? null : p.mejor) : undefined });
  } else if (answer !== undefined) {
    lines.push({ rotulo: 'Tu jugada', texto: show(answer) });
  }
  if (reply !== undefined && answer !== undefined && first?.answer !== null) {
    const base = play(pos, (first?.answer ?? answer)!);
    const real = first && failed ? p.jugadas[first.answer!]![1] : undefined;
    const text = reply === null ? 'No puede recapturar' : san(base, reply, notation);
    lines.push({ rotulo: 'Respuesta que esperas', texto: text, correccion: phase === 'resultado' && real && real !== reply ? san(base, real, notation) : undefined });
  }
  if (first?.reasoning) {
    const options = REASONS[first.answer === null ? 'ninguna' : 'captura'];
    lines.push({ rotulo: 'Tu razón', texto: options.find((r) => r.id === first.reasoning!.razon)!.texto });
  }

  const titles: Record<Phase, string> = {
    jugar: asksWhy ? '¿Qué capturas considerarías?' : first ? 'Inténtalo otra vez' : '¿Hay una captura que gane material?',
    respuesta: '¿Qué responderá el rival?',
    razon: answer === null ? '¿Por qué ninguna?' : '¿Por qué esa captura?',
    corregir: answer === null ? 'Sí hay algo gratis' : current?.gravedad === 'grave' ? 'Esa captura te cuesta mucho' : 'Hay algo mejor',
    resultado: diagnosis && !dismissed ? diagnosis.titulo : failed ? 'La solución' : 'Bien',
  };

  return (
    <>
      <Stage
        clave={`${p.id}-${phase}`}
        avance={avance}
        titulo={titles[phase]}
        tono={phase === 'corregir' ? 'mal' : phase !== 'resultado' ? undefined : failed ? 'mal' : 'bien'}
        tablero={(
          <Board
            {...board}
            orientacion={pos.turn}
            etiqueta={`Juegan ${phase === 'respuesta' ? (side === 'blancas' ? 'negras' : 'blancas') : side}`}
            flechas={arrows}
            foco={phase === 'resultado' && !solved ? diagnosis?.foco ?? (!diagnosis && p.tipo === 'captura' ? p.mejor.slice(2, 4) : undefined) : undefined}
            {...(phase === 'jugar' ? { onMove } : phase === 'respuesta' ? { onMove: (uci: string) => { setReply(uci); setPhase('razon'); } } : {})}
          />
        )}
        acciones={actions()}
        principal={
          phase === 'corregir' ? { texto: 'Intentar otra vez', accion: retry }
          : phase === 'resultado' && { texto: textoSiguiente, accion: onNext }
        }
      >
        {body()}
        <p class="aviso">{notice}</p>
        {lines.length > 0 && <Sheet titulo="Tu planilla" renglones={lines} />}
      </Stage>
      {dialog === 'repaso' && <Refresher onClose={() => setDialog(undefined)} />}
      {dialog === 'stockfish' && <Explore fen={p.fen} onClose={() => setDialog(undefined)} />}
    </>
  );

  function body() {
    if (phase === 'jugar') {
      if (asksWhy) return <p>Juegan {side}. Haz en el tablero cada captura que quieras considerar; se anota y la pieza regresa. Después elige una.</p>;
      return <p>Juegan {side}. Juega la captura en el tablero, o indica que ninguna conviene.</p>;
    }
    if (phase === 'respuesta') return <p>Ya capturaste. Mueve la pieza con la que crees que contestará el rival, o indica que no puede recapturar.</p>;
    if (phase === 'razon') return <p>Elige la razón que pensaste, aunque ahora dudes.</p>;
    if (phase === 'corregir') return <p>{current!.efecto}</p>;
    const result = outcome(p, first!.answer, notation);
    // En la práctica, el efecto ya se vio antes del segundo intento.
    const effect = !failed || tipo !== 'propia' ? result.efecto : '';
    return (
      <>
        {diagnosis && !dismissed && <p>{diagnosis.texto}</p>}
        <p>{[effect, failed ? result.solucion : ''].filter(Boolean).join(' ')}</p>
        {failed && isCorrect(p, answer!) && <p>Lo encontraste en otro intento. Solo el primero cuenta para aprobar.</p>}
        {dismissed && <p>Quité el diagnóstico. La jugada se sigue contando igual.</p>}
        {diagnosis && !dismissed && diagnosis.clase !== 'sin-clasificar' && (
          <div class="auxiliares">
            <Auxiliar icono="cerrar" onClick={() => { setDismissed(true); onDismiss(); }}>No fue eso</Auxiliar>
            {diagnosis.repasar === 'defendida' && <Auxiliar icono="leer" onClick={() => setDialog('repaso')}>Repasar piezas atacadas y defendidas</Auxiliar>}
          </div>
        )}
      </>
    );
  }

  function actions() {
    if (phase === 'jugar') {
      return (
        <>
          {asksWhy && candidates.map((uci, i) => <button type="button" class="secundario" key={uci} onClick={() => decide(uci)}>Jugar {candidate(uci, i)}</button>)}
          <button type="button" class="secundario" onClick={() => decide(null)}>{NONE}</button>
          {tipo === 'propia' && !help && <div class="auxiliares"><Auxiliar icono="pista" onClick={() => setHelp(true)}>Ver ataques y defensas (no contará como acierto propio)</Auxiliar></div>}
        </>
      );
    }
    if (phase === 'respuesta') return <button type="button" class="secundario" onClick={() => { setReply(null); setPhase('razon'); }}>No puede recapturar</button>;
    if (phase === 'razon') {
      return <Opciones lista={REASONS[answer === null ? 'ninguna' : 'captura']} onElige={(id) => giveReason(id as Reason)} />;
    }
    if (phase === 'corregir') return <div class="auxiliares"><Auxiliar icono="ver" onClick={() => setPhase('resultado')}>Ver la solución</Auxiliar></div>;
    return <div class="auxiliares"><Auxiliar icono="partidas" onClick={() => setDialog('stockfish')}>Probar esta posición contra la computadora</Auxiliar></div>;
  }
}
