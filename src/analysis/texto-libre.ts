/**
 * Interfaz opcional para que un modelo lea la razón escrita con palabras propias. Viene apagada.
 * El modelo solo elige cuál de las razones de la lista se parece más a lo escrito: no opina sobre la
 * posición, y quien estudia confirma la elección. La verdad la siguen poniendo las reglas y Stockfish.
 */
import type { Razon } from '../tareas/types.ts';

export const MAX_TEXTO = 400;

export interface PeticionRazon {
  pregunta: string;
  opciones: { id: string; texto: string }[];
  texto: string;
}

/** Devuelve la opción que más se parece, o `undefined` si ninguna corresponde. */
export type Interpreta = (razon: Pick<Razon, 'pregunta' | 'opciones'>, texto: string) => Promise<string | undefined>;

const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim() !== '' && v.length <= max;

/** Revisa una petición que llega al servidor. */
export function esPeticion(v: unknown): v is PeticionRazon {
  if (typeof v !== 'object' || v === null) return false;
  const { pregunta, opciones, texto } = v as Record<string, unknown>;
  return isText(pregunta, 200) && isText(texto, MAX_TEXTO) && Array.isArray(opciones) && opciones.length > 1 && opciones.length <= 8
    && opciones.every((o) => typeof o === 'object' && o !== null && /^[\w-]{1,40}$/.test(o.id) && isText(o.texto, 200))
    && new Set(opciones.map((o) => o.id)).size === opciones.length;
}

/** Cliente del servidor propio. La clave de la IA nunca llega al navegador. */
export const porServidor = (codigo: () => string, pide: typeof fetch = fetch): Interpreta => async ({ pregunta, opciones }, texto) => {
  const response = await pide('/api/razon', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${codigo()}` },
    body: JSON.stringify({ pregunta, opciones: opciones.map(({ id, texto: t }) => ({ id, texto: t })), texto } satisfies PeticionRazon),
  });
  if (!response.ok) throw new Error(response.status === 401 ? 'El código de acceso no es correcto. Cámbialo en Ajustes.' : 'No pude interpretar tu texto. Elige una de las opciones.');
  const { opcion } = await response.json() as { opcion?: unknown };
  return opciones.find((o) => o.id === opcion)?.id;
};

const CODE_KEY = 'maestro-codigo-ia';
export const leeCodigo = () => localStorage.getItem(CODE_KEY) ?? '';
export const guardaCodigo = (code: string) => localStorage.setItem(CODE_KEY, code);

/** Solo existe si la app se construyó con `VITE_TEXTO_LIBRE=si`. */
export const interpreta: Interpreta | undefined = import.meta.env?.VITE_TEXTO_LIBRE === 'si' ? porServidor(leeCodigo) : undefined;
