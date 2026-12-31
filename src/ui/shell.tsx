import type { ComponentChildren } from 'preact';
import { TRAZOS, type NombreIcono } from './iconos.ts';

/** Decorativo: el texto de al lado siempre dice lo mismo. */
export function Icono({ nombre }: { nombre: NombreIcono }) {
  return <svg class="icono" viewBox="0 -960 960 960" aria-hidden="true" focusable="false"><path d={TRAZOS[nombre]} /></svg>;
}

const SECCIONES = [
  { id: 'inicio', texto: 'Inicio' },
  { id: 'curso', texto: 'Curso' },
  { id: 'problemas', texto: 'Problemas' },
  { id: 'estudios', texto: 'Estudios' },
  { id: 'partidas', texto: 'Partidas' },
  { id: 'ajustes', texto: 'Ajustes' },
] as const;
const RUTA = { inicio: '#/inicio', curso: '#/mapa', problemas: '#/problemas', estudios: '#/estudios', partidas: '#/partida', ajustes: '#/ajustes' } as const;
export type Seccion = (typeof SECCIONES)[number]['id'];

/** Barra de abajo en el teléfono, barra lateral en pantallas anchas. */
function Navegacion({ seccion }: { seccion: Seccion | undefined }) {
  return (
    <nav class="navegacion" aria-label="Secciones">
      <p class="nombre-app"><img src="/icono-192.png" alt="" width="36" height="36" />Maestro</p>
      {SECCIONES.map(({ id, texto }) => (
        <a key={id} href={RUTA[id]} data-seccion={id} aria-current={id === seccion ? 'page' : undefined}>
          <Icono nombre={id === seccion ? `${id}-lleno` : id} />
          <span>{texto}</span>
        </a>
      ))}
    </nav>
  );
}

interface PageProps {
  titulo: string;
  seccion?: Seccion | undefined;
  /** Página de la que cuelga esta. */
  volver?: { href: string; texto: string } | undefined;
  /** Aprovecha el ancho en escritorio. */
  ancha?: boolean;
  children: ComponentChildren;
}

/** Página de lectura con la navegación a la vista. */
export function Page({ titulo, seccion, volver, ancha, children }: PageProps) {
  return (
    <div class="marco">
      <Navegacion seccion={seccion} />
      <main class={ancha ? 'hoja ancha' : 'hoja'}>
        <header class="titular">
          {volver && <a class="volver" href={volver.href}><Icono nombre="atras" />{volver.texto}</a>}
          <h1>{titulo}</h1>
          {seccion === 'inicio' && <a class="redondo a-ajustes" href="#/ajustes" aria-label="Ajustes"><Icono nombre="ajustes" /></a>}
        </header>
        {children}
      </main>
    </div>
  );
}
