import '@fontsource-variable/atkinson-hyperlegible-next';
import './styles.css';
import { render } from 'preact';
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'preact/hooks';
import { loadState, saveState } from '../storage/db.ts';
import { initialState, type AppState } from '../storage/state.ts';
import { About } from './about.tsx';
import { Basics } from './basics.tsx';
import { BlockScreen } from './block.tsx';
import { Home, pendingBlock, Result } from './home.tsx';
import { LessonStep } from './lesson.tsx';
import { Settings } from './settings.tsx';
import { ROUTES, StoreContext, useStore, type Route } from './store.ts';

const readRoute = (): Route => ROUTES.find((r) => location.hash === `#/${r}`) ?? 'inicio';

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
    saveState(state).then(() => setProblem(undefined), () => setProblem('guardar'));
  }, [state]);

  const update = useCallback((change: (s: AppState) => AppState) => setState((s) => change(s!)), []);
  const store = useMemo(() => state && ({
    state,
    update,
    now: () => {
      const date = new Date();
      date.setDate(date.getDate() + state.diasAdelantados);
      return date;
    },
  }), [state]);

  if (!store) {
    if (problem !== 'leer') return <main class="hoja"><p role="status">Abriendo tu progreso.</p></main>;
    return (
      <main class="hoja">
        <h1>No pude leer tu progreso</h1>
        <p>El navegador no permite guardar datos o el archivo guardado está dañado. No se borró nada. Si usas navegación privada, abre Maestro en una ventana normal.</p>
        <button type="button" class="principal" onClick={() => location.reload()}>Volver a leer el progreso</button>
        <button type="button" class="secundario" onClick={() => { setProblem(undefined); setState(initialState()); }}>Empezar de cero y reemplazar lo guardado</button>
      </main>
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
  const { progress, now } = useStore();
  if (route === 'ajustes') return <Settings />;
  if (route === 'acerca') return <About />;
  if (route === 'bases') return <Basics />;
  if (route === 'resultado') return <Result />;
  if (route === 'inicio' || !progress.paso) return <Home />;
  const block = pendingBlock(progress, now());
  if (block) return <BlockScreen key={block} tipo={block} />;
  return <LessonStep step={progress.paso as Exclude<typeof progress.paso, 'propia' | 'examen'>} />;
}

render(<App />, document.getElementById('app')!);
