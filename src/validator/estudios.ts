/** Lee un estudio escrito a mano y comprueba cada cosa que afirma. Si algo falla, no se publica. */
import type { Chess } from 'chessops/chess';
import { parseSan } from 'chessops/san';
import { makeUci } from 'chessops/util';
import { SMALL_LOSS, winChance, winLoss } from '../analysis/score.ts';
import { aIngles, type Capitulo, type CapituloListo, type Estudio, type Paso, type Valor } from '../estudios/formato.ts';
import { conEnroque, fenOf, INICIO, load, passTurn, play } from '../rules/position.ts';

export type Analisis = Record<string, [number, string | null]>;
type Pide = (fen: string) => Analisis | undefined;
/** Una afirmación pendiente de análisis. `revisa` devuelve el problema, si lo hay. */
interface Prueba { fen: string; donde: string; revisa: (j: Analisis) => string | undefined; exacta: boolean }

const mueve = (pos: Chess, san: string, donde: string): string => {
  const move = parseSan(pos, aIngles(san.replace(/[!?]+$/, '')));
  if (!move) throw new Error(`${donde}: «${san}» no se puede jugar en ${fenOf(pos)}`);
  return conEnroque(pos, makeUci(move));
};
/** Mejor valor para las blancas. */
const parLasBlancas = (pos: Chess, j: Analisis) => Math.max(...Object.values(j).map(([v]) => v)) * (pos.turn === 'white' ? 1 : -1);

function valorMal(value: number, claim: Valor): boolean {
  if (claim === 'gana-blancas') return winChance(value) < 72;
  if (claim === 'gana-negras') return winChance(value) > 28;
  if (claim === 'mejor-blancas') return winChance(value) < 53;
  if (claim === 'mejor-negras') return winChance(value) > 47;
  return Math.abs(value) > (claim === 'tablas' ? 75 : 60);
}

export interface Leido { capitulo: CapituloListo; pruebas: Prueba[] }

export function leeCapitulo(c: Capitulo, donde: string): Leido {
  const fen = c.fen ?? INICIO;
  const start = load(fen);
  const bando = c.bando ?? start.turn;
  const pruebas: Prueba[] = [];
  /** Todas las posiciones del capítulo, para comprobar las jugadas que nombran los textos. */
  const seen: Chess[] = [start];
  const tokens = c.linea.match(/\{[^}]*\}|\(|\)|[^\s(){}]+/g) ?? [];
  let i = 0;
  const read = (from: Chess, inside: boolean): { pasos: Paso[]; end: Chess } => {
    const pasos: Paso[] = [];
    let pos = from;
    let before = from;
    let question: string | undefined;
    while (i < tokens.length) {
      const token = tokens[i++]!;
      if (token === ')') { if (!inside) throw new Error(`${donde}: sobra un paréntesis`); return { pasos, end: pos }; }
      if (token === '(') {
        const last = pasos.at(-1);
        if (!last) throw new Error(`${donde}: variante sin jugada anterior`);
        (last.v ??= []).push(read(before, true).pasos);
        continue;
      }
      if (token.startsWith('{?')) { question = token.slice(2, -1).trim(); continue; }
      if (token.startsWith('{')) {
        const last = pasos.at(-1);
        if (!last) throw new Error(`${donde}: comentario sin jugada`);
        last.t = [last.t, token.slice(1, -1).trim()].filter(Boolean).join(' ');
        continue;
      }
      if (/^\d+\.+$/.test(token)) continue;
      const find = token.startsWith('>');
      const san = find ? token.slice(1) : token;
      const place = `${donde}, ${san}`;
      const u = mueve(pos, san, place);
      if (find && pos.turn !== bando) throw new Error(`${place}: se pide una jugada del rival`);
      if (find && inside) throw new Error(`${place}: no se pregunta dentro de una variante`);
      const paso: Paso = { u };
      if (find) { paso.b = 1; if (question) paso.q = question; }
      question = undefined;
      const here = pos;
      if (san.includes('!')) {
        paso.n = '!';
        pruebas.push({ fen: fenOf(here), donde: place, exacta: false, revisa: (j) => {
          const best = Math.max(...Object.values(j).map(([v]) => v));
          const rival = Object.entries(j).filter(([x, [v]]) => x !== u && winLoss(best, v) < SMALL_LOSS).map(([x]) => x);
          return winLoss(best, j[u]![0]) >= SMALL_LOSS ? `no es la mejor: ${mejores(j)}` : rival.length > 0 ? `no es la única: ${mejores(j)}` : undefined;
        } });
      } else if (san.includes('?')) {
        paso.n = '?';
        pruebas.push({ fen: fenOf(here), donde: place, exacta: false, revisa: (j) => (winLoss(Math.max(...Object.values(j).map(([v]) => v)), j[u]![0]) < SMALL_LOSS ? `no es un error: ${j[u]![0]} contra ${mejores(j)}` : undefined) });
      } else if (find) {
        pruebas.push({ fen: fenOf(here), donde: place, exacta: false, revisa: (j) => (winLoss(Math.max(...Object.values(j).map(([v]) => v)), j[u]![0]) >= SMALL_LOSS ? `se pide encontrarla y no es buena: ${j[u]![0]} contra ${mejores(j)}` : undefined) });
      }
      if (find) pruebas.push({ fen: fenOf(here), donde: place, exacta: false, revisa: (j) => { paso.j = Object.fromEntries(Object.entries(j).map(([m, [v, r]]) => [m, [Math.max(-9999, Math.min(9999, v)), r]])); return undefined; } });
      pasos.push(paso);
      before = pos;
      pos = play(pos, u);
      seen.push(pos);
    }
    if (inside) throw new Error(`${donde}: falta cerrar un paréntesis`);
    return { pasos, end: pos };
  };
  const { pasos, end } = read(start, false);
  const claim = (pos: Chess, valor: Valor | undefined, name: string) => {
    if (!valor) return;
    if (valor === 'mate') { if (!pos.isCheckmate()) throw new Error(`${donde}: ${name} no es mate`); return; }
    if (pos.isEnd()) { if (valor !== 'tablas' || pos.isCheckmate()) throw new Error(`${donde}: ${name} ya terminó`); return; }
    pruebas.push({ fen: fenOf(pos), donde: `${donde}, ${name}`, exacta: true, revisa: (j) => { const v = parLasBlancas(pos, j); return valorMal(v, valor) ? `se afirma ${valor} y vale ${v}` : undefined; } });
  };
  claim(start, c.vale, 'inicio');
  claim(end, c.acaba, 'final');
  const texts = [...c.texto, ...(c.cierre ?? []), ...tokens.filter((t) => t.startsWith('{'))];
  for (const t of texts) {
    if (t.includes('—')) throw new Error(`${donde}: raya en el texto`);
    for (const [, san] of t.matchAll(/\[([^\]]+)\]/g)) {
      const english = aIngles(san!.replace(/^\d+\.+\s*/, ''));
      const legal = seen.some((p) => parseSan(p, english) !== undefined || (!p.isCheck() && turnoCambiado(p, english)));
      if (!legal) throw new Error(`${donde}: el texto nombra [${san}], que no se puede jugar en ninguna posición del capítulo`);
    }
  }
  return { capitulo: { titulo: c.titulo, fen, bando, texto: c.texto, pasos, ...(c.cierre ? { cierre: c.cierre } : {}) }, pruebas };
}
function turnoCambiado(p: Chess, san: string): boolean {
  try { return parseSan(passTurn(p), san) !== undefined; } catch { return false; }
}
const mejores = (j: Analisis) => Object.entries(j).sort((a, b) => b[1][0] - a[1][0]).slice(0, 4).map(([u, [v]]) => `${u} ${v}`).join(', ');

export interface Revisado { capitulos: CapituloListo[]; faltan: string[]; problemas: string[] }
/** Con `pide` se consultan los análisis; las posiciones sin análisis se devuelven en `faltan`. */
export function revisaEstudio(e: Estudio, pide: Pide): Revisado {
  const faltan = new Set<string>();
  const problemas: string[] = [];
  const capitulos: CapituloListo[] = [];
  e.capitulos.forEach((c, n) => {
    try {
      const { capitulo, pruebas } = leeCapitulo(c, `${e.id} ${n + 1}`);
      capitulos.push(capitulo);
      for (const p of pruebas) {
        const j = pide(p.fen);
        if (!j) { faltan.add(p.fen); continue; }
        const bad = p.revisa(j);
        if (bad) problemas.push(`${p.donde}: ${bad} | ${p.fen}`);
      }
    } catch (error) { problemas.push((error as Error).message); }
  });
  return { capitulos, faltan: [...faltan], problemas };
}
