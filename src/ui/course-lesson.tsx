import { useMemo } from 'preact/hooks';
import { construye } from '../lecciones/index.ts';
import type { Idea, Leccion } from '../lecciones/types.ts';
import { Board } from './board.tsx';
import { Stage } from './parts.tsx';
import { useStore } from './store.ts';
import { TaskScreen } from './task.tsx';
import { useReplay } from './use-replay.ts';

interface Props {
  leccion: Leccion;
  step: number;
  /** Recibe la pantalla siguiente, o `undefined` al terminar. */
  onStep: (step: number | undefined) => void;
  final: string;
}

/** Recorre las pantallas de una lección: una idea y después algo que hacer con ella. */
export function CourseLesson({ leccion, step, onStep, final }: Props) {
  const { notation } = useStore();
  const index = Math.min(step, leccion.pasos.length - 1);
  const paso = leccion.pasos[index]!;
  const last = index === leccion.pasos.length - 1;
  const next = () => onStep(last ? undefined : index + 1);
  const back = index > 0 ? () => onStep(index - 1) : undefined;
  const avance = `${paso.rotulo}, ${index + 1} de ${leccion.pasos.length}`;
  const task = useMemo(() => (paso.tipo === 'haz' ? construye(leccion, paso.tarea, notation) : undefined), [paso, notation]);
  if (task) {
    return <TaskScreen key={index} tarea={task} tipo="leccion" avance={avance} onNext={next} textoSiguiente={last ? final : 'Seguir'} onBack={back} />;
  }
  return <IdeaScreen key={index} idea={paso as Idea} avance={avance} onNext={next} onBack={back} />;
}

function IdeaScreen({ idea, avance, onNext, onBack }: { idea: Idea; avance: string; onNext: () => void; onBack: (() => void) | undefined }) {
  const { tablero } = idea;
  const { fen, played, playing, replay } = useReplay(tablero);
  const extras = (tablero.previa || onBack) && (
    <div class="enlaces">
      {tablero.previa && <button type="button" class="enlace" onClick={replay}>Ver otra vez las jugadas</button>}
      {onBack && <button type="button" class="enlace" onClick={onBack}>Regresar</button>}
    </div>
  );
  // Las flechas y marcas describen la posición final; durante las jugadas estorban.
  const still = !playing;
  return (
    <Stage
      clave={idea.titulo}
      idea
      avance={avance}
      titulo={idea.titulo}
      tablero={(
        <Board
          fen={fen}
          etiqueta={idea.titulo}
          orientacion={tablero.orientacion ?? 'white'}
          coordenadas={tablero.coordenadas}
          foco={still ? tablero.foco : undefined}
          destinos={still ? tablero.destinos : undefined}
          flechas={still ? tablero.flechas ?? [] : []}
          ultima={played ?? tablero.ultima}
        />
      )}
      acciones={extras}
      principal={{ texto: 'Seguir', accion: onNext }}
    >
      {idea.texto.map((text) => <p key={text}>{text}</p>)}
    </Stage>
  );
}
