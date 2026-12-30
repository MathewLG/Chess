/**
 * Genera las decisiones de los finales con dama y con torre a partir de la tabla exacta.
 *
 *   node scripts/genera-finales.ts
 *
 * Cada ejercicio ofrece tres jugadas y solo una es la correcta: con las otras el mate tarda
 * al menos dos jugadas más o se pierde.
 */
import { writeFileSync } from 'node:fs';
import { parseSquare } from 'chessops/util';
import type { Chess } from 'chessops/chess';
import { caja } from '../src/rules/caja.ts';
import { legalMoves, load, passTurn, play } from '../src/rules/position.ts';
import { arma, elige, reparte, revuelve, semilla } from '../src/tareas/azar.ts';
import { tablaDe } from '../src/validator/finales-exactos.ts';

const azar = semilla(2026);
const POR_GRUPO = 45;
const king = (pos: Chess, u: string) => pos.board.king.has(parseSquare(u.slice(0, 2))!);
/** El rey rival captura la pieza. */
const loses = (pos: Chess, u: string) => legalMoves(play(pos, u)).some((r) => play(pos, u).board.has(parseSquare(r.slice(2, 4))!));
const random = (letter: 'q' | 'r') => {
  const turn = elige(azar, ['w', 'b'] as const);
  const [m, t] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const fen = arma(reparte(azar, [m('k'), t('k'), m(letter)]), turn);
  if (!fen) return undefined;
  const pos = load(fen);
  if (pos.isCheck() || pos.isEnd()) return undefined;
  try { return passTurn(pos).isCheck() ? undefined : { fen, pos }; } catch { return undefined; }
};

const queen = tablaDe('queen');
const rook = tablaDe('rook');
const dama: Record<string, string[]> = { caja: [], rey: [], mate: [] };
const torre: Record<string, string[]> = { jaque: [], rey: [], espera: [] };
const full = (groups: Record<string, string[]>) => Object.values(groups).every((l) => l.length >= POR_GRUPO);

while (!full(dama)) {
  const made = random('q');
  if (!made) continue;
  const { fen, pos } = made;
  const best = queen.jugadas(pos);
  if (best === undefined || best < 1 || best > 9) continue;
  const now = caja(pos);
  const moves = legalMoves(pos).map((u) => ({ u, n: queen.despues(pos, u) ?? 99, box: caja(play(pos, u), pos.turn), stale: play(pos, u).isStalemate(), check: play(pos, u).isCheck() }));
  const good = moves.filter((m) => m.n === best);
  const kind = best === 1 ? 'mate' : good.every((m) => king(pos, m.u)) ? 'rey' : good.every((m) => !king(pos, m.u) && m.box < now) ? 'caja' : undefined;
  if (!kind || dama[kind]!.length >= POR_GRUPO) continue;
  const bad = moves.filter((m) => m.n >= best + 2);
  const trap = bad.filter((m) => m.stale);
  // Las trampas: ahogar, regalar la dama, un jaque que no encierra o esperar sin avanzar.
  const wrong = [trap, bad.filter((m) => !m.stale && !king(pos, m.u) && loses(pos, m.u)), bad.filter((m) => m.check && m.box >= now && m.n < 99), bad.filter((m) => m.n < 99 && m.box >= now)]
    .flatMap((l) => (l.length > 0 ? [elige(azar, l)] : []));
  const pick = [...new Map(wrong.map((m) => [m.u, m])).values()];
  // La mitad de los ejercicios de mate debe tentar con un ahogado.
  if (pick.length < 2 || (kind === 'mate' && trap.length === 0 && dama.mate!.length % 2 === 0)) continue;
  dama[kind]!.push(`${fen}|${kind}|${revuelve(azar, [elige(azar, good).u, pick[0]!.u, pick[1]!.u]).join(' ')}`);
}

while (!full(torre)) {
  const made = random('r');
  if (!made) continue;
  const { fen, pos } = made;
  const best = rook.jugadas(pos);
  if (best === undefined || best < 2) continue;
  const now = caja(pos);
  if (now > 40) continue;
  const moves = legalMoves(pos).filter((u) => king(pos, u) || !loses(pos, u)).map((u) => {
    const after = play(pos, u);
    const box = caja(after, pos.turn);
    const type = king(pos, u) ? 'rey' : after.isCheck() ? 'jaque' : box === now ? 'espera' : undefined;
    return { u, n: rook.despues(pos, u) ?? 99, type };
  });
  const by = (t: string) => moves.filter((m) => m.type === t);
  const kinds = ['jaque', 'rey', 'espera'];
  const right = kinds.filter((t) => by(t).some((m) => m.n === best));
  if (right.length !== 1 || torre[right[0]!]!.length >= POR_GRUPO) continue;
  const chosen = kinds.map((t) => {
    const list = by(t).filter((m) => (t === right[0] ? m.n === best : m.n >= best + 2 && m.n < 99));
    return list.length > 0 ? elige(azar, list).u : undefined;
  });
  if (chosen.includes(undefined)) continue;
  torre[right[0]!]!.push(`${fen}|${right[0]}|${chosen.join(' ')}`);
}
writeFileSync(new URL('../src/content/finales-basicos.json', import.meta.url), `${JSON.stringify({ dama, torre }, null, 1)}\n`);
console.log('dama', Object.entries(dama).map(([k, l]) => `${k} ${l.length}`).join(', '), '| torre', Object.entries(torre).map(([k, l]) => `${k} ${l.length}`).join(', '));
