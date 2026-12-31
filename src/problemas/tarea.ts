/** Convierte un problema en una tarea de la app, con todo lo que se dice explicado. */
import { lineaEscrita, roleAt, UNA } from '../lecciones/avanzado/comun.ts';
import { quoted, san, type Notation } from '../rules/names.ts';
import { fenOf, load, play } from '../rules/position.ts';
import type { Juicio, Tarea } from '../tareas/types.ts';
import type { Problema } from './formato.ts';
import { temaDe } from './temas.ts';

const turno = (color: 'white' | 'black') => `Juegan las ${color === 'white' ? 'blancas' : 'negras'}.`;
/** Temas que no enseñan nada por sí mismos cuando hay otro más preciso. */
const GENERALES = new Set(['exposedKing', 'kingsideAttack', 'queensideAttack', 'sacrifice']);

/** Hasta dos temas con su definición, los más precisos primero. */
export function deQueTrata(p: Problema): string {
  const known = p.temas.map(temaDe).filter((t) => t !== undefined);
  const sorted = [...known.filter((t) => !GENERALES.has(t.id)), ...known.filter((t) => GENERALES.has(t.id))];
  // Los nombres de mate dicen más que «mate en dos».
  const pattern = sorted.filter((t) => !/^mateIn/.test(t.id));
  return (pattern.length > 0 ? pattern : sorted).slice(0, 2).map((t) => `${t.nombre}: ${t.que}`).join(' ');
}

export function tareaDe(p: Problema, notacion: Notation, conTema?: string): Tarea {
  const start = load(p.fen);
  const pos = play(start, p.jugadas[0]!);
  const line = p.jugadas.slice(1);
  const mate = line.reduce(play, pos).isCheckmate();
  const said = lineaEscrita(pos, line, notacion);
  const after = `${deQueTrata(p)}${line.length > 1 ? ` La línea: ${said}.` : ''}`.trim();
  const tema = conTema ? temaDe(conTema) : undefined;
  return {
    id: `problema|${p.id}`,
    titulo: tema?.nombre ?? 'Encuentra la mejor jugada',
    texto: `${turno(pos.turn)} ${tema ? tema.que : 'Puede ser un ataque, una defensa o un final: nadie te avisa cuál, igual que en una partida.'}`,
    vista: { fen: p.fen, previa: [p.jugadas[0]!], orientacion: pos.turn },
    accion: { tipo: 'linea', responde: (done) => (done.some((u, i) => u !== line[i]) || done.length >= line.length ? null : line[done.length]!) },
    revisa: (x): Juicio => {
      const i = x.findIndex((u, n) => u !== line[n]);
      if (i < 0 && x.length === line.length) return { bien: true, texto: after };
      const end = x.reduce(play, pos);
      if (end.isCheckmate() && end.turn !== pos.turn) return { bien: true, texto: `Jaque mate. ${after}` };
      if (i <= 0) return { bien: false, clase: 'candidata-omitida', texto: 'Hay algo mejor. Mira primero los jaques, luego las capturas y al final las amenazas.' };
      const before = x.slice(0, i).reduce(play, pos);
      return { bien: false, clase: 'calculo-incompleto', texto: `Empezaste bien. Con ${quoted(before, x[i]!, notacion)} se escapa${mate ? ' el mate' : ' lo que habías ganado'}: vuelve a calcular desde el principio.` };
    },
    correcta: line,
    solucion: { texto: `${line.length > 1 ? '' : `Era ${quoted(pos, line[0]!, notacion)}. `}${after}`, vista: { flechas: line.filter((_, i) => i % 2 === 0).slice(0, 4).map((u, i) => ({ desde: u.slice(0, 2), hasta: u.slice(2, 4), papel: 'ataca' as const, numero: i + 1 })) } },
    pista: `La primera jugada es de ${UNA[roleAt(pos, line[0]!.slice(0, 2))!]}.`,
  };
}
/** Las piezas no se mueven: se leen las primeras jugadas y se contesta imaginando la posición. */
export function aCiegas(p: Problema, notacion: Notation): Tarea {
  const pos = play(load(p.fen), p.jugadas[0]!);
  const line = p.jugadas.slice(1);
  // La última jugada propia: antes de ella hay que imaginar todo lo demás.
  const at = line.length % 2 ? line.length - 1 : line.length - 2;
  const before = line.slice(0, at).reduce(play, pos);
  const answer = line[at]!;
  const pair = [answer.slice(0, 2), answer.slice(2, 4)];
  const shown = line.slice(0, at).map((u, i) => `${i % 2 === 0 ? `${i / 2 + 1}. ` : ''}${san(line.slice(0, i).reduce(play, pos), u, notacion)}`).join(' ');
  return {
    id: `ciegas|${p.id}`,
    titulo: 'Imagina y contesta',
    texto: `Las piezas se quedan donde están. Imagina estas jugadas: ${shown}. ${turno(before.turn)} Toca la casilla de donde sale tu siguiente jugada y la casilla a donde llega.`,
    vista: { fen: p.fen, previa: [p.jugadas[0]!], orientacion: pos.turn, coordenadas: true },
    accion: { tipo: 'casillas', varias: true },
    revisa: (x) => {
      if (x.length === 2 && pair.every((s) => x.includes(s))) return { bien: true, texto: `Era ${quoted(before, answer, notacion)}. ${deQueTrata(p)}` };
      return { bien: false, clase: 'calculo-incompleto', texto: x.length !== 2 ? 'Marca exactamente dos casillas: la de salida y la de llegada.' : 'En la posición imaginada hay algo mejor. Repasa las jugadas una por una y revisa dónde quedó cada pieza.' };
    },
    correcta: pair,
    solucion: { texto: `Era ${quoted(before, answer, notacion)}. En el tablero ya puedes ver la posición que había que imaginar.`, vista: { fen: fenOf(before), flechas: [{ desde: pair[0]!, hasta: pair[1]!, papel: 'ataca' }] } },
    pista: `Se mueve ${UNA[roleAt(before, answer.slice(0, 2))!]}.`,
  };
}
