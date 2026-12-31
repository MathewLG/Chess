import '@fontsource-variable/atkinson-hyperlegible-next';
import './styles.css';
import { render } from 'preact';
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'preact/hooks';
import { lecciones } from '../lecciones/index.ts';
import { startLesson } from '../mastery/mastery.ts';
import { isOpen, logActivity } from '../mastery/plan.ts';
import { loadState, saveState } from '../storage/db.ts';
import { initialState, type AppState } from '../storage/state.ts';
import { About } from './about.tsx';
import { instala } from './actualiza.ts';
import { BlockScreen } from './block.tsx';
import { CourseLesson } from './course-lesson.tsx';
import { CourseMap } from './course-map.tsx';
import { Camino } from './camino.tsx';
import { Estudios } from './estudios.tsx';
import { Game } from './game.tsx';
import { Home } from './home.tsx';
import { HangingLesson } from './lesson.tsx';
import { Placement } from './placement.tsx';
import { Problemas } from './problemas.tsx';
import { pendingBlock, Result } from './result.tsx';
import { Settings } from './settings.tsx';
import { SkillPage } from './skill-page.tsx';
import { isInCourse, screensOf, skillOf } from './skills.ts';
import { parseRoute, SkillContext, StoreContext, useStore, withProgress, type Route } from './store.ts';

const readRoute = (): Route => parseRoute(location.hash, isInCourse);

/** Safari pinta la zona del reloj con este color; debe seguir a la apariencia elegida, no solo a la del teléfono. */
function pintaBarraDelSistema(tema: AppState['ajustes']['tema']) {
  document.querySelectorAll<HTMLMetaElement>('meta[name=theme-color]').forEach((meta) => {
    const dark = tema === 'sistema' ? meta.media.includes('dark') : tema === 'oscuro';
    meta.content = dark ? '#121614' : '#edf1ec';
  });
}

function App() {
  const [state, setState] = useState<AppState>();
  const [problem, setProblem] = useState<'leer' | 'guardar'>();
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    loadState().then(setState, () => setProblem('leer'));
    const onHash = () => {
      setRoute(readRoute());
      scrollTo({ top: 0 });
    };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  // Antes de pintar: si la app se cierra justo después de responder, la respuesta ya se envió a guardar.
  useLayoutEffect(() => {
    if (!state) return;
    document.documentElement.dataset.tema = state.ajustes.tema;
    pintaBarraDelSistema(state.ajustes.tema);
    saveState(state).then(() => setProblem(undefined), () => setProblem('guardar'));
  }, [state]);

  // Con avance que perder, se pide al navegador que no borre lo guardado cuando le falte espacio.
  const learned = state !== undefined && Object.values(state.habilidades).some((p) => p.aprobadaEl);
  useEffect(() => {
    if (learned) navigator.storage?.persist?.().catch(() => {});
  }, [learned]);

  const update = useCallback((change: (s: AppState) => AppState) => setState((s) => change(s!)), []);
  const store = useMemo(() => state && ({
    state,
    update,
    now: () => new Date(),
  }), [state]);

  if (!store) {
    if (problem !== 'leer') return <main class="aviso-pagina"><div><p role="status">Abriendo tu progreso.</p></div></main>;
    return (
      <main class="aviso-pagina"><div>
        <h1>No pude leer tu progreso</h1>
        <p>El navegador no permite guardar datos o el archivo guardado está dañado. No se borró nada. Si usas navegación privada, abre Maestro en una ventana normal.</p>
        <button type="button" class="principal" onClick={() => location.reload()}>Volver a leer el progreso</button>
        <button type="button" class="secundario" onClick={() => { setProblem(undefined); setState(initialState()); }}>Empezar de cero y reemplazar lo guardado</button>
      </div></main>
    );
  }
  return (
    <StoreContext.Provider value={store}>
      {problem === 'guardar' && <p class="alerta" role="alert">No se está guardando tu progreso. Exporta una copia desde Ajustes antes de cerrar.</p>}
      <Screen route={route} />
    </StoreContext.Provider>
  );
}

function Screen({ route }: { route: Route }) {
  if (!('skill' in route)) {
    if (route.page === 'mapa') return <CourseMap />;
    if (route.page === 'diagnostico') return <Placement />;
    if (route.page === 'partida') return <Game key={route.que} que={route.que} />;
    if (route.page === 'ajustes') return <Settings />;
    if (route.page === 'problemas') return <Problemas key={route.que} que={route.que} />;
    if (route.page === 'estudios') return <Estudios key={route.que} que={route.que} />;
    if (route.page === 'camino') return <Camino />;
    if (route.page === 'acerca') return <About />;
    return <Home />;
  }
  return (
    <SkillContext.Provider value={route.skill}>
      {route.page === 'resultado' ? <Result /> : route.page === 'habilidad' ? <SkillPage key={route.skill} /> : <Learn key={route.skill} />}
    </SkillContext.Provider>
  );
}

/** Lección, práctica, examen o repaso: lo que toque en esta habilidad. */
function Learn() {
  const { state, skill, progress, updateProgress, update, now } = useStore();
  const step = progress.paso;
  const closed = step === undefined && !isOpen(state, skillOf(skill));
  useLayoutEffect(() => {
    if (step === undefined && !closed) updateProgress(startLesson);
  }, [step, closed]);
  if (closed) return <SkillPage />;
  if (step === undefined) return null;
  const block = pendingBlock(progress, now());
  if (block) return <BlockScreen key={block} tipo={block} />;
  const screens = screensOf(skill);
  const onStep = (next: number | undefined) => update((s) => (next === undefined
    ? logActivity(withProgress(s, skill, (p) => ({ ...p, paso: 'propia' })), 'leccion', skill, now())
    : withProgress(s, skill, (p) => ({ ...p, paso: next }))));
  const leccion = lecciones.get(skill);
  if (leccion) return <CourseLesson leccion={leccion} step={step as number} onStep={onStep} final="Practicar" />;
  return <HangingLesson step={step as number} onDone={() => onStep((step as number) + 1 < screens ? (step as number) + 1 : undefined)} />;
}

// Después de la primera visita, la app abre y funciona sin conexión.
if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', instala);

render(<App />, document.getElementById('app')!);
