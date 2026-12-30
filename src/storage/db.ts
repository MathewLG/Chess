import { openDB, type IDBPDatabase } from 'idb';
import { initialState, isState, upgrade, type AppState } from './state.ts';

const NAME = 'maestro';
const STORE = 'estado';
const KEY = 'actual';

let connection: Promise<IDBPDatabase> | undefined;
const db = () => (connection ??= openDB(NAME, 1, { upgrade: (d) => void d.createObjectStore(STORE) }).catch((error) => {
  connection = undefined;
  throw error;
}));

/** Lanza un error si hay datos guardados que no se pueden leer, para no sobrescribirlos. */
export async function loadState(): Promise<AppState> {
  const raw: unknown = await (await db()).get(STORE, KEY);
  const saved = upgrade(raw);
  if (raw === undefined) return initialState();
  if (!isState(saved)) throw new Error('El progreso guardado no se puede leer.');
  return saved;
}

let queue: Promise<unknown> = Promise.resolve();
/** Las escrituras se hacen en orden; la última siempre gana. */
export function saveState(state: AppState): Promise<void> {
  const result = queue.catch(() => {}).then(async () => void (await (await db()).put(STORE, state, KEY)));
  queue = result;
  return result;
}
