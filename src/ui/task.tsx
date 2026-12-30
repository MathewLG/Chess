import { useMemo, useState } from 'preact/hooks';
import type { Attempt, BlockKind } from '../mastery/types.ts';
import { san } from '../rules/names.ts';
import { fenOf, legalMoves, loadLoose, play, playQuiet } from '../rules/position.ts';
import { FILES } from '../tareas/azar.ts';
import type { Juicio, Respuesta, Tarea, Vista } from '../tareas/types.ts';
import { Board } from './board.tsx';
import { Match } from './match.tsx';
import { Sheet, Stage, type Line } from './parts.tsx';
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
  onBack?: (() => void) | undefined;
}

type Phase = 'responder' | 'prevision' | 'razon' | 'corregir' | 'resultado';
const NONE = 'ninguna';

/** Presenta cualquier tarea: recoge la respuesta, la revisa y muestra por qué. */
export function TaskScreen({ tarea: t, tipo, avance, onAttempt, onNext, textoSiguiente, onReview, onBack }: Props) {
  const { notation } = useStore();
  const [phase, setPhase] = useState<Phase>('responder');
  const [draft, setDraft] = useState<string[]>([]);
  const [answer, setAnswer] = useState<Respuesta>();
  const [first, setFirst] = useState<Juicio>();
  const [reply, setReply] = useState<{ uci: string; bien: boolean }>();
  const [reason, setReason] = useState<string>();
  const [hint, setHint] = useState(false);
  const [notice, setNotice] = useState('');
  /** Partidas empezadas en esta tarea: cada reintento es una nueva. */
  const [games, setGames] = useState(0);
  const { fen: start, played, replay, playing } = useReplay(t.vista);
  const practice = tipo === 'propia' || tipo === 'leccion';
  const { accion } = t;

  /** Posición después de las jugadas del borrador. */
  const line = accion.tipo === 'ruta' || accion.tipo === 'linea' ? draft : [];
  const pos = useMemo(
    () => line.reduce((p, uci) => (accion.tipo === 'ruta' ? playQuiet(p, uci) : play(p, uci)), loadLoose(start)),
    [start, JSON.stringify(line)],
  );
  const judged = answer && phase !== 'responder' ? t.revisa(answer) : undefined;
  const foresight = answer && t.prevision?.(answer);

  const settle = (value: Respuesta, extra: { reason?: string; reply?: { uci: string; bien: boolean } | undefined }) => {
    const verdict = t.revisa(value);
    const reasonOk = !t.razon || extra.reason === t.razon.correcta;
    if (!first) {
      setFirst(verdict);
      const clase = !verdict.bien ? verdict.clase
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
    if (!first && t.prevision?.(value)) return setPhase('prevision');
    if (!first && t.razon) return setPhase('razon');
    settle(value, {});
  };

  const retry = () => {
    setDraft([]);
    setAnswer(undefined);
    setGames((n) => n + 1);
    setPhase('responder');
  };

  const onMove = (uci: string) => {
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
      const next = [...draft, uci];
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

  const asking = phase === 'responder' && !playing;
  const view: Vista = { ...t.vista, fen: line.length > 0 ? fenOf(pos) : start, ultima: line.at(-1) ?? played };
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
    if (t.razon) return setPhase('razon');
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
  if (reason && t.razon) {
    const textOf = (id: string) => t.razon!.opciones.find((o) => o.id === id)!.texto;
    lines.push({ rotulo: 'Tu razón', texto: textOf(reason), correccion: phase === 'resultado' && reason !== t.razon.correcta ? textOf(t.razon.correcta) : undefined });
  }

  const failed = first !== undefined && !first.bien;
  const recovered = failed && good;
  const titles: Record<Phase, string> = {
    responder: t.titulo,
    prevision: '¿Qué responderá el rival?',
    razon: t.razon?.pregunta ?? '',
    corregir: 'Todavía no',
    resultado: judged?.titulo ?? (recovered ? 'Ahora sí' : failed ? 'La solución' : reason && reason !== t.razon?.correcta ? 'Acertaste, pero no por esa razón' : 'Bien'),
  };

  return (
    <Stage
      clave={`${t.id}-${phase}`}
      avance={avance}
      titulo={titles[phase]}
      tablero={board}
      acciones={actions()}
      principal={
        phase === 'corregir' ? { texto: 'Intentar otra vez', accion: retry }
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
    if (phase === 'prevision') return <p>Tu jugada ya está en el tablero. Mueve la pieza con la que crees que contestará el rival.</p>;
    if (phase === 'razon') return <p>Elige la razón que pensaste, aunque ahora dudes.</p>;
    if (phase === 'corregir') return <p>{judged!.texto}</p>;
    const wrongReason = reason !== undefined && reason !== t.razon?.correcta;
    return (
      <>
        {!failed && <p>{judged!.texto}</p>}
        {recovered && <p>{judged!.texto}{tipo === 'propia' ? ' Solo el primer intento cuenta para aprobar.' : ''}</p>}
        {failed && !recovered && <p>{!practice ? `${judged!.texto} ` : ''}{t.solucion.texto}</p>}
        {reply && !reply.bien && foresight && <p>{foresight.explica}</p>}
        {(wrongReason || (failed && t.razon)) && <p>{t.razon!.explica}</p>}
        {failed && first.repasar && onReview && <button type="button" class="enlace" onClick={() => onReview(first.repasar!)}>Repasar la lección que explica este error</button>}
      </>
    );
  }

  function actions() {
    const extras = [];
    if (phase === 'responder' && playing) return null;
    if (phase === 'responder') {
      if (accion.tipo === 'opcion') {
        extras.push(...accion.opciones.map((o) => <button type="button" class="secundario" key={o.id} onClick={() => submit([o.id])}>{o.texto}</button>));
      }
      if (accion.tipo === 'nombre') extras.push(<SquareName key="nombre" onAnswer={(s) => submit([s])} />);
      if ('ninguna' in accion && accion.ninguna && (accion.tipo === 'todas' ? draft.length > 0 : draft.length === 0)) {
        extras.push(<button type="button" class="secundario" key="ninguna" onClick={() => submit(accion.tipo === 'todas' ? draft : [NONE])}>{accion.ninguna}</button>);
      }
      if (accion.tipo === 'ruta' && draft.length > 0) extras.push(<button type="button" class="secundario" key="otra" onClick={() => setDraft([])}>Regresar al principio</button>);
      if (t.vista.previa) extras.push(<button type="button" class="enlace" key="ver" onClick={replay}>Ver otra vez las jugadas</button>);
      if (practice && t.pista && !hint) extras.push(<button type="button" class="enlace" key="pista" onClick={() => setHint(true)}>{tipo === 'propia' ? 'Ver una pista (no contará como acierto propio)' : 'Ver una pista'}</button>);
      if (onBack) extras.push(<button type="button" class="enlace" key="atras" onClick={onBack}>Ver otra vez la explicación</button>);
    }
    if (phase === 'razon') {
      extras.push(...t.razon!.opciones.map((o) => (
        <button type="button" class="secundario" key={o.id} onClick={() => { setReason(o.id); settle(answer!, { reason: o.id, reply }); }}>{o.texto}</button>
      )));
    }
    if (phase === 'corregir') extras.push(<button type="button" class="secundario" key="solucion" onClick={() => { setAnswer(answer); setPhase('resultado'); }}>Ver la solución</button>);
    return extras.length > 0 ? <>{extras}</> : null;
  }
}

function afterMove(fen: string, answer: Respuesta): Partial<Vista> {
  const pos = loadLoose(fen);
  return legalMoves(pos).includes(answer[0]!) ? { fen: fenOf(play(pos, answer[0]!)), ultima: answer[0]!, flechas: [], foco: undefined } : {};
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

