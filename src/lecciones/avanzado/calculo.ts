/** Etapa 5: visualizar, listar candidatas, ordenar ramas, parar a tiempo y comparar. */
import type { Chess } from 'chessops/chess';
import { parseSquare } from 'chessops/util';
import { carga, posicionDe } from '../../content/reales.ts';
import type { Lote, Real } from '../../content/types.ts';
import { piecesAt, san } from '../../rules/names.ts';
import { fenOf, legalMoves, load, material, matesInOne, play } from '../../rules/position.ts';
import { apunta, destino, origen } from '../../rules/temas.ts';
import type { Constructor, Razon, Tarea } from '../../tareas/types.ts';
import { haz, idea, reglas } from '../comun.ts';
import { puntos } from '../seguridad.ts';
import type { Leccion } from '../types.ts';
import { aceptadas, bandoDe, capitalize, completa, de, encuentra, flecha, laMejor, lineaEscrita, list, loQueHace, mezcla, pieceAt, pregunta, quoted, trae, turnoDe, vistaDe, type Encuentra } from './comun.ts';
import { cobra } from './tactica.ts';

const lead = (p: Chess, color: 'white' | 'black') => material(p, color) - material(p, color === 'white' ? 'black' : 'white');
const imagina = (pos: Chess, line: string[], n: Parameters<typeof lineaEscrita>[2]) => `Imagina estas jugadas sin mover nada: ${lineaEscrita(pos, line, n)}.`;

// --- Visualizar

/** Piezas del rival que ataca la pieza de `square`. */
const presas = (pos: Chess, square: string): string[] => { const mine = pos.board.get(parseSquare(square)!)!; return apunta(pos, square).filter((s) => pos.board[mine.color === 'white' ? 'black' : 'white'].has(parseSquare(s)!)); };
/** Dos o tres jugadas de la línea guardada: siempre termina con una propia. */
const tramo = (r: Real) => r.l!.slice(0, 3);
/** `ataca|clave`: qué ataca la última pieza, sin ver las jugadas en el tablero. */
const queAtaca: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const line = tramo(r);
  const end = line.reduce(play, pos);
  const last = destino(line.at(-1)!);
  const right = presas(end, last);
  const said = `La última pieza queda en ${last} y ataca ${piecesAt(end, right, notacion)}.`;
  return {
    id, titulo: 'Imagina y señala', texto: `${imagina(pos, line, notacion)} ¿Qué piezas del rival ataca la que movió al final? Toca las casillas donde estarían.`,
    vista: vistaDe(r), accion: { tipo: 'casillas', varias: true },
    revisa: (x) => {
      const extra = x.filter((s) => !right.includes(s));
      const missing = right.filter((s) => !x.includes(s));
      if (extra.length + missing.length === 0) return { bien: true, texto: said };
      return { bien: false, clase: 'calculo-incompleto', sobran: extra, texto: `${extra.length > 0 ? 'Alguna no está ahí o no queda atacada. ' : ''}${missing.length > 0 ? 'Falta al menos una. ' : ''}Repite las jugadas despacio, una por una.` };
    },
    correcta: right, solucion: { texto: said, vista: { fen: fenOf(end), destinos: right, foco: last, previa: [] } },
    pista: `La última pieza termina en ${last}. ¿Qué líneas o saltos tiene desde ahí?`,
  };
};
const visualizaFiltro = (r: Real) => { const line = tramo(r); if (line.length < 3) return false; const end = line.reduce(play, posicionDe(r)); return !end.isEnd() && presas(end, destino(line[2]!)).length > 0; };
/** `cuenta|clave`: material al final de la línea completa. */
const cuentaFinal: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const end = r.l!.reduce(play, pos);
  const change = lead(end, pos.turn) - lead(pos, pos.turn);
  const values = [...new Set([change, ...[change - 2, change + 2, change - 3, change + 3].filter((x) => x !== change)])].slice(0, 4).sort((a, b) => a - b);
  const text = (x: number) => (x === 0 ? 'Nada: queda igual' : x > 0 ? `Gana ${puntos(x)}` : `Pierde ${puntos(-x)}`);
  const last = destino(r.l!.at(-1)!);
  const others = mezcla([...new Set(r.l!.flatMap((u) => [origen(u), destino(u)]))].filter((s) => s !== last), r.id).slice(0, 3);
  return pregunta(id, {
    titulo: 'Cuenta sin mover', texto: `${imagina(pos, r.l!, notacion)} Entre el principio y el final, ¿qué gana o pierde quien juega primero?`,
    vista: vistaDe(r), opciones: values.map((x) => ({ id: String(x), texto: text(x) })), correcta: String(change),
    explica: `Las blancas terminan con ${material(end, 'white')} y las negras con ${material(end, 'black')}. Al principio eran ${material(pos, 'white')} y ${material(pos, 'black')}.`,
    falla: 'Anota mentalmente cada captura: quién capturó y qué valía.', clase: 'calculo-incompleto', repasar: 'contar', pista: 'Solo cambian la cuenta las capturas. Recorre la línea y suma cada una.',
    solucion: { fen: fenOf(end), previa: [] },
    razon: { pregunta: '¿En qué casilla quedó la última pieza que movió?', opciones: mezcla([last, ...others], `${r.id}c`).map((s) => ({ id: s, texto: s })), correcta: last, explica: `La última jugada fue ${san(r.l!.slice(0, -1).reduce(play, pos), r.l!.at(-1)!, notacion)}.` },
  });
};
const cuentaFiltro = (r: Real) => r.l!.length <= 5 && r.l!.length >= 3 && !r.l!.reduce(play, posicionDe(r)).isEnd() && r.l!.every((u) => u.length === 4);
const deAtaca = (parte: [number, number], lotes: Lote[] = ['combinacion']) => de('ataca', lotes[0]!, ['dos', 'caballo', 'dama', 'captura', 'desvia'], parte, undefined, visualizaFiltro);
const deCuenta = (lote: Lote, tipos: string[], parte: [number, number]) => de('cuenta', lote, tipos, parte, undefined, cuentaFiltro);
export const visualizar: Leccion = {
  id: 'visualizar', finito: true, datos: carga('combinacion', 'defensor', 'sacrificio'), tareas: { ataca: queAtaca, cuenta: cuentaFinal },
  pasos: [
    idea('Concepto', 'Un tablero en la cabeza', ['Calcular es ver posiciones que todavía no existen. A eso se le llama visualizar.', 'Practica así: lee una jugada, di qué pieza sale y dónde queda, y solo entonces pasa a la siguiente. Aquí las piezas no se moverán: tú las mueves en la mente.'], { fen: '6k1/1p3ppp/2n5/8/B2b4/8/5PPP/3R2K1 w - - 0 1' }),
    haz('cuenta|=6k1/1p3ppp/2n5/8/B2b4/8/5PPP/3R2K1 w - - 0 1=a4c6 b7c6 d1d4'),
    idea('Método', 'Borra lo que ya no está', ['El error más común es seguir viendo una pieza capturada, o verla en su casilla anterior.', 'Al terminar haz un inventario corto: dónde quedó la última pieza, qué ataca y si hay jaque.'], { fen: 'r3k3/8/8/3N4/8/8/5PPP/6K1 w - - 0 1' }),
    haz('ataca|=3qk2r/8/8/8/4N3/8/5PPP/6K1 w - - 0 1=e4d6 e8e7 d6b7'),
  ],
  bloques: {
    propia: [deAtaca([0, 3]), deCuenta('defensor', ['captura', 'desvia'], [0, 4]), deAtaca([0, 3], ['defensor']), deCuenta('defensor', ['captura', 'desvia'], [1, 4]), deAtaca([0, 3]), deCuenta('sacrificio', ['material'], [1, 4])],
    examen: [deAtaca([1, 3]), deAtaca([2, 3]), deAtaca([1, 3], ['defensor']), deAtaca([2, 3], ['defensor']), deCuenta('defensor', ['captura', 'desvia'], [2, 4]), deCuenta('defensor', ['captura', 'desvia'], [3, 4]), deCuenta('sacrificio', ['material'], [2, 4]), deCuenta('sacrificio', ['material'], [3, 4])],
    repaso: [deAtaca([1, 3]), deAtaca([2, 3], ['defensor']), deCuenta('defensor', ['captura', 'desvia'], [3, 4]), deCuenta('sacrificio', ['material'], [2, 4])],
  },
  reglas: reglas([6, 4], [8, 6], [4, 3]),
};

// --- Candidatas

const jaquesDe = (pos: Chess) => legalMoves(pos).filter((u) => play(pos, u).isCheck());
const llegadas = (moves: string[]) => [...new Set(moves.map(destino))].sort();
const capturasDe = (pos: Chess) => legalMoves(pos).filter((u) => pos.board.get(parseSquare(destino(u))!));
/** `lista|clave|que`: marcar todos los jaques o todas las capturas. */
const lista: Constructor = ([key, what], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const moves = what === 'jaques' ? jaquesDe(pos) : capturasDe(pos);
  const right = llegadas(moves);
  const said = `${what === 'jaques' ? 'Jaques' : 'Capturas'}: ${list(moves.map((u) => san(pos, u, notacion)))}.`;
  return {
    id, titulo: what === 'jaques' ? 'Encuentra todos los jaques' : 'Encuentra todas las capturas',
    texto: `${turnoDe(pos)} ${what === 'jaques' ? 'Toca cada casilla a la que puede llegar una pieza dando jaque, aunque la jugada parezca mala.' : 'Toca cada pieza del rival que puedes capturar, aunque no convenga.'}`,
    vista: vistaDe(r), accion: { tipo: 'casillas', varias: true },
    revisa: (x) => {
      const extra = x.filter((s) => !right.includes(s));
      const missing = right.filter((s) => !x.includes(s));
      if (extra.length + missing.length === 0) return { bien: true, texto: said };
      return { bien: false, clase: 'candidata-omitida', sobran: extra, texto: `${extra.length > 0 ? 'Marcaste alguna que no cumple. ' : ''}${missing.length > 0 ? `Te falta${missing.length > 1 ? 'n' : ''} ${missing.length}. Recorre tus piezas una por una.` : ''}` };
    },
    correcta: right, solucion: { texto: said, vista: { destinos: right, flechas: moves.map((u) => flecha(u)) } },
    pista: `Son ${right.length} casilla${right.length > 1 ? 's' : ''}. Recorre tus piezas en orden: dama, torres, alfiles, caballos, peones y rey.`,
  };
};
const TIPO: Record<string, string> = { jaque: 'Un jaque', captura: 'Una captura', tranquila: 'Una jugada tranquila: ni jaque ni captura' };
const tipoDe = (pos: Chess, u: string) => (play(pos, u).isCheck() ? 'jaque' : pos.board.get(parseSquare(destino(u))!) ? 'captura' : 'tranquila');
const quePide: Encuentra['razon'] = (pos, r) => ({ pregunta: '¿Qué clase de jugada era?', opciones: Object.entries(TIPO).map(([k, texto]) => ({ id: k, texto })), correcta: tipoDe(pos, r.l![0]!), explica: 'Por eso la lista debe incluir las tres clases antes de elegir.' });
/** Diagnóstico común de los ejercicios que piden candidatas. */
export const conCandidatas = (build: Constructor): Constructor => (parts, id, notacion) => {
  const t = build(parts, id, notacion);
  const r = trae(parts[0]!);
  const pos = posicionDe(r);
  const ok = aceptadas(r);
  const best = laMejor(r);
  return {
    ...t, candidatas: true,
    diagnostica: ([x], { candidatas }) => {
      if (ok.includes(x!)) return undefined;
      if (!candidatas.some((c) => ok.includes(c))) return { clase: 'candidata-omitida', titulo: 'Te faltó una candidata', texto: `${quoted(pos, best, notacion)} no estaba entre las que anotaste. ${{ jaque: 'Era un jaque: van siempre en la lista.', captura: 'Era una captura: van siempre en la lista.', tranquila: 'No era jaque ni captura. Agrega a tu lista las jugadas que quitan una salida o crean una amenaza.' }[tipoDe(pos, best)]}` };
      return { clase: 'calculo-incompleto', titulo: 'La tenías en la lista', texto: `Anotaste ${quoted(pos, best, notacion)} y elegiste otra. Calcula cada candidata hasta el final antes de decidir.` };
    },
  } satisfies Tarea;
};
const elige: Constructor = conCandidatas(encuentra({
  titulo: 'Haz tu lista y elige', texto: 'La mejor puede ser forzada o tranquila.',
  explica: (pos, r) => `${{ jaque: 'Era un jaque.', captura: 'Era una captura.', tranquila: 'No captura ni da jaque: crea una amenaza que el rival no puede atender.' }[tipoDe(pos, r.l![0]!)]} ${cobra(pos, r)}`,
  pista: (pos, r) => `Lo que buscas es ${TIPO[tipoDe(pos, r.l![0]!)]!.toLowerCase()}.`, razon: quePide,
}));
const pocos = (what: string) => (r: Real) => { const pos = posicionDe(r); const n = llegadas(what === 'jaques' ? jaquesDe(pos) : capturasDe(pos)).length; return n >= 2 && n <= 6; };
const deLista = (what: string, parte: [number, number]) => de('lista', 'combinacion', ['dos'], parte, () => `|${what}`, pocos(what));
const deElige = (lote: Lote, tipos: string[], parte: [number, number]) => de('elige', lote, tipos, parte);
export const candidatasAmplias: Leccion = {
  id: 'candidatas-amplias', finito: true, datos: carga('combinacion', 'tranquila', 'sacrificio'), tareas: { lista, elige },
  pasos: [
    idea('Método', 'Primero la lista completa', ['Antes de calcular, apunta todos los jaques y todas las capturas. Todos, hasta los que parecen absurdos: muchos sacrificios se ven absurdos.', 'Estas son jugadas forzadas: obligan al rival a contestar algo concreto.'], { fen: '6k1/5ppp/8/8/8/8/5PPP/R2Q2K1 w - - 0 1', flechas: [{ desde: 'd1', hasta: 'd8', papel: 'ataca' }, { desde: 'a1', hasta: 'a8', papel: 'ataca' }] }),
    haz('lista|=r5k1/5ppp/8/3N4/8/8/5PPP/3Q2K1 w - - 0 1|jaques'),
    idea('Método', 'Después las tranquilas', ['Si ningún jaque ni captura funciona, busca una jugada que cree una amenaza o quite una salida.', 'Aquí el rey blanco se acerca sin dar jaque. Al rey negro le queda una sola casilla, h7, y después la torre da mate en h1.'], { fen: '7k/8/5K2/8/8/8/8/R7 w - - 0 1', flechas: [{ desde: 'f6', hasta: 'f7', papel: 'ataca' }] }),
    haz('elige|=7k/8/5K2/8/8/8/8/R7 w - - 0 1=f6f7 h8h7 a1h1'),
  ],
  bloques: {
    propia: [deLista('jaques', [0, 3]), deElige('tranquila', ['tranquila'], [0, 3]), deLista('capturas', [0, 3]), deElige('combinacion', ['dos'], [0, 3]), deElige('tranquila', ['tranquila'], [0, 3]), deLista('jaques', [0, 3])],
    examen: [deLista('jaques', [1, 3]), deLista('capturas', [2, 3]), deLista('jaques', [2, 3]), deElige('tranquila', ['tranquila'], [1, 3]), deElige('tranquila', ['tranquila'], [2, 3]), deElige('combinacion', ['dos'], [1, 3]), deElige('sacrificio', ['material'], [3, 4]), deElige('combinacion', ['dos'], [2, 3])],
    repaso: [deLista('jaques', [1, 3]), deLista('capturas', [2, 3]), deElige('tranquila', ['tranquila'], [1, 3]), deElige('combinacion', ['dos'], [2, 3])],
  },
  reglas: reglas([6, 4], [8, 6], [4, 3]),
};

// --- Árbol

/** `rama|clave|respuesta`: el mate que corresponde a una respuesta concreta. */
const rama: Constructor = ([key, reply], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const [first] = r.l!;
  const after = play(pos, first!);
  const here = play(after, reply!);
  const mate = matesInOne(here)[0]!;
  const others = (r.q ?? legalMoves(after)).filter((q) => q !== reply).map((q) => { const p = play(after, q); return san(p, matesInOne(p)[0]!, notacion); });
  const right = san(here, mate, notacion);
  const all = matesInOne(here).map((u) => san(here, u, notacion));
  const extra = legalMoves(here).filter((u) => play(here, u).isCheck()).map((u) => san(here, u, notacion));
  const wrong = mezcla([...new Set([...others, ...extra])].filter((s) => !all.includes(s)), r.id + reply!).slice(0, 3);
  return pregunta(id, {
    titulo: 'Una rama a la vez', texto: `${turnoDe(pos)} Juegas ${quoted(pos, first!, notacion)}. Si el rival contesta ${quoted(after, reply!, notacion)}, ¿con qué das mate?`,
    vista: { ...vistaDe(r), flechas: [flecha(first!)] },
    opciones: mezcla([right, ...wrong], r.id + reply! + 'o').map((s) => ({ id: s, texto: s })), correcta: right,
    explica: `Contra ${quoted(after, reply!, notacion)}, el mate es ${right}. Otra respuesta pediría otro mate.`, falla: 'Ese remate no sirve en esta rama. Imagina de nuevo la posición después de la respuesta.',
    clase: 'calculo-incompleto', repasar: 'visualizar', pista: `Fíjate en lo que cambió con ${quoted(after, reply!, notacion)}: ¿qué salida tapó o qué dejó de cuidar?`,
    solucion: { fen: fenOf(here), previa: [mate], flechas: [] },
  });
};
/** `ramas|clave`: cuántas respuestas legales hay que revisar. */
const cuantas: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const after = play(pos, r.l![0]!);
  const replies = legalMoves(after);
  return pregunta(id, {
    titulo: '¿Cuántas ramas hay?', texto: `Juegas ${quoted(pos, r.l![0]!, notacion)}. ¿Cuántas jugadas legales tiene el rival para contestar?`,
    vista: { ...vistaDe(r), flechas: [flecha(r.l![0]!)] }, opciones: ['1', '2', '3', '4'].map((x) => ({ id: x, texto: x })), correcta: String(replies.length),
    explica: `${replies.length === 1 ? 'Es' : 'Son'}: ${list(replies.map((u) => san(after, u, notacion)))}.`, clase: 'calculo-incompleto', repasar: 'jaque',
    falla: 'Revisa otra vez: mover el rey, capturar e interponer.', pista: 'Si es jaque: mover el rey, capturar al que da jaque o interponer. Si no lo es, cuenta también las demás piezas.', solucion: { fen: fenOf(after), previa: [], flechas: replies.map((u) => flecha(u, 'defiende')) },
  });
};
const remata = completa({ titulo: 'Mate en todas las ramas', explica: () => 'Funcionaba contra cualquier respuesta.', prevision: true, pista: (pos, r, n) => `La primera jugada es de ${pieceAt(pos, origen(r.l![0]!), n)}.` });
const deRama = (parte: [number, number], i: number) => de('rama', 'ramas', ['dos'], parte, (r) => `|${r.q![i % r.q!.length]}`);
export const arbol: Leccion = {
  id: 'arbol', finito: true, datos: carga('ramas'), tareas: { rama, cuantas, remata },
  pasos: [
    idea('Concepto', 'De cada respuesta nace una rama', ['Juegas una vez y el rival elige. Cada respuesta posible abre una secuencia distinta: a cada una se le llama variante.', 'Aquí al rey negro solo le queda ir a h7: una rama y nada más. Por eso convienen las jugadas que dejan pocas respuestas.'], { fen: '7k/8/5K2/8/8/8/8/R7 w - - 0 1', previa: ['f6f7'] }),
    haz('cuantas|=6k1/5ppp/8/8/8/8/2r2PPP/R5K1 b - - 0 1=c2c1'),
    idea('Método', 'Termina una y regresa', ['Sigue una rama hasta el final, resume la conclusión en una frase y vuelve a la posición inicial. Después empieza la siguiente.', 'Tu jugada es buena solo si funciona en todas.'], { fen: 'r4rk1/5Npp/8/8/8/1Q6/6PP/7K w - - 0 1', flechas: [{ desde: 'f7', hasta: 'h6', papel: 'ataca', numero: 1 }] }),
    haz('remata|=7k/8/5K2/8/8/8/8/R7 w - - 0 1=f6f7 h8h7 a1h1'),
  ],
  bloques: {
    propia: [de('cuantas', 'ramas', ['dos'], [0, 4]), deRama([1, 4], 0), deRama([1, 4], 1), de('remata', 'ramas', ['dos'], [1, 4]), de('remata', 'ramas', ['tres'], [0, 3]), deRama([1, 4], 0)],
    examen: [de('cuantas', 'ramas', ['dos'], [2, 4]), deRama([2, 4], 0), deRama([3, 4], 1), deRama([2, 4], 1), de('remata', 'ramas', ['dos'], [3, 4]), de('remata', 'ramas', ['tres'], [1, 3]), de('remata', 'ramas', ['tres'], [2, 3]), de('remata', 'ramas', ['tres'], [1, 3])],
    repaso: [deRama([2, 4], 0), deRama([3, 4], 1), de('remata', 'ramas', ['tres'], [1, 3]), de('remata', 'ramas', ['tres'], [2, 3])],
  },
  reglas: reglas([6, 4], [8, 6], [4, 3]),
};

// --- Cuándo parar

const saldoDe = (pos: Chess) => { const d = lead(pos, 'white'); return d === 0 ? 'igual' : d > 0 ? 'white' : 'black'; };
/** `para|clave`: ¿ya se puede evaluar? */
const para: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const calm = r.t === 'si';
  const move = calm ? undefined : Object.keys(r.j!)[0]!;
  const razon: Razon = calm
    ? { pregunta: 'Entonces evalúa: ¿cómo quedó el material?', opciones: [{ id: 'white', texto: 'Las blancas tienen más' }, { id: 'igual', texto: 'Están iguales' }, { id: 'black', texto: 'Las negras tienen más' }], correcta: saldoDe(pos), explica: `Blancas ${material(pos, 'white')}, negras ${material(pos, 'black')}.` }
    : { pregunta: '¿Qué faltaba calcular?', opciones: [{ id: 'jaque', texto: 'Un jaque' }, { id: 'captura', texto: 'Una captura sin jaque' }, { id: 'tranquila', texto: 'Una amenaza, sin jaque ni captura' }], correcta: tipoDe(pos, move!), explica: `Faltaba ${loQueHace(pos, move!, notacion)}.` };
  return pregunta(id, {
    titulo: '¿Puedes parar aquí?', texto: `Llegaste a esta posición calculando. ${turnoDe(pos)}`, vista: vistaDe(r),
    opciones: [{ id: 'si', texto: 'Sí, está tranquila' }, { id: 'no', texto: 'No, falta algo importante' }], correcta: calm ? 'si' : 'no',
    explica: calm ? 'Ningún bando tiene un jaque fuerte ni una captura que gane. Ya se puede evaluar.' : `Todavía viene ${loQueHace(pos, move!, notacion)}, y eso cambia la cuenta.`,
    falla: calm ? 'Revisa otra vez: ¿de verdad hay un jaque o una captura que gane?' : 'Algo pasa en la siguiente jugada. Revisa jaques y capturas.',
    clase: calm ? 'mala-evaluacion' : 'calculo-incompleto', pista: 'Tres preguntas para los dos bandos: ¿jaque fuerte?, ¿captura que gane?, ¿pieza atacada?', razon, ...(move ? { solucion: { flechas: [flecha(move)] } } : {}),
  });
};
const paraPropia: Constructor = ([fen, kind, move], id, notacion) => {
  const pos = load(fen!);
  return pregunta(id, { titulo: '¿Puedes parar aquí?', texto: `Llegaste a esta posición calculando. ${turnoDe(pos)}`, vista: { fen: fen! }, opciones: [{ id: 'si', texto: 'Sí, está tranquila' }, { id: 'no', texto: 'No, falta algo importante' }], correcta: kind!, explica: move ? `Todavía viene ${loQueHace(pos, move, notacion)}.` : 'No hay jaques fuertes ni capturas que ganen. Ya se puede evaluar.', pista: '¿Alguna pieza está atacada?', ...(move ? { solucion: { flechas: [flecha(move)] } } : {}) });
};
const dePara = (t: string, parte: [number, number]) => de('para', 'quieta', [t], parte);
export const cuandoParar: Leccion = {
  id: 'cuando-parar', finito: true, datos: carga('quieta'), tareas: { para, propia: paraPropia },
  pasos: [
    idea('Concepto', 'No pares a la mitad', ['La torre capturó el caballo. Si te detienes aquí, crees que ganaste 3 puntos. Pero el peón recaptura y en realidad perdiste 2.', 'Se para solo en una posición tranquila: sin jaques fuertes ni capturas que ganen, para ningún bando.'], { fen: '6k1/5ppp/2p5/3n4/8/8/5PPP/3R2K1 w - - 0 1', previa: ['d1d5'], flechas: [{ desde: 'c6', hasta: 'd5', papel: 'defiende' }] }),
    haz('propia|6k1/5ppp/2p5/3R4/8/8/5PPP/6K1 b - - 0 1|no|c6d5'),
    idea('Concepto', 'Tampoco sigas de más', ['Ya recapturaron. No hay jaques ni capturas pendientes: detente y evalúa.', 'Seguir imaginando jugadas que nadie está obligado a hacer solo te cansa.'], { fen: '6k1/5ppp/8/3p4/8/8/5PPP/6K1 w - - 0 1' }),
    haz('propia|6k1/5ppp/2n5/8/8/4N3/5PPP/6K1 w - - 0 1|si|'),
  ],
  bloques: {
    propia: [dePara('no', [0, 2]), dePara('si', [0, 2]), dePara('no', [0, 2]), dePara('si', [0, 2]), dePara('no', [0, 2])],
    examen: ['no', 'si', 'no', 'si', 'si', 'no', 'no', 'si'].map((t) => dePara(t, [1, 2])),
    repaso: ['si', 'no', 'no', 'si'].map((t) => dePara(t, [1, 2])),
  },
  reglas: reglas([5, 4], [8, 7], [4, 3]),
};

// --- Mejor respuesta

/** `refuta|clave`: la jugada ya se hizo; ahora eres el rival. */
/** Las posiciones propias escriben la jugada dudosa en los datos. */
const dudosa = (key: string): Real => { const r = trae(key); return r.s || !r.q ? r : { ...r, s: r.q[0]!, t: r.t || 'falla' }; };
const refuta: Constructor = ([key], id, notacion) => {
  const r = dudosa(key!);
  const pos = posicionDe(r);
  const after = play(pos, r.s!);
  const ok = r.r?.[r.s!] ?? [r.l![0]!];
  const said = (u: string) => `${capitalize(loQueHace(after, u, notacion))}. Por eso ${quoted(pos, r.s!, notacion)} era un error.`;
  return {
    id, titulo: 'Refuta la jugada', texto: `Las ${bandoDe(pos.turn)} jugaron ${quoted(pos, r.s!, notacion)}. Ahora tú eres el rival: demuestra que es mala.`,
    vista: { fen: r.fen, previa: [...(r.previa ? [r.previa] : []), r.s!], orientacion: after.turn }, accion: { tipo: 'jugada' },
    revisa: ([x]) => (ok.includes(x!) ? { bien: true, texto: said(x!) } : { bien: false, clase: 'calculo-incompleto', texto: 'Eso no castiga el error. ¿Qué dejó de cuidar la pieza que se movió?' }),
    correcta: [ok[0]!], solucion: { texto: said(ok[0]!), vista: { fen: fenOf(after), previa: [], flechas: [flecha(ok[0]!)] } },
    pista: `${capitalize(pieceAt(after, destino(r.s!), notacion))} venía de ${origen(r.s!)}. ¿Qué cuidaba desde ahí? ¿Qué línea abrió?`,
  };
};
/** `sostiene|clave`: decidir si una jugada propuesta aguanta. */
const sostiene: Constructor = ([key], id, notacion) => {
  const r = dudosa(key!);
  const pos = posicionDe(r);
  const fails = r.t === 'falla';
  const after = play(pos, r.s!);
  const reply = r.r?.[r.s!]?.[0] ?? r.l?.[0];
  return pregunta(id, {
    titulo: '¿Se sostiene?', texto: `${turnoDe(pos)} Estás por jugar ${quoted(pos, r.s!, notacion)}. Intenta refutarla.`, vista: { ...vistaDe(r), flechas: [flecha(r.s!)] },
    opciones: [{ id: 'si', texto: 'Se sostiene, la juego' }, { id: 'no', texto: 'Falla, busco otra' }], correcta: fails ? 'no' : 'si',
    explica: fails ? `El rival contesta ${loQueHace(after, reply!, notacion)}.` : 'El análisis no encuentra ninguna respuesta que la castigue. Es la mejor jugada.',
    falla: 'Ponte en el lugar del rival y revisa sus jaques y capturas en la posición nueva.', clase: fails ? 'calculo-incompleto' : 'mala-evaluacion', pista: 'Imagina la jugada hecha. ¿Qué jaques y capturas tiene el rival?',
    solucion: { flechas: [flecha(r.s!), ...(fails ? [flecha(reply!, 'defiende')] : [])] },
    ...(fails ? { razon: { pregunta: '¿Con qué clase de jugada la castiga el rival?', opciones: Object.entries(TIPO).map(([k, texto]) => ({ id: k, texto })), correcta: tipoDe(after, reply!), explica: `Con ${quoted(after, reply!, notacion)}.` } } : {}),
  });
};
export const mejorRespuesta: Leccion = {
  id: 'mejor-respuesta', finito: true, datos: carga('refuta'), tareas: { refuta, sostiene },
  pasos: [
    idea('Método', 'Cambia de bando', ['Elegiste una jugada. Antes de hacerla, siéntate del otro lado e intenta refutarla: demostrar que es mala.', 'La torre blanca capturó un peón que parecía gratis. Mira la posición nueva desde el lado negro.'], { fen: '3r2k1/5ppp/8/8/3p4/8/5PPP/3R2K1 w - - 0 1', previa: ['d1d4'], orientacion: 'black' }),
    haz('refuta|=3r2k1/5ppp/8/8/8/p7/5PPP/R5K1 w - - 0 1=d8d1=a1a3'),
    idea('Método', '¿Qué dejé atrás?', ['Casi siempre el problema está en la casilla que abandonaste: algo que cuidabas o una línea que se abrió.', 'Pregunta tres cosas: qué dejé de defender, qué línea abrí y qué jaques tiene ahora el rival.'], { fen: '6k1/5ppp/3b4/7q/3p4/5N2/5PPP/5RK1 w - - 0 1', previa: ['f3d4'], flechas: [{ desde: 'h5', hasta: 'h2', papel: 'defiende' }] }),
    haz('sostiene|=6k1/5ppp/3b4/7q/3p4/5N2/5PPP/5RK1 w - - 0 1=h5h2=f3d4'),
  ],
  bloques: {
    propia: [de('refuta', 'refuta', ['falla'], [0, 4]), de('sostiene', 'refuta', ['sirve'], [0, 2]), de('refuta', 'refuta', ['falla'], [0, 4]), de('sostiene', 'refuta', ['falla'], [1, 4]), de('refuta', 'refuta', ['falla'], [0, 4]), de('sostiene', 'refuta', ['sirve'], [0, 2])],
    examen: [de('refuta', 'refuta', ['falla'], [2, 4]), de('refuta', 'refuta', ['falla'], [2, 4]), de('refuta', 'refuta', ['falla'], [2, 4]), de('refuta', 'refuta', ['falla'], [2, 4]), de('sostiene', 'refuta', ['falla'], [3, 4]), de('sostiene', 'refuta', ['sirve'], [1, 2]), de('sostiene', 'refuta', ['falla'], [3, 4]), de('sostiene', 'refuta', ['sirve'], [1, 2])],
    repaso: [de('refuta', 'refuta', ['falla'], [2, 4]), de('sostiene', 'refuta', ['falla'], [3, 4]), de('refuta', 'refuta', ['falla'], [2, 4]), de('sostiene', 'refuta', ['sirve'], [1, 2])],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Jugada intermedia

const URGE: Record<string, string> = { jaque: 'Da jaque: el rival tiene que atenderlo', captura: 'Captura algo más importante', tranquila: 'Amenaza algo más grande' };
const intermedia = encuentra({
  titulo: 'Antes de recapturar', texto: 'El rival acaba de capturar. Puedes recapturar, pero hay algo mejor antes.',
  explica: (pos, r) => `${URGE[tipoDe(pos, r.l![0]!)]}. ${cobra(pos, r)}`,
  pista: (pos, r) => `Busca así: ${TIPO[tipoDe(pos, r.l![0]!)]!.toLowerCase()}.`,
  razon: (pos, r) => ({ pregunta: '¿Por qué puede ir antes de la recaptura?', opciones: Object.entries(URGE).map(([k, texto]) => ({ id: k, texto })), correcta: tipoDe(pos, r.l![0]!), explica: `${URGE[tipoDe(pos, r.l![0]!)]}.` }),
});
const intermediaLinea = completa({ titulo: 'Juega la secuencia', texto: 'No recaptures por reflejo.', explica: (pos, r) => `${URGE[tipoDe(pos, r.l![0]!)]}. ${cobra(pos, r)}`, pista: (pos, r) => `La primera: ${TIPO[tipoDe(pos, r.l![0]!)]!.toLowerCase()}.` });
const larga = (r: Real) => r.l!.length >= 3;
export const jugadaIntermedia: Leccion = {
  id: 'jugada-intermedia', finito: true, datos: carga('intermedia'), tareas: { encuentra: intermedia, linea: intermediaLinea },
  pasos: [
    idea('Concepto', 'La mano quiere recapturar sola', ['El caballo negro acaba de capturar en c3 y ataca la torre. El peón puede recapturar.', 'Pero la torre entra en d8 y es mate. Una jugada que va antes de la recaptura esperada se llama jugada intermedia.'], { fen: '6k1/5ppp/8/8/8/2n5/1P3PPP/3R2K1 w - - 0 1', flechas: [{ desde: 'd1', hasta: 'd8', papel: 'ataca', numero: 1 }, { desde: 'b2', hasta: 'c3', papel: 'ataca', numero: 2 }] }),
    haz('encuentra|=4k3/6pp/8/8/8/2n5/1P3PPP/R4K2 w - - 0 1=a1a8 e8e7 b2c3|x'),
    idea('Cuidado', 'Tiene que ser más urgente', ['Si el rival puede ignorar tu jugada, usará el turno para salvar lo que capturó.', 'Por eso las mejores intermedias son jaques o amenazas de mate.'], { fen: '4k3/6pp/8/8/8/2n5/1P3PPP/R4K2 w - - 0 1', flechas: [{ desde: 'a1', hasta: 'a8', papel: 'ataca' }] }),
    haz('linea|=3q2k1/5ppp/8/8/8/2n5/1P3PPP/3Q2K1 w - - 0 1=d1d8'),
  ],
  bloques: {
    propia: [de('encuentra', 'intermedia', ['intermedia'], [0, 3]), de('encuentra', 'intermedia', ['intermedia'], [0, 3]), de('linea', 'intermedia', ['intermedia'], [0, 3], undefined, larga), de('encuentra', 'intermedia', ['intermedia'], [0, 3]), de('linea', 'intermedia', ['intermedia'], [0, 3], undefined, larga)],
    examen: [1, 2, 1, 2, 1].map((p) => de('encuentra', 'intermedia', ['intermedia'], [p, 3])).concat([2, 1, 2].map((p) => de('linea', 'intermedia', ['intermedia'], [p, 3], undefined, larga))),
    repaso: [1, 2].map((p) => de('encuentra', 'intermedia', ['intermedia'], [p, 3])).concat([2, 1].map((p) => de('linea', 'intermedia', ['intermedia'], [p, 3], undefined, larga))),
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- Comparar

const PEOR: Record<string, string> = { mate: 'Recibe mate', material: 'Pierde material', posicion: 'No pierde material todavía, pero queda peor' };
/** `compara|clave`: dos jugadas, dos finales. */
const compara: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const [good, bad] = r.q!.map((x) => x.split(' ')) as [string[], string[]];
  const order = mezcla([good, bad], r.id);
  const value = r.j?.[bad[0]!]?.[0] ?? 0;
  const drop = lead(bad.reduce(play, pos), pos.turn) - lead(pos, pos.turn);
  const why = value < -90_000 ? 'mate' : drop < 0 ? 'material' : 'posicion';
  const said = `Con ${lineaEscrita(pos, good, notacion)} quedas mejor. La otra: ${lineaEscrita(pos, bad, notacion)}.`;
  return pregunta(id, {
    titulo: 'Compara los finales', texto: `${turnoDe(pos)} Dos candidatas. Calcula cada una hasta una posición tranquila y elige.`, vista: { ...vistaDe(r), flechas: order.map((l, i) => ({ ...flecha(l[0]!), numero: i + 1 })) },
    opciones: order.map((l, i) => ({ id: l[0]!, texto: `${i + 1}: ${san(pos, l[0]!, notacion)}` })), correcta: good[0]!, explica: said, falla: 'Calcula también la mejor respuesta del rival a esa jugada.', clase: 'mala-evaluacion', repasar: 'cuando-parar',
    pista: `Contra una de las dos, el rival tiene ${{ jaque: 'un jaque fuerte', captura: 'una captura fuerte', tranquila: 'una amenaza fuerte' }[tipoDe(play(pos, bad[0]!), bad[1]!)]}.`,
    razon: { pregunta: '¿Qué tiene de malo la otra?', opciones: Object.entries(PEOR).map(([k, texto]) => ({ id: k, texto })), correcta: why, explica: `La otra seguía así: ${lineaEscrita(pos, bad, notacion)}.` }, solucion: { flechas: [flecha(good[0]!), flecha(bad[1]!, 'defiende')] },
  });
};
export const comparar: Leccion = {
  id: 'comparar', finito: true, datos: carga('compara', 'combinacion', 'tranquila'), tareas: { compara, elige },
  pasos: [
    idea('Concepto', 'Compara finales, no comienzos', ['Dos capturas posibles. Con la torre en d5, el peón recaptura y pierdes 2 puntos. Con el peón en a3 ganas una torre y nadie recaptura.', 'Las jugadas no se comparan entre sí. Se comparan las posiciones tranquilas a las que llevan.'], { fen: '6k1/5ppp/2p5/3n4/8/r7/1P3PPP/3R2K1 w - - 0 1', flechas: [{ desde: 'd1', hasta: 'd5', papel: 'ataca', numero: 1 }, { desde: 'b2', hasta: 'a3', papel: 'ataca', numero: 2 }] }),
    haz('compara|=3r2k1/5ppp/8/3p4/8/1n6/P4PPP/3R2K1 w - - 0 1==a2b3 d1d5_d8d5'),
    idea('Decidir', 'Una frase para cada una', ['Resume: "con esta gano un caballo y mi rey está seguro", "con esta gano un peón pero quedo expuesto". Compara las frases y elige.', 'Si las dos sirven, juega la más simple.'], { fen: '6k1/5ppp/2p5/3n4/8/r7/1P3PPP/3R2K1 w - - 0 1', flechas: [{ desde: 'b2', hasta: 'a3', papel: 'ataca' }] }),
    haz('elige|=6k1/5ppp/2p5/3n4/8/r7/1P3PPP/3R2K1 w - - 0 1=b2a3'),
  ],
  bloques: {
    propia: [de('compara', 'compara', ['par'], [0, 3]), de('compara', 'compara', ['par'], [0, 3]), deElige('combinacion', ['dos'], [0, 3]), de('compara', 'compara', ['par'], [0, 3]), deElige('tranquila', ['tranquila'], [0, 3]), de('compara', 'compara', ['par'], [0, 3])],
    examen: [...[1, 2, 1, 2, 1, 2].map((p) => de('compara', 'compara', ['par'], [p, 3])), deElige('combinacion', ['dos'], [1, 3]), deElige('tranquila', ['tranquila'], [2, 3]), deElige('combinacion', ['dos'], [2, 3])],
    repaso: [de('compara', 'compara', ['par'], [1, 3]), de('compara', 'compara', ['par'], [2, 3]), deElige('combinacion', ['dos'], [1, 3]), de('compara', 'compara', ['par'], [1, 3])],
  },
  reglas: reglas([6, 4], [9, 7], [4, 3]),
};

// --- Cálculo largo

const larguisima = (titulo: string) => completa({ titulo, texto: 'Calcula la línea completa antes de tocar una pieza. Tómate tu tiempo.', explica: cobra, prevision: true, pista: (pos, r, n) => `Empieza por ${pieceAt(pos, origen(r.l![0]!), n)}. ${TIPO[tipoDe(pos, r.l![0]!)]}.` });
export const lineaLarga = larguisima('Calcula hasta el final');
const inicioLargo = conCandidatas(encuentra({ titulo: 'Candidatas y decisión', texto: 'La línea es larga. Anota candidatas, calcula y elige la primera jugada.', explica: cobra, razon: quePide, pista: (pos, r) => `Es ${TIPO[tipoDe(pos, r.l![0]!)]!.toLowerCase()}.` }));
export const nivelLargo = (id: string, t: string, pasos: Leccion['pasos']): Leccion => ({
  id, finito: true, datos: carga('largo'), tareas: { linea: lineaLarga, inicio: inicioLargo, remata }, pasos,
  bloques: {
    propia: [0, 0, 0, 0].map((p) => de('linea', 'largo', [t], [p, 3])).concat([de('inicio', 'largo', [t], [0, 3])]),
    examen: [1, 2, 1, 2, 1, 2].map((p) => de('linea', 'largo', [t], [p, 3])).concat([1, 2].map((p) => de('inicio', 'largo', [t], [p, 3]))),
    repaso: [1, 2, 1].map((p) => de('linea', 'largo', [t], [p, 3])).concat([de('inicio', 'largo', [t], [2, 3])]),
  },
  reglas: reglas([5, 3], [8, 5], [4, 2]),
});
export const calculoLargo = nivelLargo('calculo-largo', 'largo', [
  idea('Método', 'Sube por escalones', ['En una línea larga, fija posiciones intermedias: escalones. Aquí el primero es la posición con el rey en el rincón.', 'Míralo bien en tu mente antes de seguir. Si te pierdes, vuelve a ese escalón y no al principio.'], { fen: 'r4rk1/5Npp/8/8/8/1Q6/6PP/7K w - - 0 1', previa: ['f7h6', 'g8h8'] }),
  haz('linea|=r3qrk1/5Npp/8/8/8/1Q6/6PP/7K w - - 0 1=f7h6 g8h8 b3g8 f8g8 h6f7'),
  idea('Decidir', 'Entera o nada', ['Mover y ver qué pasa no es calcular. Aquí la primera jugada sola no basta: tienes que ver la línea hasta el final.', 'Fallar varias es normal. Lo que se entrena es sostener la imagen un poco más cada vez.'], { fen: '7k/8/5K2/8/8/8/8/R7 w - - 0 1' }),
  haz('remata|=2r3k1/5ppp/8/8/8/8/4R3/K3R3 w - - 0 1=e2e8 c8e8 e1e8'),
]);
export const etapaCalculo = [visualizar, candidatasAmplias, arbol, cuandoParar, mejorRespuesta, jugadaIntermedia, comparar, calculoLargo];
