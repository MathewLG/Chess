import { useRef, useState } from 'preact/hooks';
import { exportState, importState, initialState, type AppState, type NotationSetting, type Theme } from '../storage/state.ts';
import { Message } from './block.tsx';
import { Dialog } from './parts.tsx';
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
    <Message titulo="Ajustes">
      <fieldset>
        <legend>Cómo se escriben las jugadas</legend>
        {([['curso', 'Según lo que ya aprendí'], ['es', 'Siempre con notación en español: R, D, T, A, C'], ['en', 'Siempre con notación en inglés: K, Q, R, B, N']] as [NotationSetting, string][]).map(([value, text]) => (
          <label key={value}><input type="radio" name="notacion" checked={state.ajustes.notacion === value} onChange={() => set({ notacion: value })} /> {text}</label>
        ))}
        <p>La notación es una forma corta de escribir jugadas. Se enseña al final de la primera etapa; mientras tanto, Maestro las dice con palabras.</p>
      </fieldset>
      <fieldset>
        <legend>Apariencia</legend>
        {([['sistema', 'Igual que el dispositivo'], ['claro', 'Clara'], ['oscuro', 'Oscura']] as [Theme, string][]).map(([value, text]) => (
          <label key={value}><input type="radio" name="tema" checked={state.ajustes.tema === value} onChange={() => set({ tema: value })} /> {text}</label>
        ))}
      </fieldset>

      <h2>Copia de tu progreso</h2>
      <p>Tu avance se guarda solo en este dispositivo. Safari puede borrarlo si pasas tiempo sin abrir la app.</p>
      <div class="acciones">
        <button type="button" class="secundario" onClick={download}>Exportar a un archivo JSON</button>
        <button type="button" class="secundario" onClick={() => file.current!.click()}>Importar una copia</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => read(e.currentTarget)} />
      </div>
      <p class="aviso" role="status">{notice}</p>

      <h2>Empezar de nuevo</h2>
      <div class="acciones">
        <button type="button" class="secundario" onClick={() => setIncoming({ state: { ...initialState(), ajustes: state.ajustes }, motivo: 'borrar' })}>Borrar el progreso</button>
      </div>

      {incoming && (
        <Dialog titulo={incoming.motivo === 'importar' ? 'Reemplazar tu progreso' : 'Borrar tu progreso'} onClose={() => setIncoming(undefined)}>
          <p>{incoming.motivo === 'importar' ? 'La copia sustituye todo lo que hay en este dispositivo.' : 'Se pierden las lecciones, los exámenes y los repasos de este dispositivo.'} No se puede deshacer. Si dudas, cierra y exporta una copia antes.</p>
          <button
            type="button"
            class="principal"
            onClick={() => {
              update(() => incoming.state);
              setNotice(incoming.motivo === 'importar' ? 'Copia importada.' : 'Progreso borrado.');
              setIncoming(undefined);
            }}
          >
            {incoming.motivo === 'importar' ? 'Reemplazar con la copia' : 'Borrar todo el progreso'}
          </button>
        </Dialog>
      )}
    </Message>
  );
}
