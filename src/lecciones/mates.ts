/** Etapa 3: patrones de mate, mate en dos y defensa. */
import type { Chess } from 'chessops/chess';
import { makeSquare, parseSquare } from 'chessops/util';
import { comoDefiende, type Defensa } from '../analysis/respuestas.ts';
import { buenas, carga, deReales, posicionDe, real } from '../content/reales.ts';
import type { Lote, Real } from '../content/types.ts';
import { pointingAt } from '../rules/captures.ts';
import { capitalize, list, pieceAt, quoted, type Notation } from '../rules/names.ts';
import { fenOf, legalMoves, matesInOne, passTurn, play } from '../rules/position.ts';
import { distancia } from '../tareas/azar.ts';
import type { Constructor, Juicio, Razon } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import { quienDaJaque } from './jaque.ts';
import { loQueHace, mejor, turnoDe, vistaDe } from './metodo.ts';
import type { Leccion } from './types.ts';

const flecha = (uci: string, papel: 'ataca' | 'defiende' = 'ataca') => ({ desde: uci.slice(0, 2), hasta: uci.slice(2, 4), papel });
/** Un ejercicio puede venir de Lichess (`lote:id`) o traer su posición escrita (`=fen`). */
const trae = (key: string): Real => {
  if (key.startsWith('=')) return { id: '', fen: key.slice(1), t: '' };
  const [lote, id] = key.split(':') as [Lote, string];
  return real(lote, id);
};
const rivalKing = (pos: Chess) => makeSquare(pos.board.kingOf(pos.turn === 'white' ? 'black' : 'white')!);
/** Qué responde el rival a un jaque: captura, tapa o se va. */
const respuestaA = (after: Chess, reply: string, checker: string): 'captura' | 'tapa' | 'escapa' =>
  (reply.slice(2, 4) === checker ? 'captura' : after.board.king.has(parseSquare(reply.slice(0, 2))!) ? 'escapa' : 'tapa');
/** Por qué una jugada no es mate, solo con las reglas. */
export function porQueNoEsMate(pos: Chess, uci: string, notacion: Notation): string {
  const after = play(pos, uci);
  if (after.isStalemate()) return 'El rey rival queda sin jugadas y sin jaque: ahogado, tablas.';
  if (!after.isCheck()) return 'Esa jugada no da jaque, así que no puede ser mate.';
  const reply = legalMoves(after)[0]!;
  const how = respuestaA(after, reply, uci.slice(2, 4));
  return `Es jaque, pero ${how === 'captura' ? 'capturan la pieza que lo da' : how === 'escapa' ? 'al rey le queda una casilla de escape' : 'el rival se interpone'}: ${quoted(after, reply, notacion)}.`;
}
const juzgaMate = (pos: Chess, uci: string, notacion: Notation, bien = 'Jaque mate: el rey no puede escapar, nadie captura y nadie se interpone.'): Juicio => {
  if (play(pos, uci).isCheckmate()) return { bien: true, texto: bien };
  return { bien: false, clase: play(pos, uci).isCheck() ? 'calculo-incompleto' : 'candidata-omitida', repasar: 'jaque-mate', texto: porQueNoEsMate(pos, uci, notacion) };
};

/** Por qué el rey no captura la pieza que le da mate. Solo cuando la da una sola pieza. */
export function razonDelMate(end: Chess): Razon | undefined {
  const [checker, second] = quienDaJaque(end);
  if (!end.isCheckmate() || !checker || second) return undefined;
  const near = distancia(checker, makeSquare(end.board.kingOf(end.turn)!)) === 1;
  return {
    pregunta: '¿Por qué el rey no puede capturar la pieza que da jaque?',
    opciones: [{ id: 'lejos', texto: 'No está junto a él' }, { id: 'apoyo', texto: 'Está junto a él, pero otra pieza tuya la protege' }, { id: 'turno', texto: 'Porque un rey en jaque no puede capturar' }],
    correcta: near ? 'apoyo' : 'lejos',
    explica: near ? 'Si la capturara, tu otra pieza le daría jaque. Eso es ilegal.' : 'La pieza da jaque desde lejos, donde el rey no llega.',
  };
}
/** `mate|clave`: dar mate en una. */
export const mate: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const right = matesInOne(pos);
  return {
    id,
    titulo: 'Da jaque mate en una jugada',
    texto: turnoDe(pos),
    vista: vistaDe(r),
    accion: { tipo: 'jugada' },
    revisa: ([x]) => juzgaMate(pos, x!, notacion),
    correcta: [right[0]!],
    solucion: { texto: `El mate era ${list(right.map((u) => quoted(pos, u, notacion)))}.`, vista: { fen: fenOf(play(pos, right[0]!)), ultima: right[0]! } },
    pista: `El rey rival está en ${rivalKing(pos)}. Prueba cada jaque y mira si le queda alguna casilla de escape.`,
    razon: ([x]) => razonDelMate(play(pos, x!)),
  };
};
const escapesDe = (pos: Chess) => { const other = passTurn(pos); return [...other.dests(other.board.kingOf(other.turn)!)].map(makeSquare); };
/** `escapes|clave`: marcar adónde puede ir el rey rival. */
const escapes: Constructor = ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const right: string[] = escapesDe(pos);
  return {
    id,
    titulo: '¿Adónde puede escapar el rey?',
    texto: `Marca las casillas a las que podría ir ahora el rey ${pos.turn === 'white' ? 'negro' : 'blanco'}.`,
    vista: { ...vistaDe(r), foco: rivalKing(pos) },
    accion: { tipo: 'casillas', varias: true, ninguna: 'No tiene ninguna' },
    revisa: (x) => {
      const said = x[0] === 'ninguna' ? [] : x;
      const extra = said.filter((s) => !right.includes(s));
      const missing = right.filter((s) => !said.includes(s));
      if (extra.length + missing.length === 0) return { bien: true, texto: right.length === 0 ? 'Está encerrado: cualquier jaque que no se pueda capturar ni tapar será mate.' : 'Para dar mate hay que cubrir esas casillas con el mismo jaque.' };
      return { bien: false, clase: 'calculo-incompleto', repasar: 'rey', sobran: extra, texto: [extra.length > 0 ? 'Marcaste de más: esas están ocupadas por su bando, atacadas o lejos.' : '', missing.length > 0 ? `Falta${missing.length > 1 ? 'n' : ''} ${missing.length}.` : ''].filter(Boolean).join(' ') };
    },
    correcta: right.length > 0 ? right : ['ninguna'],
    solucion: { texto: right.length > 0 ? `Casillas de escape: ${list(right)}.` : 'No tiene ninguna.', vista: { destinos: right } },
    pista: 'Revisa las casillas que rodean al rey, una por una: ¿ocupada?, ¿atacada por ti?',
  };
};
const claveDe = (kind: string, lote: Lote, tipos: string[], parte: [number, number], filtra?: (r: Real) => boolean) => deReales(lote, `${kind}|${lote}:`, tipos, parte, undefined, filtra);
const sinJaque = (r: Real) => !posicionDe(r).isCheck();

export const mateEnUno: Leccion = {
  id: 'mate-en-uno',
  finito: true,
  datos: carga('mate1'),
  tareas: { mate, escapes },
  pasos: [
    idea('Concepto', 'Cuenta las casillas de escape', ['Antes de buscar el mate, mira al rey rival: ¿a qué casillas puede huir? Esas son sus casillas de escape.', 'Aquí el rey blanco ya cubre g7 y h7. Solo queda g8.'], { fen: '7k/8/6K1/8/8/8/8/R7 w - - 0 1', foco: 'h8', destinos: ['g8'], flechas: [{ desde: 'g6', hasta: 'g7', papel: 'defiende' }, { desde: 'g6', hasta: 'h7', papel: 'defiende' }] }),
    haz('escapes|=5rk1/5ppp/8/8/8/8/8/K2R4 w - - 0 1'),
    haz('escapes|=6k1/5p1p/8/8/7Q/8/8/K7 w - - 0 1'),
    idea('Ejemplo', 'Un jaque que cubra todo', ['La torre va a a8: da jaque y además cubre g8. No queda ninguna casilla, nadie captura y nadie se interpone. Es mate.'], { fen: '7k/8/6K1/8/8/8/8/R7 w - - 0 1', previa: ['a1a8'] }),
    haz('mate|=6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'),
    haz('mate|=6rk/6pp/8/6N1/8/8/8/K7 w - - 0 1'),
  ],
  bloques: {
    propia: [claveDe('escapes', 'mate1', ['dama', 'torre'], [0, 3], sinJaque), claveDe('mate', 'mate1', ['torre'], [1, 3]), claveDe('mate', 'mate1', ['dama'], [1, 3]), claveDe('escapes', 'mate1', ['caballo', 'menor'], [0, 3], sinJaque), claveDe('mate', 'mate1', ['caballo'], [1, 3]), claveDe('mate', 'mate1', ['dama'], [1, 3])],
    examen: ['dama', 'dama', 'dama', 'torre', 'torre', 'torre', 'caballo', 'caballo', 'menor', 'menor'].map((t) => claveDe('mate', 'mate1', [t], [2, 3])),
    repaso: ['dama', 'torre', 'caballo', 'menor'].map((t) => claveDe('mate', 'mate1', [t], [2, 3])),
  },
  reglas: reglas([6, 4], [10, 9], [4, 3]),
};

/** `apoya|clave|jugada`: qué pieza defiende a la dama en su casilla de llegada. */
const apoya: Constructor = ([key, given], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const uci = given || r.s!;
  const to = uci.slice(2, 4);
  const helpers = pointingAt(play(pos, uci), to, pos.turn);
  const right = helpers[0];
  return {
    id,
    titulo: `¿Quién apoya a la dama en ${to}?`,
    texto: 'La dama quiere ir ahí, pegada al rey. Toca la pieza tuya que la defendería.',
    vista: { ...vistaDe(r), foco: to, flechas: [flecha(uci)] },
    accion: { tipo: 'casillas', varias: false, ninguna: 'Ninguna la apoya' },
    revisa: ([x]) => {
      if (right ? helpers.includes(x!) : x === 'ninguna') return { bien: true, texto: right ? `${capitalize(pieceAt(pos, right, notacion))} la defiende. El rey no la puede capturar.` : 'Nadie la defiende: el rey la captura.' };
      return { bien: false, clase: 'candidata-omitida', repasar: 'defendida', texto: x === 'ninguna' ? `Sí hay una pieza que llega a ${to}. Busca también lejos.` : right ? `Esa no llega a ${to}.` : `Esa no llega a ${to}. Revisa si alguna otra llega, o si ninguna.` };
    },
    correcta: [right ?? 'ninguna'],
    solucion: { texto: right ? `Es ${pieceAt(pos, right, notacion)}.` : `Ninguna pieza llega a ${to}: el rey captura la dama.`, vista: { flechas: right ? [flecha(right + to)] : [flecha(uci), flecha(rivalKing(pos) + to, 'defiende')] } },
    pista: `¿Qué piezas tuyas, además de la dama, atacan ${to}?`,
  };
};
export const mateApoyado: Leccion = {
  id: 'mate-apoyado',
  finito: true,
  datos: carga('apoyo'),
  tareas: { apoya, mate },
  pasos: [
    idea('Concepto', 'La dama se acerca con ayuda', ['Pegada al rey, la dama le quita casi todas las casillas. Pero el rey podría capturarla.', 'Por eso necesita apoyo: otra pieza que la defienda. Aquí el peón de f6 defiende g7.'], { fen: '5rk1/5p1p/5PpQ/8/8/8/8/K7 w - - 0 1', flechas: [{ desde: 'h6', hasta: 'g7', papel: 'ataca' }, { desde: 'f6', hasta: 'g7', papel: 'defiende' }] }),
    haz('mate|=5rk1/5p1p/5PpQ/8/8/8/8/K7 w - - 0 1'),
    idea('Contraste', 'Sin apoyo, la pierdes', ['La misma idea sin el peón: la dama llega a g7 y el rey la captura.'], { fen: '5rk1/5ppp/7Q/8/8/8/8/K7 w - - 0 1', previa: ['h6g7', 'g8g7'] }),
    haz('apoya|=6k1/5ppp/8/7Q/8/3B4/8/K7 w - - 0 1|h5h7'),
    haz('apoya|=6k1/5ppp/8/7Q/8/2B5/8/K7 w - - 0 1|h5h7'),
  ],
  bloques: {
    propia: [claveDe('apoya', 'apoyo', ['peon', 'alfil'], [0, 3]), claveDe('mate', 'apoyo', ['peon'], [1, 3]), claveDe('apoya', 'apoyo', ['sin'], [0, 2]), claveDe('mate', 'apoyo', ['alfil'], [1, 3]), claveDe('apoya', 'apoyo', ['caballo', 'torre'], [0, 3]), claveDe('mate', 'apoyo', ['caballo'], [1, 3])],
    examen: [claveDe('apoya', 'apoyo', ['sin'], [1, 2]), claveDe('apoya', 'apoyo', ['alfil', 'caballo'], [0, 3]), claveDe('mate', 'apoyo', ['peon'], [2, 3]), claveDe('mate', 'apoyo', ['alfil'], [2, 3]), claveDe('mate', 'apoyo', ['alfil'], [2, 3]), claveDe('mate', 'apoyo', ['caballo'], [2, 3]), claveDe('mate', 'apoyo', ['torre'], [2, 3]), claveDe('mate', 'apoyo', ['torre', 'caballo'], [2, 3])],
    repaso: [claveDe('apoya', 'apoyo', ['sin', 'peon'], [1, 2]), claveDe('mate', 'apoyo', ['peon'], [2, 3]), claveDe('mate', 'apoyo', ['alfil'], [2, 3]), claveDe('mate', 'apoyo', ['caballo', 'torre'], [2, 3])],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Mate en dos, compartido con el pasillo

/** La defensa que deja menos mates a la jugada siguiente. */
const defensaTerca = (after: Chess): string => legalMoves(after).map((u) => ({ u, n: matesInOne(play(after, u)).length })).reduce((a, b) => (b.n < a.n ? b : a)).u;
export const primerasDeDos = (pos: Chess): string[] => legalMoves(pos).filter((u) => {
  const after = play(pos, u);
  const replies = legalMoves(after);
  return replies.length > 0 && replies.every((x) => matesInOne(play(after, x)).length > 0);
});
/** `dos|clave|primera`: mate en dos contra la defensa más terca. */
export const dos: Constructor = ([key, given], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const first = given || r.s!;
  const works = (u: string) => {
    if (u === first) return true;
    const after = play(pos, u);
    const replies = legalMoves(after);
    return replies.length > 0 && replies.every((x) => matesInOne(play(after, x)).length > 0);
  };
  const opening = play(pos, first);
  const reply = defensaTerca(opening);
  const last = matesInOne(play(opening, reply))[0]!;
  return {
    id,
    titulo: 'Da jaque mate en dos jugadas',
    texto: `${turnoDe(pos)} Calcula todo antes de mover: tu jugada, cada respuesta del rival y el mate.`,
    vista: vistaDe(r),
    accion: { tipo: 'linea', responde: (done) => (done.length > 1 || play(pos, done[0]!).isEnd() || !works(done[0]!) ? null : defensaTerca(play(pos, done[0]!))) },
    revisa: (x) => {
      const after = play(pos, x[0]!);
      if (after.isCheckmate()) return { bien: true, texto: 'Jaque mate, incluso antes de lo pedido.' };
      if (x.length === 1) {
        if (after.isStalemate()) return { bien: false, clase: 'calculo-incompleto', repasar: 'ahogado', texto: 'El rey rival queda ahogado: tablas.' };
        const safe = legalMoves(after).find((u) => matesInOne(play(after, u)).length === 0)!;
        return { bien: false, clase: after.isCheck() ? 'calculo-incompleto' : 'candidata-omitida', texto: `Contra ${quoted(after, safe, notacion)} ya no hay mate a la siguiente. Una sola respuesta que falle basta para descartarla.` };
      }
      const middle = play(after, x[1]!);
      return play(middle, x[2]!).isCheckmate() ? { bien: true, texto: 'Mate en dos, contra la defensa que menos mates dejaba.' } : { bien: false, clase: 'calculo-incompleto', texto: `La primera era buena, pero la segunda no termina. ${porQueNoEsMate(middle, x[2]!, notacion)}` };
    },
    correcta: [first, reply, last],
    solucion: { texto: `${quoted(pos, first, notacion)}. Si el rival juega ${quoted(play(pos, first), reply, notacion)}, sigue ${quoted(play(play(pos, first), reply), last, notacion)}.`, vista: { flechas: [{ ...flecha(first), numero: 1 }, { ...flecha(last), numero: 2 }] } },
    // Vale cualquier respuesta igual de terca.
    prevision: ([u]) => {
      const after = play(pos, u!);
      if (after.isEnd() || !works(u!)) return undefined;
      const best = defensaTerca(after);
      const left = (x: string) => matesInOne(play(after, x)).length;
      return { correctas: legalMoves(after).filter((x) => left(x) === left(best)), explica: `La defensa más terca era ${quoted(after, best, notacion)}.` };
    },
    pista: 'Empieza por los jaques. Para cada uno, enumera las respuestas legales: suelen ser pocas.',
  };
};

const IMPIDE = { captura: 'Pueden capturar a la que da jaque', tapa: 'Pueden interponer una pieza', escapa: 'El rey tiene una casilla de escape' };
const impedimentos = (pos: Chess, uci: string) => { const after = play(pos, uci); return [...new Set(legalMoves(after).map((x) => respuestaA(after, x, uci.slice(2, 4))))]; };
/** `funciona|clave|jugada`: ejecutar el mate del pasillo o decir que no sale. */
const funciona: Constructor = ([key, given], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const uci = given || r.s!;
  const mates = matesInOne(pos);
  const yes = mates.length > 0;
  const how = yes ? undefined : impedimentos(pos, uci)[0]!;
  const reply = yes ? undefined : legalMoves(play(pos, uci))[0]!;
  return {
    id,
    titulo: '¿Funciona el mate del pasillo?',
    texto: `${turnoDe(pos)} Si la entrada en la última fila es mate, hazla. Si algo lo impide, dilo.`,
    vista: vistaDe(r),
    accion: { tipo: 'jugada', ninguna: 'No funciona' },
    revisa: ([x]) => {
      if (x === 'ninguna') return yes ? { bien: false, clase: 'candidata-omitida', texto: 'Sí funciona. Revisa qué torre o dama puede llegar a la última fila.' } : { bien: true, texto: `Tras ${quoted(pos, uci, notacion)}, el rival contesta ${quoted(play(pos, uci), reply!, notacion)}.` };
      return juzgaMate(pos, x!, notacion, 'Mate del pasillo: sus propios peones encierran al rey.');
    },
    correcta: yes ? [mates[0]!] : ['ninguna'],
    solucion: yes ? { texto: `Era ${quoted(pos, mates[0]!, notacion)}.`, vista: { fen: fenOf(play(pos, mates[0]!)), ultima: mates[0]! } } : { texto: `No funciona: ${quoted(play(pos, uci), reply!, notacion)}.`, vista: { flechas: [flecha(uci), flecha(reply!, 'defiende')] } },
    pista: '¿Qué piezas del rival vigilan su última fila?',
    engano: !yes,
    ...(how ? { razon: ([x]) => (x === 'ninguna' ? { pregunta: '¿Qué lo impide?', opciones: Object.entries(IMPIDE).map(([k, texto]) => ({ id: k, texto })), correcta: how, explica: `${IMPIDE[how]}: ${quoted(play(pos, uci), reply!, notacion)}.` } : undefined) } : {}),
  };
};
const unSoloMotivo = (r: Real) => impedimentos(posicionDe(r), r.s!).length === 1;
export const matePasillo: Leccion = {
  id: 'mate-pasillo',
  finito: true,
  datos: carga('pasillo'),
  tareas: { funciona, dos },
  pasos: [
    idea('Concepto', 'Encerrado por sus propios peones', ['Después de enrocar, los tres peones protegen al rey, pero también le cierran el paso.', 'Si una torre o una dama entra en la última fila y nadie la captura ni se interpone, es mate. Se llama mate del pasillo.'], { fen: '6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1', previa: ['e1e8'] }),
    haz('funciona|=6k1/5ppp/8/8/8/2Q5/5PPP/6K1 w - - 0 1|c3c8'),
    idea('Contraste', 'Alguien vigila la última fila', ['Con una torre negra en b8, entrar en e8 solo pierde la torre.', 'Señal de que sí funciona: ninguna pieza vigila esa fila y ningún peón del rey se ha movido.'], { fen: '1r4k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1', previa: ['e1e8', 'b8e8'] }),
    haz('funciona|=6k1/5pp1/7p/8/8/8/5PPP/3R2K1 w - - 0 1|d1d8'),
    haz('dos|=2r3k1/5ppp/8/8/8/8/4R3/K3R3 w - - 0 1|e2e8'),
  ],
  bloques: {
    propia: [claveDe('funciona', 'pasillo', ['uno'], [0, 2]), claveDe('funciona', 'pasillo', ['no'], [0, 2], unSoloMotivo), claveDe('dos', 'pasillo', ['dos'], [0, 2]), claveDe('funciona', 'pasillo', ['uno'], [0, 2]), claveDe('funciona', 'pasillo', ['no'], [0, 2], unSoloMotivo), claveDe('dos', 'pasillo', ['dos'], [0, 2])],
    examen: ['uno', 'uno', 'uno'].map((t) => claveDe('funciona', 'pasillo', [t], [1, 2])).concat(['no', 'no'].map((t) => claveDe('funciona', 'pasillo', [t], [1, 2], unSoloMotivo)), ['dos', 'dos', 'dos'].map((t) => claveDe('dos', 'pasillo', [t], [1, 2]))),
    repaso: [claveDe('funciona', 'pasillo', ['uno'], [1, 2]), claveDe('funciona', 'pasillo', ['no'], [1, 2], unSoloMotivo), claveDe('dos', 'pasillo', ['dos'], [1, 2]), claveDe('dos', 'pasillo', ['dos'], [1, 2])],
  },
  reglas: { propia: { total: 6, aciertos: 4 }, examen: { total: 8, aciertos: 7, enganos: 2 }, repaso: { total: 4, aciertos: 3 } },
};

/** `respuestas|clave|jugada`: todas las respuestas legales a un jaque. */
const respuestas: Constructor = ([key, given], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const uci = given || r.s!;
  const after = play(pos, uci);
  const right = legalMoves(after);
  return {
    id,
    titulo: 'Encuentra todas las respuestas',
    texto: `Acabas de dar jaque con ${quoted(pos, uci, notacion)}. Haz, una por una, todas las jugadas legales del rival.`,
    vista: { fen: fenOf(pos), previa: [uci], orientacion: pos.turn },
    accion: { tipo: 'todas', ninguna: 'Ya están todas' },
    revisa: (x) => {
      const missing = right.filter((u) => !x.includes(u));
      return missing.length === 0 ? { bien: true, texto: `${right.length === 1 ? 'Solo había una' : `Eran ${right.length}`}. Una respuesta sin revisar puede echar abajo todo el cálculo.` } : { bien: false, clase: 'calculo-incompleto', repasar: 'jaque', texto: `Falta${missing.length > 1 ? 'n' : ''} ${missing.length}. Revisa las tres maneras: mover el rey, capturar e interponer.` };
    },
    correcta: right,
    solucion: { texto: `Respuestas legales: ${list(right.map((u) => quoted(after, u, notacion)))}.`, vista: { fen: fenOf(after), ultima: uci, flechas: right.map((u) => flecha(u, 'defiende')) } },
    pista: 'Mover el rey, capturar a la que da jaque, interponer.',
  };
};
const pocasRespuestas = (r: Real) => { const after = play(posicionDe(r), r.s!); const n = legalMoves(after).length; return after.isCheck() && n >= 2 && n <= 6; };
const deDos = (parte: number) => claveDe('dos', 'mate2', ['dos'], [parte, 4]);
const deRespuestas = (parte: number) => claveDe('respuestas', 'mate2', ['dos'], [parte, 4], pocasRespuestas);
export const mateEnDos: Leccion = {
  id: 'mate-en-dos',
  finito: true,
  datos: carga('mate2'),
  tareas: { dos, respuestas },
  pasos: [
    idea('Concepto', 'Una línea forzada', ['Un jaque deja pocas respuestas. Si solo hay una, esa jugada es forzada y puedes calcular más lejos.', 'Aquí la torre entra en e8. La única respuesta es capturarla, y la segunda torre recaptura con mate. Una línea es esa secuencia imaginada.'], { fen: '2r3k1/5ppp/8/8/8/8/4R3/K3R3 w - - 0 1', previa: ['e2e8', 'c8e8', 'e1e8'] }),
    haz('respuestas|=3r2k1/5ppp/8/8/8/8/4R3/K3R3 w - - 0 1|e2e8'),
    idea('Método', 'Contra todas, no solo contra una', ['Aquí la dama da jaque en b8. El alfil puede interponerse en c8 o en e8, y en los dos casos la dama lo captura con mate.', 'Para cada jaque, enumera todas las respuestas legales. Si contra una sola no hay mate, busca otra primera jugada.'], { fen: '6k1/3b1ppp/8/8/1Q6/8/5PPP/6K1 w - - 0 1', flechas: [{ desde: 'b4', hasta: 'b8', papel: 'ataca', numero: 1 }, { desde: 'd7', hasta: 'c8', papel: 'defiende' }, { desde: 'd7', hasta: 'e8', papel: 'defiende' }] }),
    haz('respuestas|=1r4k1/6pp/4R3/8/8/8/5PPP/4Q1K1 w - - 0 1|e6e8'),
    haz('dos|=1r4k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1|d2d8'),
  ],
  bloques: {
    propia: [deRespuestas(0), deDos(1), deRespuestas(0), deDos(1), deDos(1), deDos(1)],
    examen: [deRespuestas(0), deRespuestas(0), ...Array.from({ length: 7 }, (_, i) => deDos(2 + (i % 2)))],
    repaso: [deRespuestas(0), deDos(2), deDos(3), deDos(2)],
  },
  reglas: { propia: { total: 6, aciertos: 4 }, examen: { total: 9, aciertos: 7, previstas: 5 }, repaso: { total: 4, aciertos: 3 } },
};

// --- Defenderse

const DEFENSA: Record<Defensa, string> = { cubre: 'Cubrir la casilla donde daría mate', captura: 'Capturar a la pieza que daría mate', interpone: 'Interponer algo en su camino', escape: 'Darle al rey una casilla de escape' };
const opcionesDefensa = Object.entries(DEFENSA).map(([k, texto]) => ({ id: k, texto }));
/** `amenazan|clave|mate`: señalar el mate del rival. */
const amenazan: Constructor = ([key, given], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const other = passTurn(pos);
  const right = given ? matesInOne(other) : [r.s!];
  return {
    id,
    titulo: '¿Con qué mate te amenazan?',
    texto: `Llevas las ${pos.turn === 'white' ? 'blancas' : 'negras'}. Si al rival le tocara otra vez, ¿qué jugada sería mate? Hazla.`,
    vista: { ...vistaDe(r), pasa: true, orientacion: pos.turn },
    accion: { tipo: 'jugada' },
    revisa: ([x]) => (play(other, x!).isCheckmate() ? { bien: true, texto: 'Ese es el mate que hay que evitar.' } : { bien: false, clase: 'amenaza-no-vista', repasar: 'amenaza', texto: porQueNoEsMate(other, x!, notacion) }),
    correcta: [right[0]!],
    solucion: { texto: `La amenaza es ${quoted(other, right[0]!, notacion)}.`, vista: { flechas: [flecha(right[0]!, 'defiende')] } },
    pista: 'Prueba todos los jaques del rival.',
  };
};
/** `defiende|clave`: evitar el mate y decir cómo. */
const defiende: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const threat = r.s ?? matesInOne(passTurn(pos))[0]!;
  const ok = r.j ? buenas(r.j) : legalMoves(pos).filter((u) => comoDefiende(pos, u, threat));
  const best = r.j ? mejor(r.j) : ok[0]!;
  const said = loQueHace(passTurn(pos), threat, notacion);
  return {
    id,
    titulo: 'Defiéndete del mate',
    texto: `${turnoDe(pos)} El rival amenaza mate en una. Encuentra una defensa que funcione y no pierda de otra forma.`,
    vista: vistaDe(r),
    accion: { tipo: 'jugada' },
    revisa: ([x]) => {
      if (ok.includes(x!)) return { bien: true, texto: `El rival amenazaba ${said}. Ya no puede.` };
      const after = play(pos, x!);
      const mates = matesInOne(after);
      if (mates.length > 0) return { bien: false, clase: mates.includes(threat) ? 'amenaza-no-vista' : 'calculo-incompleto', repasar: 'amenaza', texto: `El mate sigue ahí: ${quoted(after, mates[0]!, notacion)}. Comprueba tu defensa como si fueras el rival.` };
      const reply = r.j?.[x!]?.[1];
      return { bien: false, clase: 'calculo-incompleto', texto: `Evitas ese mate, pero pierdes por otro lado.${reply ? ` El rival responde ${loQueHace(after, reply, notacion)}.` : ''}` };
    },
    correcta: [best],
    solucion: { texto: `Amenazaba ${said}. La mejor defensa es ${quoted(pos, best, notacion)}: ${DEFENSA[comoDefiende(pos, best, threat)!].toLowerCase()}.`, vista: { flechas: [flecha(best), flecha(threat, 'defiende')] } },
    pista: `El mate sería ${quoted(passTurn(pos), threat, notacion)}.`,
    razon: ([x]) => { const kind = comoDefiende(pos, x!, threat); return kind && { pregunta: '¿Qué hace tu defensa?', opciones: opcionesDefensa, correcta: kind, explica: `Tu jugada sirve para esto: ${DEFENSA[kind].toLowerCase()}.` }; },
  };
};
/** `sinmate|bando|n`: aguantar una partida en la que el rival busca el mate del pastor. `n` distingue una de otra. */
const sinMate: Constructor = ([side], id) => ({
  id,
  titulo: 'Sobrevive al ataque temprano',
  texto: 'El rival intentará el mate del pastor. Llega a 10 jugadas tuyas sin recibir mate, o gana antes.',
  vista: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
  accion: { tipo: 'partida', meta: { bando: side === 'n' ? 'black' : 'white', gana: 'sin-mate', maximo: 10, nivel: 2, apertura: 'pastor' } },
  revisa: ([r]) => (r === 'ganada' ? { bien: true, texto: 'Preguntar por el mate después de cada jugada rival funciona.' } : { bien: false, clase: 'amenaza-no-vista', repasar: 'defender-mate', texto: `Cuando la dama y el alfil apunten a ${side === 'n' ? 'f7' : 'f2'}, atiende eso antes que nada.` }),
  correcta: ['ganada'],
  solucion: { texto: 'Saca un caballo que le tape el paso a la dama, o avanza un peón que cierre la diagonal del alfil o ataque a la dama.' },
});
export const defenderMate: Leccion = {
  id: 'defender-mate',
  finito: true,
  datos: carga('defender'),
  tareas: { amenazan, defiende },
  pasos: [
    idea('Concepto', 'Pregunta siempre por el mate', ['Si el rival jugara otra vez, ¿tendría mate? Aquí la torre negra amenaza entrar en d1.', 'Hay cuatro defensas: cubrir esa casilla, capturar la pieza, interponer algo o darle al rey una casilla de escape.'], { fen: '3r2k1/5ppp/8/8/8/8/R4PPP/6K1 w - - 0 1', flechas: [{ desde: 'd8', hasta: 'd1', papel: 'defiende' }] }),
    haz('amenazan|=6k1/5ppp/8/8/8/8/r4PPP/6K1 w - - 0 1|x'),
    idea('Ejemplo', 'Un poco de aire', ['Avanzar un peón junto al rey le da una casilla de escape. Después de mover el peón a h3, si la torre entra en d1, el rey sale a h2.'], { fen: '3r2k1/5ppp/8/8/8/8/R4PPP/6K1 w - - 0 1', previa: ['h2h3'], destinos: ['h2'] }),
    haz('defiende|=3r2k1/5ppp/8/8/8/8/R4PPP/6K1 w - - 0 1'),
    haz('defiende|=6k1/5ppp/3b4/7q/8/8/3N1PPP/5RK1 w - - 0 1'),
  ],
  bloques: {
    propia: [claveDe('amenazan', 'defender', ['captura', 'cubre'], [0, 3]), claveDe('defiende', 'defender', ['escape'], [1, 3]), claveDe('defiende', 'defender', ['captura'], [1, 3]), claveDe('amenazan', 'defender', ['escape', 'interpone'], [0, 3]), claveDe('defiende', 'defender', ['cubre'], [1, 3]), claveDe('defiende', 'defender', ['interpone'], [1, 3])],
    examen: ['captura', 'captura', 'cubre', 'cubre', 'interpone', 'interpone', 'escape', 'escape'].map((t) => claveDe('defiende', 'defender', [t], [2, 3])),
    repaso: ['captura', 'cubre', 'interpone', 'escape'].map((t) => claveDe('defiende', 'defender', [t], [2, 3])),
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

const deTemprano = (kind: string, tipos: string[], parte: [number, number] = [0, 1]) => claveDe(kind, 'temprano', tipos, parte);
export const matesTempranos: Leccion = {
  id: 'mates-tempranos',
  finito: true,
  datos: carga('temprano'),
  tareas: { mate, defiende, sinmate: sinMate },
  pasos: [
    idea('Concepto', 'El mate del pastor', ['Al inicio, f7 y f2 solo los defiende el rey. La dama y el alfil apuntan juntos a f7: la dama captura ahí con apoyo del alfil.', 'Mira la posición: el caballo negro salió a f6 sin ver la amenaza, y fue mate.'], { fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', previa: ['g8f6', 'h5f7'] }),
    haz('mate|=rn1qkbnr/pbp2ppp/1p1p4/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4'),
    idea('Defensa', 'Corta la línea o defiende el punto', ['El peón a g6 cierra el paso de la dama y además la ataca. La dama tiene que irse.', 'También sirve defender f7 con otra pieza. Después de tu defensa, busca otra vez el mate: a veces cambia de camino.'], { fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', previa: ['g7g6'] }),
    haz('defiende|=r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3'),
    idea('Concepto', 'El mate del loco', ['Es el mate más rápido posible. Las blancas movieron los peones f y g, y abrieron la diagonal de su rey. La dama entra en h4 y termina.', 'Al principio, no muevas esos dos peones sin una razón. Y no busques estos mates como plan: si el rival se defiende, tu dama queda expuesta.'], { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', previa: ['f2f3', 'e7e5', 'g2g4', 'd8h4'] }),
    haz('mate|=rnbqkbnr/ppppp2p/5p2/6p1/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 3'),
  ],
  bloques: {
    propia: [deTemprano('defiende', ['pastor'], [0, 2]), deTemprano('mate', ['mate-loco', 'mate-loco-n'], [0, 2]), deTemprano('defiende', ['pastor-n'], [0, 2]), deTemprano('defiende', ['loco', 'loco-n'], [0, 2]), deTemprano('mate', ['mate-pastor', 'mate-pastor-n'], [0, 2])],
    examen: [deTemprano('defiende', ['pastor'], [1, 2]), deTemprano('defiende', ['pastor-n'], [1, 2]), deTemprano('defiende', ['pastor', 'pastor-n'], [1, 2]), deTemprano('defiende', ['loco'], [1, 2]), deTemprano('defiende', ['loco-n'], [1, 2]), deTemprano('mate', ['mate-pastor', 'mate-pastor-n', 'mate-loco', 'mate-loco-n'], [1, 2]), (azar) => `sinmate|${azar() < 0.5 ? 'n' : 'b'}|${Math.floor(azar() * 1_000_000)}`],
    repaso: [deTemprano('defiende', ['pastor'], [1, 2]), deTemprano('defiende', ['pastor-n'], [1, 2]), deTemprano('defiende', ['loco', 'loco-n'], [1, 2]), deTemprano('mate', ['mate-pastor', 'mate-pastor-n'], [1, 2])],
  },
  reglas: reglas([5, 4], [7, 6], [4, 3]),
};
