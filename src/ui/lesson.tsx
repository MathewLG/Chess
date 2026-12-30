import { useMemo, useState } from 'preact/hooks';
import { arrowsFor, describePiece, REASONS } from '../analysis/diagnosis.ts';
import guiadaJson from '../content/guiada.json' with { type: 'json' };
import { leccion } from '../content/leccion.ts';
import { nextStep, STEPS } from '../mastery/mastery.ts';
import { shuffle } from '../mastery/pick.ts';
import type { Step } from '../mastery/types.ts';
import { rivalPieces, statusOf, type PieceStatus } from '../rules/captures.ts';
import { capitalize, markedPiece, pieceAt, pronounAt, quoted, san } from '../rules/names.ts';
import { load, play } from '../rules/position.ts';
import { makeFen } from 'chessops/fen';
import { parseSquare } from 'chessops/util';
import { Board } from './board.tsx';
import { Sheet, Stage, type Line } from './parts.tsx';
import { useStore } from './store.ts';

const TITLES: Record<Step, string> = {
  intento: 'Intento', concepto: 'Concepto', ejemplo: 'Ejemplo', contraste: 'Contraste', guiada: 'Práctica guiada', propia: 'Práctica', examen: 'Examen',
};
export const stepTitle = (step: Step) => TITLES[step];
export const stepProgress = (step: Step) => `Paso ${STEPS.indexOf(step) + 1} de ${STEPS.length}`;

const isRival = (fen: string, square: string) => rivalPieces(load(fen)).includes(square);
const after = (fen: string, ...moves: string[]) => makeFen(moves.reduce(play, load(fen)).toSetup());

/** Captura que hizo el usuario en el intento. El concepto empieza por esa pieza. */
let firstTry: string | undefined;

export function LessonStep({ step }: { step: Exclude<Step, 'propia' | 'examen'> }) {
  const { updateProgress } = useStore();
  const next = () => updateProgress(nextStep);
  if (step === 'intento') return <Try onDone={next} />;
  if (step === 'concepto') return <Idea onDone={next} />;
  if (step === 'ejemplo') return <Worked onDone={next} />;
  if (step === 'contraste') return <Contrast onDone={next} />;
  return <Guided onDone={next} />;
}

interface StepProps { onDone: () => void }

function Try({ onDone }: StepProps) {
  const { notation } = useStore();
  const { fen } = leccion.intento;
  const [move, setMove] = useState<string | null>();
  const done = move !== undefined;
  const answer = (uci: string | null) => {
    firstTry = uci && isRival(fen, uci.slice(2, 4)) ? uci : undefined;
    setMove(uci);
  };
  return (
    <Stage
      clave="intento"
      avance={stepProgress('intento')}
      titulo="¿Hay algo que puedas capturar gratis?"
      tablero={<Board fen={move ? after(fen, move) : fen} etiqueta="Juegan blancas" ultima={move ?? undefined} {...(done ? {} : { onMove: answer })} />}
      principal={done && { texto: 'Comprobar mi idea', accion: onDone }}
      acciones={!done && <button type="button" class="secundario" onClick={() => answer(null)}>No veo nada gratis</button>}
    >
      {done ? (
        <>
          <Sheet titulo="Tu intento" renglones={[{ rotulo: 'Tu idea', texto: move ? san(load(fen), move, notation) : 'Nada gratis' }]} />
          <p>Anotado. Este intento no se califica. Vamos a comprobarlo con dos preguntas.</p>
        </>
      ) : <p>Juegan blancas. Haz la captura en el tablero, como tú la veas. Todavía no te explico nada y este intento no se califica.</p>}
    </Stage>
  );
}

function Idea({ onDone }: StepProps) {
  const { notation } = useStore();
  const { fen } = leccion.intento;
  const pos = useMemo(() => load(fen), []);
  const [checked, setChecked] = useState([firstTry?.slice(2, 4) ?? 'g4']);
  const current = checked.at(-1)!;
  const [notice, setNotice] = useState('');
  const pick = (square: string) => {
    if (!isRival(fen, square)) return setNotice('Toca una pieza negra que no sea el rey.');
    setNotice('');
    setChecked((list) => [...list.filter((s) => s !== square), square]);
  };
  const compared = checked.length > 1;
  return (
    <Stage
      clave="concepto"
      avance={stepProgress('concepto')}
      titulo="¿Quién la ataca? ¿Quién la defiende?"
      tablero={<Board fen={fen} etiqueta="Toca una pieza negra para revisarla" onPick={pick} foco={current} flechas={arrowsFor(pos, current)} />}
      principal={compared && { texto: 'Ver cómo se usa', accion: onDone }}
    >
      <p>
        {compared
          ? 'Atacada y sin defensa está colgada: la capturas gratis. Con defensa, el rival recaptura, es decir, captura de vuelta ahí mismo.'
          : 'Haz estas dos preguntas con cada pieza del rival. Empecé por una; toca otra pieza negra y compárala.'}
      </p>
      <Sheet titulo="Piezas revisadas" renglones={checked.map((s) => ({ rotulo: capitalize(s === current ? markedPiece(pos, s, notation) : pieceAt(pos, s, notation)), texto: `${describePiece(pos, s, notation)}${statusOf(pos, s) === 'colgada' ? ` Está ${statusText('colgada', pronounAt(pos, s)).toLowerCase()}.` : ''}` }))} />
      <p class="aviso">{notice}</p>
    </Stage>
  );
}

function Worked({ onDone }: StepProps) {
  const { notation } = useStore();
  const { fen } = leccion.ejemplo;
  const pos = useMemo(() => load(fen), []);
  const best = 'c3d5';
  const [stop, setStop] = useState<'primera' | 'jugada' | 'razon' | 'respuesta'>('primera');
  const [move, setMove] = useState<string>();
  const [reason, setReason] = useState<string>();
  const right = move === best;
  const square = stop === 'primera' ? 'c6' : 'd5';
  const lines: Line[] = [{ rotulo: capitalize(pieceAt(pos, 'c6', notation)), texto: `${describePiece(pos, 'c6', notation)} Sigo con otra.` }];
  if (move) lines.push({ rotulo: 'Tu jugada', texto: san(pos, move, notation), correccion: stop === 'respuesta' && !right ? san(pos, best, notation) : undefined });
  if (reason) lines.push({ rotulo: 'Tu razón', texto: reason, correccion: reason === REASONS.captura[0]!.texto ? undefined : REASONS.captura[0]!.texto });
  return (
    <Stage
      clave={`ejemplo-${stop}`}
      avance={stepProgress('ejemplo')}
      titulo={{ primera: 'Recorro las piezas negras', jugada: `Sigue ${markedPiece(pos, 'd5', notation)}. ¿Qué jugarías?`, razon: '¿Por qué esa jugada?', respuesta: 'El alfil era gratis' }[stop]}
      tablero={(
        <Board
          fen={stop === 'respuesta' ? after(fen, best) : fen}
          etiqueta="Ejemplo. Juegan blancas"
          foco={stop === 'respuesta' ? undefined : square}
          ultima={stop === 'respuesta' ? best : undefined}
          {...(stop === 'jugada' ? { onMove: (uci: string) => { setMove(uci); setStop('razon'); } } : {})}
        />
      )}
      principal={
        stop === 'primera' ? { texto: 'Revisar la siguiente pieza', accion: () => setStop('jugada') }
        : stop === 'respuesta' && { texto: 'Comparar dos capturas', accion: onDone }
      }
      acciones={stop === 'razon' && REASONS.captura.map((r) => (
        <button type="button" class="secundario" key={r.id} onClick={() => { setReason(r.texto); setStop('respuesta'); }}>{r.texto}</button>
      ))}
    >
      {stop === 'primera' && <p>Empiezo por {markedPiece(pos, 'c6', notation)} y hago las dos preguntas.</p>}
      {stop === 'jugada' && <p>Haz las dos preguntas y juega en el tablero.</p>}
      {stop === 'razon' && <p>Elige la razón que pensaste antes de mover.</p>}
      {stop === 'respuesta' && <p>{describePiece(pos, 'd5', notation)} Después de {quoted(pos, best, notation)}, ninguna pieza negra puede recapturar. Esa última revisión evita sorpresas.</p>}
      <Sheet titulo="Planilla del ejemplo" renglones={lines} />
    </Stage>
  );
}

function Contrast({ onDone }: StepProps) {
  const { notation } = useStore();
  const trap = leccion.contrasteTrampa.fen;
  const free = leccion.contrasteGratis.fen;
  const [choice, setChoice] = useState<1 | 2>();
  const [picked, setPicked] = useState<string>();
  const found = picked === 'd6';
  const capture = 'e1e5';
  const pos = load(trap);

  if (choice === undefined) {
    return (
      <Stage
        clave="contraste-elegir"
        avance={stepProgress('contraste')}
        titulo="¿En cuál es una trampa capturar el caballo?"
        tablero={(
          <div class="pareja">
            <figure><Board fen={trap} etiqueta="Posición 1" /><figcaption>Posición 1</figcaption></figure>
            <figure><Board fen={free} etiqueta="Posición 2" /><figcaption>Posición 2</figcaption></figure>
          </div>
        )}
        acciones={([1, 2] as const).map((n) => <button type="button" class="secundario" key={n} onClick={() => setChoice(n)}>Posición {n}</button>)}
      >
        <p>Juegan blancas. {capitalize(pieceAt(pos, 'e1', notation))} puede capturar {pieceAt(pos, 'e5', notation)} en las dos.</p>
      </Stage>
    );
  }
  return (
    <Stage
      clave={found ? 'contraste-fin' : 'contraste-tocar'}
      avance={stepProgress('contraste')}
      titulo={found ? 'Un solo peón cambia la respuesta' : '¿Qué pieza la convierte en trampa?'}
      tablero={found
        ? <Board fen={after(trap, capture, 'd6e5')} etiqueta="Posición 1 después de la recaptura" ultima="d6e5" />
        : <Board fen={trap} etiqueta="Posición 1. Toca la pieza que cambia todo" onPick={setPicked} foco={picked} />}
      principal={found && { texto: 'Practicar con ayuda', accion: onDone }}
    >
      {found
        ? <p>Después de {quoted(pos, capture, notation)}, {notation === 'palabras' ? 'ese peón' : pieceAt(pos, 'd6', notation)} recaptura. Recibes 3 puntos por el caballo y entregas 5 por la torre. En la posición 2 nadie lo defendía.</p>
        : <p>{picked ? 'Esa pieza también está en la posición 2 o no defiende al caballo. ' : ''}Toca en la posición 1 la pieza que hace la diferencia.</p>}
      <Sheet titulo="Contraste" renglones={[
        { rotulo: 'La trampa', texto: `Posición ${choice}`, correccion: choice === 1 ? undefined : 'Posición 1' },
        ...(found ? [{ rotulo: 'La pieza', texto: notation === 'palabras' ? 'El peón que recaptura' : capitalize(pieceAt(pos, 'd6', notation)) }] : []),
      ]} />
    </Stage>
  );
}

const STATUSES: PieceStatus[] = ['colgada', 'defendida', 'sin-ataque'];
const statusText = (id: PieceStatus, pronoun: 'la' | 'lo') => ({
  'colgada': pronoun === 'la' ? 'Colgada' : 'Colgado',
  'defendida': pronoun === 'la' ? 'Atacada y defendida' : 'Atacado y defendido',
  'sin-ataque': 'Sin ataque',
}[id]);
/** Ayuda que se retira: flechas antes de contestar, después de contestar y ninguna. */
const HELP = ['antes', 'despues', 'ninguna'] as const;

function Guided({ onDone }: StepProps) {
  const { notation } = useStore();
  const positions = useMemo(() => shuffle(guiadaJson, Math.random).slice(0, HELP.length), []);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<PieceStatus[]>([]);
  const [reviewing, setReviewing] = useState(false);
  const [solved, setSolved] = useState(false);
  const [notice, setNotice] = useState('');
  const { fen, mejor } = positions[index]!;
  const pos = useMemo(() => load(fen), [fen]);
  const help = HELP[index]!;
  const pieces = useMemo(() => {
    const all = rivalPieces(pos).filter((s) => !pos.board.pawn.has(parseSquare(s)!));
    // La primera pieza presenta las flechas de los dos tipos.
    return help === 'antes' ? all.sort((a, b) => Number(statusOf(pos, b) === 'defendida') - Number(statusOf(pos, a) === 'defendida')) : all;
  }, [pos]);
  const square = pieces[reviewing ? answers.length - 1 : answers.length];
  const lines = answers.map((a, i): Line => {
    const real = statusOf(pos, pieces[i]!);
    const pronoun = pronounAt(pos, pieces[i]!);
    return { rotulo: capitalize(pieceAt(pos, pieces[i]!, notation)), texto: statusText(a, pronoun), correccion: real === a ? undefined : statusText(real, pronoun) };
  });

  const capture = (uci: string) => {
    if (uci === mejor) {
      setNotice('');
      return setSolved(true);
    }
    const target = uci.slice(2, 4);
    if (!isRival(fen, target)) return setNotice('Eso no es una captura. Busca la pieza que quedó colgada en tu planilla.');
    setNotice(`${capitalize(pieceAt(pos, target, notation))} tiene defensa: ${describePiece(pos, target, notation)} Prueba con otra captura.`);
  };
  const next = () => {
    if (index === positions.length - 1) return onDone();
    setIndex(index + 1);
    setAnswers([]);
    setReviewing(false);
    setSolved(false);
  };

  const asking = square !== undefined && !reviewing;
  const capturing = square === undefined && !reviewing;
  const showArrows = square !== undefined && (help === 'antes' || (help === 'despues' && reviewing));
  return (
    <Stage
      clave={`guiada-${index}-${answers.length}-${reviewing}-${solved}`}
      avance={`${stepProgress('guiada')}, posición ${index + 1} de ${positions.length}`}
      titulo={solved ? `${san(pos, mejor, notation)}, gratis` : capturing ? 'Ahora captura la que está colgada' : `¿Cómo está ${markedPiece(pos, square!, notation)}?`}
      tablero={(
        <Board
          fen={solved ? after(fen, mejor) : fen}
          etiqueta="Juegan blancas"
          foco={capturing ? undefined : square}
          ultima={solved ? mejor : undefined}
          flechas={showArrows ? arrowsFor(pos, square) : []}
          {...(capturing && !solved ? { onMove: capture } : {})}
        />
      )}
      principal={
        reviewing ? { texto: answers.length < pieces.length ? 'Revisar la siguiente pieza' : 'Hacer la captura', accion: () => setReviewing(false) }
        : solved && { texto: index === positions.length - 1 ? 'Practicar sin ayuda' : 'Pasar a otra posición', accion: next }
      }
      acciones={asking && (
        <div class="fila">
          {STATUSES.map((id) => (
            <button type="button" class="secundario" key={id} onClick={() => { setAnswers([...answers, id]); setReviewing(true); }}>{statusText(id, pronounAt(pos, square))}</button>
          ))}
        </div>
      )}
    >
      {asking && index === 0 && answers.length === 0 && <p>Flechas azules: quién ataca. Flechas negras: quién defiende.</p>}
      {asking && index > 0 && answers.length === 0 && <p>{help === 'despues' ? 'Contesta primero; las flechas aparecen después.' : 'Esta última va sin flechas.'}</p>}
      {reviewing && <p>{describePiece(pos, square!, notation)}</p>}
      {capturing && !solved && <p>Juega la captura en el tablero.</p>}
      {solved && <p>Nadie puede recapturar.</p>}
      <p class="aviso">{notice}</p>
      {lines.length > 0 && <Sheet titulo="Piezas negras" renglones={lines} />}
    </Stage>
  );
}
