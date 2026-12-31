import { ESTUDIOS, PARTIDAS } from '../estudios/carga.ts';
import { curriculum } from '../curriculum/index.ts';
import { metaDe } from '../mastery/plan.ts';
import { TAMANOS } from '../problemas/carga.ts';
import { ARCHIVO } from '../problemas/formato.ts';
import { Icono, Page } from './shell.tsx';
import { useStore } from './store.ts';

const miles = (n: number) => n.toLocaleString('es-MX');
const PROBLEMAS = TAMANOS.reduce((a, b) => a + b, 0) * ARCHIVO;

const HAY = ESTUDIOS.length + PARTIDAS.length;
/** Metas de trabajo por tramo. Son volumen, no una promesa de nivel. */
const METAS: { nombre: string; etapas: [number, number]; problemas: number; estudios: number; partidas: number; senal: string }[] = [
  { nombre: 'Jugar sin regalar piezas', etapas: [1, 3], problemas: 300, estudios: 0, partidas: 20, senal: 'Terminas partidas sin perder piezas en una jugada y sabes dar mate con dama o con torre.' },
  { nombre: 'Ver la táctica', etapas: [4, 6], problemas: 3000, estudios: 12, partidas: 150, senal: 'Reconoces de un vistazo los golpes de dos jugadas y ganas los finales básicos contra la computadora.' },
  { nombre: 'Jugar con un plan', etapas: [7, 9], problemas: 10_000, estudios: 40, partidas: 500, senal: 'Explicas qué quiere cada bando antes de calcular, y tus aperturas salen de ideas y no de memoria.' },
  { nombre: 'Encontrar tus propios errores', etapas: [10, 11], problemas: 30_000, estudios: 80, partidas: 1500, senal: 'Revisas tus partidas sin computadora y aciertas en dónde se decidieron.' },
  { nombre: 'Competir y especializarte', etapas: [11, 11], problemas: 60_000, estudios: 200, partidas: 3000, senal: 'Preparas rivales concretos y tu nivel lo miden los torneos, no una app.' },
];
/** Nunca se piden más estudios de los publicados. */
const TRAMOS = METAS.map((t) => ({ ...t, estudios: Math.min(t.estudios, HAY) }));
/** Horas de práctica que reportaron los jugadores en el estudio de Campitelli y Gobet. */
const HORAS_MINIMAS = 3000;

export function Camino() {
  const { state } = useStore();
  const done = {
    lecciones: curriculum.filter((s) => state.habilidades[s.id]?.aprobadaEl).length,
    problemas: state.problemas?.hechos ?? 0,
    estudios: Object.values(state.estudios ?? {}).filter((e) => e.hechoEl).length,
    partidas: state.partidas?.length ?? 0,
  };
  const passed = (t: (typeof TRAMOS)[number]) => curriculum.filter((s) => s.etapa <= t.etapas[1]).every((s) => state.habilidades[s.id]?.aprobadaEl)
    && done.problemas >= t.problemas && done.estudios >= t.estudios && done.partidas >= t.partidas;
  const at = TRAMOS.findIndex((t) => !passed(t));
  const goal = metaDe(state);
  const years = HORAS_MINIMAS / (goal / 60) / 365;
  return (
    <Page titulo="El camino completo" seccion="curso" volver={{ href: '#/mapa', texto: 'Curso' }} ancha>
      <p class="entrada">Las lecciones enseñan las ideas. Llegar a jugar como un maestro pide además miles de posiciones, muchas partidas y años. Aquí está lo que hay por delante, sin adornos.</p>
      <section>
        <h2>Lo que llevas</h2>
        <dl class="grupo cuentas">
          <div><dt>Lecciones aprobadas</dt><dd>{done.lecciones} <span class="dato">de {curriculum.length}</span></dd></div>
          <div><dt>Problemas</dt><dd>{miles(done.problemas)} <span class="dato">de {miles(PROBLEMAS)}</span></dd></div>
          <div><dt>Estudios y partidas adivinadas</dt><dd>{done.estudios} <span class="dato">de {HAY}</span></dd></div>
          <div><dt>Partidas con revisión</dt><dd>{done.partidas}</dd></div>
        </dl>
      </section>
      <section>
        <h2>Cinco tramos</h2>
        <p class="nota">Las cantidades son una guía de cuánto trabajo pide cada tramo. No equivalen a ningún título ni puntuación.</p>
        <ol class="tramos-camino">
          {TRAMOS.map((t, i) => (
            <li class="grupo prosa" key={t.nombre} aria-current={i === at ? 'step' : undefined}>
              <h3>{passed(t) && <Icono nombre="bien" />}{t.nombre}{i === at && <span class="dato">Estás aquí</span>}</h3>
              <p class="dato">{i < 4 ? `Etapas ${t.etapas[0]} a ${t.etapas[1]}` : 'Después del curso'}. En total, {miles(t.problemas)} problemas{t.estudios > 0 ? `, ${t.estudios} estudios` : ''} y {miles(t.partidas)} partidas.</p>
              <p>{t.senal}</p>
            </li>
          ))}
        </ol>
      </section>
      <section>
        <h2>Cuánto tiempo toma</h2>
        <p>En un estudio con jugadores de Argentina, quien menos horas necesitó para llegar a nivel de maestro reportó unas {miles(HORAS_MINIMAS)} horas de práctica. Otros pasaron de 20,000 y no llegaron. La práctica hace falta, pero no lo explica todo.</p>
        <p>Con tu sesión de {goal} minutos al día, {miles(HORAS_MINIMAS)} horas son unos {years >= 10 ? Math.round(years) : years.toFixed(1)} años. {goal < 60 ? 'Es suficiente para jugar cada vez mejor y disfrutarlo. Para acercarte al nivel de maestro hay que aumentar el tiempo.' : 'Es un ritmo serio. Lo importante es sostenerlo.'} <a href="#/ajustes">Cambiar mis minutos por día</a></p>
        <p class="nota">Fuente: Campitelli y Gobet, <a href="https://journals.sagepub.com/doi/abs/10.1177/0963721411421922">Deliberate Practice: Necessary But Not Sufficient</a>, 2011.</p>
      </section>
      <section>
        <h2>Lo que esta app no puede darte</h2>
        <p>El título de gran maestro lo otorga la Federación Internacional de Ajedrez. Pide alcanzar 2500 puntos en su clasificación y varias actuaciones de ese nivel en torneos oficiales, contra otros maestros. Eso solo pasa en persona.</p>
        <p>Desde el tercer tramo conviene un club, torneos y, si puedes, un entrenador. Maestro sirve para lo que se trabaja a solas: aprender, calcular, estudiar y revisar.</p>
        <p class="nota">Requisitos: <a href="https://handbook.fide.com/chapter/B012023">reglamento de títulos de la FIDE</a>.</p>
      </section>
    </Page>
  );
}
