/** Cada posición real cumple con las reglas lo que su lección afirma. La evaluación la revisa `npm run validar:etapas`. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { comoDefiende, comoSalva, matesDelRival } from '../src/analysis/respuestas.ts';
import { buenas, posicionDe } from '../src/content/reales.ts';
import type { Lote, Real } from '../src/content/types.ts';
import { enRiesgo } from '../src/rules/cambios.ts';
import { isLegal, legalMoves, load, matesInOne, passTurn, play } from '../src/rules/position.ts';
import { matesEnDos } from '../src/validator/reales.ts';
import { junta } from '../scripts/agrega.ts';

const LOTES: Lote[] = ['salvar', 'amenaza', 'responde', 'evaluar', 'rutina', 'mate1', 'apoyo', 'pasillo', 'mate2', 'defender', 'temprano'];
const read = (lote: Lote) => JSON.parse(readFileSync(new URL(`../src/content/reales/${lote}.json`, import.meta.url), 'utf8')) as Real[];
const all = new Map(LOTES.map((l) => [l, read(l)]));
/** Lista de identificadores que no cumplen, para ver todos los fallos juntos. */
const failing = (lote: Lote, ok: (r: Real) => boolean) => all.get(lote)!.filter((r) => !ok(r)).map((r) => r.id);
const role = (r: Real, u: string) => posicionDe(r).board.getRole('abcdefgh'.indexOf(u[0]!) + 8 * (Number(u[1]) - 1));

describe('posiciones reales', () => {
  it('ninguna se repite entre lecciones', () => {
    const boards = [...all.values()].flat().map((r) => posicionDe(r)).map((p) => `${p.board.occupied.lo}|${p.board.occupied.hi}|${JSON.stringify([...p.board])}|${p.turn}`);
    expect(boards.length - new Set(boards).size).toBe(0);
  });
  it.each(LOTES)('%s: jugadas legales y completas', (lote) => {
    expect(all.get(lote)!.length).toBeGreaterThan(20);
    expect(failing(lote, (r) => {
      if (r.previa && !isLegal(load(r.fen), r.previa)) return false;
      const pos = posicionDe(r);
      if (pos.isEnd()) return false;
      // `evaluar` guarda solo la mejor jugada.
      if (r.j && lote !== 'evaluar' && Object.keys(r.j).sort().join() !== legalMoves(pos).sort().join()) return false;
      if (r.j && Object.entries(r.j).some(([u, [, reply]]) => !isLegal(pos, u) || (reply && !isLegal(play(pos, u), reply)))) return false;
      if (r.a && r.a[0].some((u) => !isLegal(passTurn(pos), u))) return false;
      return !r.r || Object.entries(r.r).every(([u, list]) => list.length > 0 && list.every((x) => isLegal(play(pos, u), x)));
    })).toEqual([]);
  });
  it('salvar: una sola pieza en riesgo y el tipo es el de la mejor jugada', () => {
    expect(failing('salvar', (r) => {
      const pos = posicionDe(r);
      const risks = enRiesgo(pos);
      const good = buenas(r.j!);
      return risks?.length === 1 && risks[0]!.casilla === r.s && good.some((u) => comoSalva(pos, u, r.s!) === r.t) && good.every((u) => comoSalva(pos, u, r.s!) !== 'otra');
    })).toEqual([]);
  });
  it('amenaza y responde: el mate amenazado es mate', () => {
    for (const lote of ['amenaza', 'responde'] as const) expect(failing(lote, (r) => (matesDelRival(posicionDe(r)).length > 0) === (r.t === 'mate'))).toEqual([]);
  });
  it('mate en una: siempre con la misma pieza', () => {
    const names: Record<string, string> = { queen: 'dama', rook: 'torre', knight: 'caballo' };
    expect(failing('mate1', (r) => {
      const mates = matesInOne(posicionDe(r));
      return mates.length > 0 && mates.every((u) => (names[role(r, u)!] ?? 'menor') === r.t);
    })).toEqual([]);
  });
  it('mate con apoyo y mate del pasillo: lo que se afirma se puede demostrar', () => {
    expect(failing('apoyo', (r) => (matesInOne(posicionDe(r)).includes(r.s!) === (r.t !== 'sin')))).toEqual([]);
    expect(failing('pasillo', (r) => {
      const pos = posicionDe(r);
      return r.t === 'uno' ? matesInOne(pos).join() === r.s : r.t === 'dos' ? matesEnDos(pos).join() === r.s : matesInOne(pos).length === 0 && isLegal(pos, r.s!);
    })).toEqual([]);
  });
  it.each([0, 1, 2, 3])('mate en dos: una sola primera jugada (parte %i)', (part) => {
    const list = new Set(all.get('mate2')!.filter((_, i) => i % 4 === part).map((r) => r.id));
    expect(failing('mate2', (r) => !list.has(r.id) || (matesInOne(posicionDe(r)).length === 0 && matesEnDos(posicionDe(r)).join() === r.s))).toEqual([]);
  }, 30_000);
  it('defender: hay una amenaza y las jugadas aceptadas la evitan', () => {
    const ok = (r: Real) => {
      const pos = posicionDe(r);
      return matesDelRival(pos).join() === r.s && buenas(r.j!).every((u) => comoDefiende(pos, u, r.s!) !== undefined);
    };
    expect(failing('defender', ok)).toEqual([]);
    expect(failing('temprano', (r) => (r.t.startsWith('mate') ? matesInOne(posicionDe(r)).join() === r.s : ok(r)))).toEqual([]);
  });
  it('agregar posiciones no cambia de lugar las publicadas: práctica y examen se reparten por orden', () => {
    const r = (id: string, t: string): Real => ({ id, t, fen: '' });
    const before = [r('m', 'a'), r('z', 'b')];
    expect(junta(before, [r('c', 'b'), r('b', 'a'), r('a', 'a')]).map((x) => x.id)).toEqual(['m', 'z', 'a', 'b', 'c']);
  });
});
