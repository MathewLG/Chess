/**
 * Modo «agrega» de los importadores: con `AGREGA=40` buscan hasta 40 posiciones más por grupo y las ponen al final.
 *
 * El orden importa. Cada lección reparte sus posiciones entre práctica y examen según el lugar que ocupan en la lista:
 * intercalar una nueva movería al examen posiciones que alguien ya practicó.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { Chess } from 'chessops/chess';
import { posicionDe } from '../src/content/reales.ts';
import type { Real } from '../src/content/types.ts';
import { fenOf } from '../src/rules/position.ts';

const DIR = new URL('../src/content/reales/', import.meta.url);
export const AGREGA = Number(process.env.AGREGA ?? 0);
export const leeLote = (lote: string) => JSON.parse(readFileSync(new URL(`${lote}.json`, DIR), 'utf8')) as Real[];
const original = new Map<string, Real[]>();
const publicadas = (lote: string) => original.get(lote) ?? original.set(lote, leeLote(lote)).get(lote)!;

/** Piezas y turno: dos partidas pueden llegar a lo mismo con otra cuenta de jugadas. */
export const clave = (pos: Chess) => fenOf(pos).split(' ').slice(0, 2).join(' ');
/** Lo que ya usa cualquier lección, sin contar las que se van a rehacer completas. */
export function yaUsadas(rehechos: readonly string[]): { ids: Set<string>; tableros: Set<string> } {
  const ids = new Set<string>();
  const tableros = new Set<string>();
  for (const f of readdirSync(DIR)) {
    const lote = f.replace('.json', '');
    if (!AGREGA && rehechos.includes(lote)) continue;
    for (const r of leeLote(lote)) { ids.add(r.id); tableros.add(clave(posicionDe(r))); }
  }
  return { ids, tableros };
}
/** Cuántas hacen falta de un grupo: las del cupo, o las que se pidieron de más. */
export const cupo = (normal: number | undefined) => (AGREGA && normal ? AGREGA : normal ?? 0);
/** Las nuevas van después de las publicadas. */
export const junta = (antes: readonly Real[], nuevas: readonly Real[]) => [...antes, ...[...nuevas].sort((a, b) => a.t.localeCompare(b.t) || a.id.localeCompare(b.id))];
export function escribe(lote: string, nuevas: Real[]) {
  const list = junta(AGREGA ? publicadas(lote) : [], nuevas);
  writeFileSync(new URL(`${lote}.json`, DIR), `[\n${list.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`);
}
