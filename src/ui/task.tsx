import { useMemo, useState } from 'preact/hooks';
import { interpreta, MAX_TEXTO } from '../analysis/texto-libre.ts';
import type { Attempt, BlockKind } from '../mastery/types.ts';
import { san } from '../rules/names.ts';
import { fenOf, legalMoves, loadLoose, passTurn, play, playQuiet } from '../rules/position.ts';
import { FILES } from '../tareas/azar.ts';
import type { Diagnostico, Juicio, Razon, Respuesta, Tarea, Vista } from '../tareas/types.ts';
import { Board } from './board.tsx';
import { Match } from './match.tsx';
import { Auxiliar, Opciones, Sheet, Stage, type Line } from './parts.tsx';
import { useStore } from './store.ts';
import { useReplay } from './use-replay.ts';

interface Props {
  tarea: Tarea;
  /** `leccion`: guiada, sin calificación. */
  tipo: BlockKind | 'leccion';
  avance: string;
  onAttempt?: (attempt: Omit<Attempt, 'nueva'>) => void;
  onNext: () => void;
  textoSiguiente: string;
  /** Abre la lección de una habilidad anterior. */
  onReview?: ((skill: string) => void) | undefined;
  /** Quien jugó dice que el diagnóstico no corresponde a lo que pensó. */
  onDismiss?: (() => void) | undefined;
  onBack?: (() => void) | undefined;
  /** Permite decir que no se sabe, sin adivinar. */
  onSkip?: () => void;
  /** Acción de apoyo que se ofrece junto con el resultado. */
  extra?: preact.ComponentChildren;
}

type Phase = 'candidatas' | 'elegir' | 'responder' | 'prevision' | 'razon' | 'corregir' | 'resultado';
const NONE = 'ninguna';

/** Presenta cualquier tarea: recoge la respuesta, la revisa y muestra por qué. */
export function TaskScreen({ tarea: t, tipo, avance, onAttempt, onNext, textoSiguiente, onReview, onDismiss, onBack, onSkip, extra }: Props) {
  const { notation } = useStore();
  const [phase, setPhase] = useState<Phase>(t.candidatas ? 'candidatas' : 'responder');
  /** Candidatas anotadas antes de decidir. */
  const [notes, setNotes] = useState<string[]>([]);
  const [draft, setDraft] = useState<string[]>([]);
  const [answer, setAnswer] = useState<Respuesta>();
  const [first, setFirst] = useState<Juicio>();
  const [reply, setReply] = useState<{ uci: string; bien: boolean }>();
  const [reason, setReason] = useState<string>();
  const [hint, setHint] = useState(false);
  const [notice, setNotice] = useState('');
  /** Partidas empezadas en esta tarea: cada reintento es una nueva. */
  const [games, setGames] = useState(0);
  const [diagnosis, setDiagnosis] = useState<Diagnostico>();
  const [dismissed, setDismissed] = useState(false);
  const { fen: shown, played, replay, playing } = useReplay(t.vista);
  const start = useMemo(() => (t.vista.pasa && !playing ? fenOf(passTurn(loadLoose(shown))) : shown), [shown, playing]);
  const practice = tipo === 'propia' || tipo === 'leccion';
  const { accion } = t;

  /** Posición después de las jugadas del borrador. */
  const line = accion.tipo === 'ruta' || accion.tipo === 'linea' ? draft : [];
  const pos = useMemo(
    () => line.reduce((p, uci) => (accion.tipo === 'ruta' ? playQuiet(p, uci) : play(p, uci)), loadLoose(start)),
    [start, JSON.stringify(line)],
  );
  // Antes de terminar no se juzga: en una línea, la respuesta todavía está a medias.
  const judged = answer && (phase === 'corregir' || phase === 'resultado') ? t.revisa(answer) : undefined;
  const foresight = answer && t.prevision?.(answer);
  const why = answer && (typeof t.razon === 'function' ? t.razon(answer) : t.razon);

  const settle = (value: Respuesta, extra: { reason?: string; reply?: { uci: string; bien: boolean } | undefined }) => {
    const verdict = t.revisa(value);
    const asked = typeof t.razon === 'function' ? t.razon(value) : t.razon;
    const reasonOk = !asked || extra.reason === asked.correcta;
    if (!first) {
      setFirst(verdict);
      const found = t.diagnostica?.(value, { candidatas: notes, respuesta: extra.reply?.uci });
      setDiagnosis(found);
      const clase = found ? found.clase : !verdict.bien ? verdict.clase
        : extra.reply && !extra.reply.bien ? 'calculo-incompleto' as const
        : !reasonOk ? 'concepto-faltante' as const : undefined;
      onAttempt?.({
        id: t.id,
        correcta: verdict.bien && reasonOk,
        ayuda: hint,
        engano: t.engano ?? false,
        ...(extra.reply?.bien ? { prevista: true as const } : {}),
        ...(clase ? { clase } : {}),
      });
    }
    setPhase(verdict.bien || !practice ? 'resultado' : 'corregir');
  };

  const submit = (value: Respuesta) => {
    setNotice('');
    setAnswer(value);
    if (!first && !reply && t.prevision?.(value)) return setPhase('prevision');
    if (!first && (typeof t.razon === 'function' ? t.razon(value) : t.razon)) return setPhase('razon');
    settle(value, { reply });
  };

  const retry = () => {
    setDraft([]);
    setAnswer(undefined);
    setGames((n) => n + 1);
    setPhase('responder');
  };

  const onMove = (uci: string) => {
    if (phase === 'candidatas') {
      setNotice(notes.includes(uci) ? 'Esa ya está anotada.' : '');
      return setNotes(notes.includes(uci) ? notes : [...notes, uci]);
    }
    if (accion.tipo === 'jugada') return submit([uci]);
    if (accion.tipo === 'todas') {
      if (draft.includes(uci)) return setNotice('Esa ya la encontraste.');
      setNotice('');
      return setDraft([...draft, uci]);
    }
    if (accion.tipo === 'ruta') {
      const next = [...draft, uci];
      setDraft(next);
      if (accion.llego(next) || next.length >= accion.jugadas) submit(next);
      return;
    }
    if (accion.tipo === 'linea') {
      // Antes de ver la respuesta del rival, se anticipa.
      if (draft.length === 0 && !first && !reply && t.prevision?.([uci])) {
        setAnswer([uci]);
        return setPhase('prevision');
      }
      advance([...draft, uci]);
    }
  };
  const advance = (next: string[]) => {
    if (accion.tipo === 'linea') {
      const answerOf = accion.responde(next);
      if (answerOf === null) {
        setDraft(next);
        return submit(next);
      }
      setDraft([...next, answerOf]);
    }
  };
  const onPick = (square: string) => {
    if (accion.tipo !== 'casillas') return;
    if (!accion.varias) return submit([square]);
    setDraft(draft.includes(square) ? draft.filter((s) => s !== square) : [...draft, square]);
  };

  if (accion.tipo === 'partida' && phase === 'responder') {
    return <Match key={games} clave={`${tipo}:${t.id}`} fen={start} meta={accion.meta} titulo={t.titulo} texto={t.texto} avance={avance} onEnd={(won) => submit([won ? 'ganada' : 'no-ganada'])} />;
  }

  const asking = (phase === 'responder' || phase === 'candidatas') && !playing;
  const view: Vista = { ...t.vista, fen: line.length > 0 ? fenOf(pos) : start, ultima: line.at(-1) ?? played };
  if (phase === 'candidatas' || phase === 'elegir') view.flechas = notes.map((u, i) => ({ desde: u.slice(0, 2), hasta: u.slice(2, 4), papel: 'ataca' as const, numero: i + 1 }));
  if (phase === 'prevision') Object.assign(view, afterMove(start, answer!));
  const good = judged?.bien === true;
  if (phase === 'corregir' || (phase === 'resultado' && good)) {
    if (accion.tipo === 'jugada') Object.assign(view, afterMove(start, answer!));
    Object.assign(view, judged!.vista);
  } else if (phase === 'resultado') Object.assign(view, { fen: start, ultima: undefined }, t.solucion.vista);
  const chosen = accion.tipo === 'casillas' ? (phase === 'responder' ? draft : answer ?? []) : [];

  const board = (
    <Board
      fen={view.fen}
      etiqueta={t.titulo}
      orientacion={view.orientacion ?? 'white'}
      coordenadas={view.coordenadas}
      foco={view.foco}
      destinos={view.destinos}
      flechas={view.flechas ?? []}
      ultima={view.ultima}
      ocultaJaque={view.ocultaJaque && phase === 'responder'}
      ocultaDestinos={accion.tipo === 'todas'}
      marcas={phase === 'resultado' && !good ? [] : chosen}
      sobran={phase === 'corregir' ? judged?.sobran : undefined}
      quieto={accion.tipo === 'ruta' && phase === 'responder'}
      {...(asking && accion.tipo === 'casillas' ? { onPick } : {})}
      {...(asking && ['jugada', 'ruta', 'todas', 'linea'].includes(accion.tipo) ? { onMove } : {})}
      {...(phase === 'prevision' ? { onMove: (uci: string) => foresee(uci) } : {})}
    />
  );

  const foresee = (uci: string) => {
    const value = { uci, bien: foresight!.correctas.includes(uci) };
    setReply(value);
    if (accion.tipo === 'linea') {
      setPhase('responder');
      return advance(answer!);
    }
    if (why) return setPhase('razon');
    settle(answer!, { reply: value });
  };

  const lines: Line[] = [];
  const before = loadLoose(start);
  const describe = (r: Respuesta): string | undefined => {
    if (r[0] === NONE) return 'ninguna' in accion ? accion.ninguna : undefined;
    if (accion.tipo === 'jugada') return san(before, r[0]!, notation);
    if (accion.tipo === 'opcion') return accion.opciones.find((o) => o.id === r[0])?.texto;
    if (accion.tipo === 'nombre') return r[0];
    return undefined;
  };
  if (accion.tipo === 'todas' && draft.length > 0) lines.push(...draft.map((uci, i) => ({ rotulo: `Salida ${i + 1}`, texto: `${san(before, uci, notation)}` })));
  const said = answer && describe(answer);
  if (said && (phase === 'razon' || phase === 'prevision' || reason || reply)) lines.push({ rotulo: 'Tu jugada', texto: said });
  if (reply && answer) {
    const after = play(before, answer[0]!);
    lines.push({ rotulo: 'Respuesta que esperas', texto: san(after, reply.uci, notation), correccion: phase === 'resultado' && !reply.bien && foresight?.correctas[0] ? san(after, foresight.correctas[0], notation) : undefined });
  }
  if (reason && why) {
    const textOf = (id: string) => why.opciones.find((o) => o.id === id)!.texto;
    lines.push({ rotulo: 'Tu razón', texto: textOf(reason), correccion: phase === 'resultado' && reason !== why.correcta ? textOf(why.correcta) : undefined });
  }

  const failed = first !== undefined && !first.bien;
  const recovered = failed && good;
  const titles: Record<Phase, string> = {
    candidatas: t.titulo,
    elegir: '¿Cuál juegas?',
    responder: t.titulo,
    prevision: '¿Qué responderá el rival?',
    razon: why?.pregunta ?? '',
    corregir: 'Todavía no',
    resultado: judged?.titulo ?? (recovered ? 'Ahora sí' : failed ? 'La solución' : reason && reason !== why?.correcta ? (accion.tipo === 'opcion' ? 'La respuesta sí, la razón no' : 'Acertaste, pero no por esa razón') : 'Bien'),
  };

  return (
    <Stage
      clave={`${t.id}-${phase}`}
      avance={avance}
      titulo={titles[phase]}
      tono={phase === 'corregir' ? 'mal' : phase !== 'resultado' ? undefined : failed && !recovered ? 'mal' : 'bien'}
      tablero={board}
      acciones={actions()}
      principal={
        phase === 'candidatas' ? notes.length > 1 && !playing && { texto: 'Decidir entre estas', accion: () => { setNotice(''); setPhase('elegir'); } }
        : phase === 'corregir' ? { texto: 'Intentar otra vez', accion: retry }
        : phase === 'resultado' ? { texto: textoSiguiente, accion: onNext }
        : asking && accion.tipo === 'casillas' && accion.varias && draft.length > 0 && { texto: 'Comprobar', accion: () => submit(draft) }
      }
    >
      {body()}
      <p class="aviso">{notice}</p>
      {lines.length > 0 && <Sheet titulo="Tu planilla" renglones={lines} />}
    </Stage>
  );

  function body() {
    if (phase === 'responder') {
      const left = accion.tipo === 'ruta' ? ` Llevas ${draft.length} de ${accion.jugadas}.` : '';
      return <><p>{t.texto}{left}</p>{hint && <p>{t.pista}</p>}</>;
    }
    if (phase === 'candidatas') return <><p>{t.texto}</p><p>Anota dos o tres candidatas moviendo la pieza en el tablero. Todavía no es tu jugada. Llevas {notes.length}.</p>{hint && <p>{t.pista}</p>}</>;
    if (phase === 'elegir') return <p>Imagina cada una hasta la respuesta más molesta del rival y elige.</p>;
    if (phase === 'prevision') return <p>Tu jugada ya está en el tablero. Mueve la pieza con la que crees que contestará el rival.</p>;
    if (phase === 'razon') return <p>Contesta con lo que pensaste al jugar, aunque ahora dudes.</p>;
    if (phase === 'corregir') return <p>{judged!.texto}</p>;
    const wrongReason = reason !== undefined && reason !== why?.correcta;
    return (
      <>
        {!failed && <p>{judged!.texto}</p>}
        {recovered && <p>{judged!.texto}{tipo === 'propia' ? ' Solo el primer intento cuenta para aprobar.' : ''}</p>}
        {failed && !recovered && <p>{!practice ? `${judged!.texto} ` : ''}{t.solucion.texto}</p>}
        {reply && !reply.bien && foresight && <p>{foresight.explica}</p>}
        {(wrongReason || (failed && why)) && <p>{why!.explica}</p>}
        {diagnosis && !dismissed && <section class="diagnostico"><h2>{diagnosis.titulo}</h2><p>{diagnosis.texto}</p></section>}
        {dismissed && <p>Quité el diagnóstico. La jugada se sigue contando igual.</p>}
      </>
    );
  }

  function actions() {
    if (playing) return null;
    const answers = [];
    const extras = [];
    const hintText = tipo === 'propia' ? 'Ver una pista (no contará como acierto propio)' : 'Ver una pista';
    if (phase === 'elegir') {
      answers.push(<Opciones key="candidatas" lista={notes.map((u, i) => ({ id: u, texto: `${i + 1}. ${san(before, u, notation)}` }))} onElige={(u) => submit([u])} />);
      extras.push(<Auxiliar icono="regresar" key="mas" onClick={() => setPhase('candidatas')}>Anotar otra candidata</Auxiliar>);
    }
    if (phase === 'candidatas' && t.vista.previa) extras.push(<Auxiliar icono="repetir" key="ver" onClick={replay}>Ver otra vez la última jugada</Auxiliar>);
    if (phase === 'candidatas' && practice && t.pista && !hint) extras.push(<Auxiliar icono="pista" key="pista" onClick={() => setHint(true)}>{hintText}</Auxiliar>);
    if (phase === 'responder') {
      if (accion.tipo === 'opcion') answers.push(<Opciones key="opciones" lista={accion.opciones} onElige={(id) => submit([id])} />);
      if (accion.tipo === 'nombre') answers.push(<SquareName key="nombre" onAnswer={(s) => submit([s])} />);
      if ('ninguna' in accion && accion.ninguna && (accion.tipo === 'todas' ? draft.length > 0 : draft.length === 0)) {
        answers.push(<button type="button" class="secundario" key="ninguna" onClick={() => submit(accion.tipo === 'todas' ? draft : [NONE])}>{accion.ninguna}</button>);
      }
      if (accion.tipo === 'ruta' && draft.length > 0) extras.push(<Auxiliar icono="regresar" key="otra" onClick={() => setDraft([])}>Regresar al principio</Auxiliar>);
      if (t.vista.previa) extras.push(<Auxiliar icono="repetir" key="ver" onClick={replay}>Ver otra vez las jugadas</Auxiliar>);
      if (practice && t.pista && !hint) extras.push(<Auxiliar icono="pista" key="pista" onClick={() => setHint(true)}>{hintText}</Auxiliar>);
      if (onSkip) extras.push(<Auxiliar icono="duda" key="no-se" onClick={onSkip}>No lo sé</Auxiliar>);
      if (onBack) extras.push(<Auxiliar icono="leer" key="atras" onClick={onBack}>Ver otra vez la explicación</Auxiliar>);
    }
    if (phase === 'razon') {
      answers.push(<Opciones key="razones" lista={why!.opciones} onElige={(id) => { setReason(id); settle(answer!, { reason: id, reply }); }} />);
      if (interpreta) answers.push(<OwnWords key="texto" razon={why!} />);
    }
    if (phase === 'corregir') extras.push(<Auxiliar icono="ver" key="solucion" onClick={() => { setAnswer(answer); setPhase('resultado'); }}>Ver la solución</Auxiliar>);
    if (phase === 'resultado') {
      if (extra) extras.push(extra);
      if (diagnosis && !dismissed) extras.push(<Auxiliar icono="cerrar" key="no" onClick={() => { setDismissed(true); onDismiss?.(); }}>No fue eso</Auxiliar>);
      const review = diagnosis ? (dismissed ? undefined : diagnosis.repasar) : failed ? first.repasar : undefined;
      if (review && onReview) extras.push(<Auxiliar icono="leer" key="repasar" onClick={() => onReview(review)}>Repasar la lección que explica este error</Auxiliar>);
    }
    if (answers.length + extras.length === 0) return null;
    return <>{answers}{extras.length > 0 && <div class="auxiliares">{extras}</div>}</>;
  }
}

function afterMove(fen: string, answer: Respuesta): Partial<Vista> {
  const pos = loadLoose(fen);
  return legalMoves(pos).includes(answer[0]!) ? { fen: fenOf(play(pos, answer[0]!)), ultima: answer[0]!, flechas: [], foco: undefined } : {};
}

/** Opcional y apagado: un modelo sugiere a qué opción se parece lo escrito. La elección sigue siendo de quien estudia. */
function OwnWords({ razon }: { razon: Razon }) {
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const ask = async (event: Event) => {
    event.preventDefault();
    setBusy(true);
    setResult('Leyendo tu razón.');
    try {
      const id = await interpreta!(razon, text);
      const found = razon.opciones.find((o) => o.id === id);
      setResult(found ? `Lo que escribiste se parece a «${found.texto}». Si es eso, elígela.` : 'No se parece a ninguna opción. Elige la más cercana a lo que pensaste.');
    } catch (error) {
      setResult((error as Error).message);
    }
    setBusy(false);
  };
  return (
    <form class="acciones" onSubmit={ask}>
      <label for="razon-libre">O escríbela con tus palabras</label>
      <textarea id="razon-libre" rows={2} maxLength={MAX_TEXTO} value={text} onInput={(e) => setText(e.currentTarget.value)} />
      <button type="submit" class="secundario" disabled={busy || text.trim() === ''}>Comparar con las opciones</button>
      <p class="aviso" role="status">{result}</p>
    </form>
  );
}

/** Dos renglones de botones: primero la letra, después el número. */
function SquareName({ onAnswer }: { onAnswer: (square: string) => void }) {
  const [letter, setLetter] = useState<string>();
  return (
    <>
      <div class="teclas" role="group" aria-label="Letra de la columna">
        {[...FILES].map((f) => <button type="button" class="secundario" key={f} aria-pressed={letter === f} onClick={() => setLetter(f)}>{f}</button>)}
      </div>
      <div class="teclas" role="group" aria-label="Número de la fila">
        {[...'12345678'].map((n) => <button type="button" class="secundario" key={n} disabled={!letter} onClick={() => onAnswer(`${letter}${n}`)}>{n}</button>)}
      </div>
    </>
  );
}

