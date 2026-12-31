import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { arrowsFor, describePiece } from '../analysis/diagnosis.ts';
import { load } from '../rules/position.ts';
import { stage as seguridad } from './refresher-data.ts';
import { Board } from './board.tsx';
import type { NombreIcono } from './iconos.ts';
import { Icono } from './shell.tsx';
import { useStore } from './store.ts';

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
  titulo: ComponentChildren;
  tablero: ComponentChildren;
  children: ComponentChildren;
  /** Respuestas y acciones secundarias. */
  acciones?: ComponentChildren;
  /** Acción principal: queda a la vista sin desplazarse. */
  principal?: { texto: string; accion: () => void } | false | undefined;
  /** Repite las jugadas que llevaron a la posición. */
  onReplay?: (() => void) | undefined;
  /** Pantalla anterior de la lección. */
  onBack?: (() => void) | undefined;
  etiquetaAtras?: string;
  /** Al cambiar, el foco va al título para que el lector de pantalla anuncie la pantalla nueva. */
  clave: string;
  /** Al cambiar, el panel vuelve arriba sin mover el foco. */
  subir?: string;
  /** Franjas de cada jugador, junto al tablero. */
  arriba?: ComponentChildren;
  abajo?: ComponentChildren;
  /** Cada quien ve sus piezas derechas, sentados frente a frente. */
  frente?: boolean;
  /** Resultado de lo que se acaba de contestar. El título siempre lo dice con palabras. */
  tono?: 'bien' | 'mal' | undefined;
}

/** Barra de arriba mientras se trabaja: salir y cuánto falta. */
export function BarraDeTrabajo({ avance }: { avance: string }) {
  const [, done, total] = /(\d+) de (\d+)/.exec(avance) ?? [];
  return (
    <header class="barra">
      <a class="redondo" href="#/inicio" aria-label="Salir al inicio"><Icono nombre="cerrar" /></a>
      <div>
        <span>{avance}</span>
        {total && <span class="avance" aria-hidden="true"><span style={{ width: `${(Number(done) / Number(total)) * 100}%` }} /></span>}
      </div>
    </header>
  );
}

/**
 * Pantalla de trabajo. El tablero mide lo mismo en todas: su tamaño sale solo de la pantalla.
 * Lo que no cabe se desplaza dentro del panel, sin mover el tablero ni la acción principal.
 */
export function Stage({ avance, titulo, tablero, children, acciones, principal, onReplay, onBack, etiquetaAtras = 'Regresar', clave, subir, tono, arriba, abajo, frente }: StageProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const [more, setMore] = useState(false);
  const measure = () => {
    const p = panel.current;
    if (p) setMore(p.scrollHeight - p.scrollTop - p.clientHeight > 8);
  };
  useLayoutEffect(() => {
    if (!first.current) heading.current?.focus({ preventScroll: true });
    first.current = false;
    panel.current!.scrollTop = 0;
    scrollTo({ top: 0 });
  }, [clave]);
  useLayoutEffect(() => { panel.current!.scrollTop = 0; }, [subir]);
  useLayoutEffect(measure);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(measure);
    observer.observe(panel.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <main class={`mesa${arriba ? ' con-jugadores' : ''}${frente ? ' frente' : ''}`}>
      <BarraDeTrabajo avance={avance} />
      {arriba}
      <div class="mesa-tablero">{tablero}</div>
      {abajo}
      <div class="mesa-lado" data-tono={tono}>
        <div class="mesa-panel" ref={panel} onScroll={measure} data-mas={more}>
          <h1 ref={heading} tabIndex={-1}>{tono && <Icono nombre={tono} />}{titulo}</h1>
          <div class="mesa-texto" aria-live="polite">{children}</div>
          {acciones && <div class="acciones">{acciones}</div>}
        </div>
        {principal && <div class="mesa-accion">{onBack && <button type="button" class="secundario regresar" aria-label={etiquetaAtras} onClick={onBack}><Icono nombre="atras" /></button>}{onReplay && <button type="button" class="secundario regresar" aria-label="Ver otra vez las jugadas" onClick={onReplay}><Icono nombre="repetir" /></button>}<button type="button" class="principal" onClick={principal.accion}>{principal.texto}</button></div>}
      </div>
    </main>
  );
}

/** Acción de apoyo, con menos peso que una respuesta. */
export function Auxiliar({ icono, onClick, children }: { icono: NombreIcono; onClick: () => void; children: ComponentChildren }) {
  return <button type="button" class="auxiliar" onClick={onClick}><Icono nombre={icono} />{children}</button>;
}

/** Respuestas posibles. Las cortas van de dos en dos para que quepan sin desplazarse. */
export function Opciones({ lista, onElige }: { lista: { id: string; texto: string }[]; onElige: (id: string) => void }) {
  const short = lista.length > 1 && lista.every((o) => o.texto.length <= 25);
  return (
    <div class={short ? 'opciones cortas' : 'opciones'}>
      {lista.map((o) => <button type="button" class="opcion" key={o.id} onClick={() => onElige(o.id)}>{o.texto}</button>)}
    </div>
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
    <dialog ref={ref} aria-labelledby="titulo-dialogo" onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current!.close(); }}>
      <div class="dialogo">
        <header>
          <h2 id="titulo-dialogo">{titulo}</h2>
          <button type="button" class="redondo" aria-label="Cerrar" onClick={() => ref.current!.close()}><Icono nombre="cerrar" /></button>
        </header>
        {open && children}
      </div>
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
