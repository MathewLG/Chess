import { useEffect, useRef, useState } from 'preact/hooks';
import { guardaCodigo, interpreta, leeCodigo } from '../analysis/texto-libre.ts';
import { dayOf } from '../mastery/mastery.ts';
import { exportState, importState, initialState, META_BASE, METAS, type AppState, type NotationSetting, type Theme } from '../storage/state.ts';
import { CONTENIDO, faltan, guardaTodo, MEGAS, puedeGuardar } from '../storage/sin-conexion.ts';
import { Dialog } from './parts.tsx';
import { Icono, Page } from './shell.tsx';
import { useStore } from './store.ts';

export function Settings() {
  const { state, update } = useStore();
  const [notice, setNotice] = useState('');
  const [incoming, setIncoming] = useState<{ state: AppState; motivo: 'importar' | 'borrar' }>();
  const file = useRef<HTMLInputElement>(null);
  const set = (change: Partial<AppState['ajustes']>) => update((s) => ({ ...s, ajustes: { ...s.ajustes, ...change } }));

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportState(state, new Date())], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `maestro-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    update((s) => ({ ...s, ultimaCopia: dayOf(new Date()) }));
    setNotice('Se generó la copia. Guárdala donde puedas encontrarla.');
  };
  const read = async (input: HTMLInputElement) => {
    const chosen = input.files?.[0];
    input.value = '';
    if (!chosen) return;
    try {
      setIncoming({ state: importState(await chosen.text()), motivo: 'importar' });
      setNotice('');
    } catch (error) {
      setNotice(`${(error as Error).message} Tu progreso no cambió. Elige un archivo exportado desde Maestro.`);
    }
  };

  return (
    <Page titulo="Ajustes" seccion="ajustes">
      <fieldset>
        <legend>Minutos por día</legend>
        <div class="segmentos">
          {METAS.map((m) => <label key={m}><input type="radio" name="meta" checked={(state.ajustes.meta ?? META_BASE) === m} onChange={() => set({ meta: m })} />{m}</label>)}
        </div>
        <p class="nota">Decide cuánto te propone la sesión de cada día. Con más tiempo entran más problemas y un estudio diario, no solo más lecciones. Conviene repartirlo: poco cada día se recuerda mejor que todo junto.</p>
      </fieldset>
      <fieldset>
        <legend>Apariencia</legend>
        <div class="segmentos">
          {([['sistema', 'Automática'], ['claro', 'Clara'], ['oscuro', 'Oscura']] as [Theme, string][]).map(([value, text]) => (
            <label key={value}><input type="radio" name="tema" checked={state.ajustes.tema === value} onChange={() => set({ tema: value })} /><span>{text}</span></label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Cómo se escriben las jugadas</legend>
        <div class="grupo">
          {([['curso', 'Según lo que ya aprendí', 'Con palabras hasta que aprendas la notación'], ['es', 'Notación en español', 'R, D, T, A, C'], ['en', 'Notación en inglés', 'K, Q, R, B, N']] as [NotationSetting, string, string][]).map(([value, text, detail]) => (
            <label class="renglon-lista" key={value}>
              <input type="radio" name="notacion" checked={state.ajustes.notacion === value} onChange={() => set({ notacion: value })} />
              <span class="crece"><strong>{text}</strong><span class="dato">{detail}</span></span>
            </label>
          ))}
        </div>
        <p class="nota">La notación es una forma corta de escribir jugadas. Se enseña al final de la primera etapa.</p>
      </fieldset>

      {interpreta && (
        <>
          <h2>Interpretar lo que escribes</h2>
          <p>Lo que escribas como razón se envía a tu servidor y a un modelo de IA, que solo indica a qué opción se parece. No se envía tu progreso.</p>
          <label for="codigo-ia">Código de acceso</label>
          <input id="codigo-ia" type="password" autocomplete="off" defaultValue={leeCodigo()} onChange={(e) => { guardaCodigo(e.currentTarget.value.trim()); setNotice('Código guardado en este dispositivo.'); }} />
        </>
      )}

      <section>
        <h2>Tu progreso</h2>
        <div class="grupo">
          <button type="button" class="renglon-lista" onClick={download}><Icono nombre="bajar" /><span class="crece">Exportar a un archivo</span></button>
          <button type="button" class="renglon-lista" onClick={() => file.current!.click()}><Icono nombre="subir" /><span class="crece">Importar una copia</span></button>
          <button type="button" class="renglon-lista" onClick={() => setIncoming({ state: { ...initialState(), ajustes: state.ajustes }, motivo: 'borrar' })}><Icono nombre="borrar" /><span class="crece">Borrar el progreso</span></button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => read(e.currentTarget)} />
        <p class="aviso" role="status">{notice}</p>
        <p class="nota">Tu avance se guarda solo en este dispositivo. Safari puede borrarlo si pasas tiempo sin abrir la app.</p>
      </section>

      <SinConexion />

      <a class="grupo renglon-lista" href="#/acerca"><Icono nombre="info" /><span class="crece">Acerca de</span><Icono nombre="adelante" /></a>

      {incoming && (
        <Dialog titulo={incoming.motivo === 'importar' ? 'Reemplazar tu progreso' : 'Borrar tu progreso'} onClose={() => setIncoming(undefined)}>
          <p>{incoming.motivo === 'importar' ? 'La copia sustituye todo lo que hay en este dispositivo.' : 'Se pierden las lecciones, los exámenes y los repasos de este dispositivo.'} No se puede deshacer. Si dudas, cierra y exporta una copia antes.</p>
          <button
            type="button"
            class="principal"
            onClick={() => {
              update(() => (incoming.motivo === 'importar' ? { ...incoming.state, ultimaCopia: dayOf(new Date()) } : incoming.state));
              setNotice(incoming.motivo === 'importar' ? 'Copia importada.' : 'Progreso borrado.');
              setIncoming(undefined);
            }}
          >
            {incoming.motivo === 'importar' ? 'Reemplazar con la copia' : 'Borrar todo el progreso'}
          </button>
        </Dialog>
      )}
    </Page>
  );
}

/** Descarga los problemas y los estudios para usarlos sin internet. */
function SinConexion() {
  const [hechos, setHechos] = useState<number>();
  const [notice, setNotice] = useState('');
  const job = useRef<AbortController>(undefined);
  const [working, setWorking] = useState(false);
  useEffect(() => {
    faltan().then((list) => setHechos(CONTENIDO.length - list.length)).catch(() => setHechos(0));
    return () => job.current?.abort();
  }, []);
  const start = async () => {
    if (!puedeGuardar()) return setNotice('La app todavía se está instalando en este navegador. Ciérrala, ábrela otra vez con internet e inténtalo de nuevo.');
    const control = new AbortController();
    job.current = control;
    setWorking(true);
    setNotice('');
    try {
      await guardaTodo(setHechos, control.signal);
      if (!control.signal.aborted) setNotice('Listo. Ya puedes usar todo sin internet.');
    } catch {
      if (!control.signal.aborted) setNotice('Se cortó la descarga. Revisa tu conexión y continúa: lo que ya bajó se conserva.');
    }
    setWorking(false);
  };
  const complete = hechos === CONTENIDO.length;
  return (
    <section>
      <h2>Usar sin internet</h2>
      <p>Las lecciones y las partidas ya funcionan sin conexión. Los problemas y los estudios se guardan conforme los abres, o puedes bajarlos todos de una vez.</p>
      {working
        ? <><progress max={CONTENIDO.length} value={hechos ?? 0} aria-label="Avance de la descarga" /><button type="button" onClick={() => { job.current?.abort(); setNotice('Descarga detenida. Puedes continuar cuando quieras.'); }}>Detener la descarga</button></>
        : <div class="grupo"><button type="button" class="renglon-lista" disabled={complete} onClick={start}><Icono nombre="bajar" /><span class="crece">{complete ? 'Todo está descargado' : hechos ? 'Continuar la descarga' : 'Descargar problemas y estudios'}<span class="dato">Unos {MEGAS} MB</span></span></button></div>}
      <p class="aviso" role="status">{notice}</p>
    </section>
  );
}
