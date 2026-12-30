import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { arrowsFor, describePiece } from '../analysis/diagnosis.ts';
import { load } from '../rules/position.ts';
import { stage as seguridad } from './refresher-data.ts';
import { useStore } from './store.ts';
import { Board } from './board.tsx';

export interface Line {
  rotulo: string;
  texto: string;
  /** Lo correcto. Si existe, `texto` se muestra tachado. */
  correccion?: string | undefined;
}

/** Planilla: el razonamiento del usuario en renglones, con la corrección en el mismo renglón. */
export function Sheet({ titulo, renglones, children }: { titulo: string; renglones: Line[]; children?: ComponentChildren }) {
  return (
    <section class="planilla" aria-label={titulo}>
      <dl>
        {renglones.map((r, i) => (
          <div class="renglon" key={i}>
            <dt>{r.rotulo}</dt>
            <dd>
              {r.correccion === undefined ? r.texto : (
                <>
                  <del><span class="oculto">Anotaste: </span>{r.texto}</del> <ins><span class="oculto">Correcto: </span>{r.correccion}</ins>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {children}
    </section>
  );
}

interface StageProps {
  /** Dónde va el usuario: «Práctica, 3 de 6». */
  avance: string;
  titulo: string;
  tablero: ComponentChildren;
  children: ComponentChildren;
  /** Respuestas y acciones secundarias. */
  acciones?: ComponentChildren;
  /** Acción principal: queda a la vista sin desplazarse. */
  principal?: { texto: string; accion: () => void } | false | undefined;
  /** Al cambiar, el foco va al título para que el lector de pantalla anuncie la pantalla nueva. */
  clave: string;
  /** Deja más espacio al texto en pantallas chicas. */
  idea?: boolean;
}

/** Pantalla de trabajo: tablero y, junto a él, la pregunta, la planilla y las acciones. */
export function Stage({ avance, titulo, tablero, children, acciones, principal, clave, idea }: StageProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (!first.current) heading.current?.focus({ preventScroll: true });
    first.current = false;
    scrollTo({ top: 0 });
  }, [clave]);
  return (
    <main class={idea ? 'mesa mesa-idea' : 'mesa'}>
      <header class="encabezado">
        <a href="#/inicio">Inicio</a>
        <span>{avance}</span>
      </header>
      <div class="mesa-tablero">{tablero}</div>
      <h1 ref={heading} tabIndex={-1}>{titulo}</h1>
      <div class="mesa-panel">
        <div aria-live="polite">{children}</div>
        {acciones && <div class="acciones">{acciones}</div>}
        {principal && <div class="acciones fija"><button type="button" class="principal" onClick={principal.accion}>{principal.texto}</button></div>}
      </div>
    </main>
  );
}

export function Dialog({ titulo, onClose, children }: { titulo: string; onClose: () => void; children: ComponentChildren }) {
  const ref = useRef<HTMLDialogElement>(null);
  /** El contenido espera a que el diálogo tenga tamaño: el tablero lo mide para dibujar las flechas. */
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current!.showModal();
    setOpen(true);
    return () => opener?.focus();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="titulo-dialogo" onClose={onClose}>
      <header class="encabezado">
        <h2 id="titulo-dialogo">{titulo}</h2>
        <button type="button" class="secundario" onClick={() => ref.current!.close()}>Cerrar</button>
      </header>
      {open && children}
    </dialog>
  );
}

/** Contenido de la habilidad previa, tomado del currículo. */
export function Refresher({ onClose }: { onClose: () => void }) {
  const { notation } = useStore();
  return (
    <Dialog titulo={seguridad.titulo} onClose={onClose}>
      <dl class="definiciones">
        {seguridad.ensena.map((c) => (
          <div key={c.id}>
            <dt>{c.termino.charAt(0).toUpperCase() + c.termino.slice(1)}</dt>
            <dd>{c.definicion}</dd>
          </div>
        ))}
      </dl>
      <div class="pareja">
        {seguridad.ejemplos.map((e) => (
          <figure key={e.fen}>
            <Board fen={e.fen!} etiqueta="Ejemplo" foco="d5" flechas={arrowsFor(load(e.fen!), 'd5')} />
            <figcaption>{describePiece(load(e.fen!), 'd5', notation)}</figcaption>
          </figure>
        ))}
      </div>
    </Dialog>
  );
}
