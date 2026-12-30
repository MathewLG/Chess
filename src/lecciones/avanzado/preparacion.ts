/** Etapas 10 y 11: analizar, decidir con incertidumbre y dirigir el propio entrenamiento. */
import type { Chess } from 'chessops/chess';
import { parseSquare } from 'chessops/util';
import { winLoss } from '../../analysis/score.ts';
import { INICIAL, LINEAS } from '../../content/lineas-repertorio.ts';
import { carga, posicionDe } from '../../content/reales.ts';
import { REPERTORIO } from '../../content/repertorio.ts';
import type { Lote, Real } from '../../content/types.ts';
import { enRiesgo, saldo } from '../../rules/cambios.ts';
import { san } from '../../rules/names.ts';
import { factores, type Factor } from '../../rules/posicional.ts';
import { fenOf, load, material, play } from '../../rules/position.ts';
import { destino, origen } from '../../rules/temas.ts';
import type { Constructor, Ranura, Razon } from '../../tareas/types.ts';
import { haz, idea, reglas } from '../comun.ts';
import type { Leccion } from '../types.ts';
import { aceptadas, bandoDe, completa, de, encuentra, flecha, laMejor, mezcla, pregunta, quoted, rivalDe, roleAt, trae, turnoDe, vistaDe } from './comun.ts';
import { conCandidatas, nivelLargo } from './calculo.ts';
import { opciones, partidaDe, primerRepertorio } from './posicional.ts';
import { cobra } from './tactica.ts';

const captura = (pos: Chess, u: string) => pos.board.get(parseSquare(destino(u))!) !== undefined;
const semilla = (id: string) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const ruedo = (azar: () => number, n: number) => Math.floor(azar() * n);
const razonDe = (texto: string, table: Record<string, string>, right: string, explica = `${table[right]}.`): Razon => ({ pregunta: texto, opciones: opciones(table), correcta: right, explica });
/** Evaluación como la escribe un motor: desde las blancas y en peones. */
const numero = (cp: number) => `${cp > 0 ? '+' : cp < 0 ? '-' : ''}${(Math.abs(cp) / 100).toFixed(1)}`;
const blancas = (pos: Chess, cp: number) => (pos.turn === 'white' ? cp : -cp);

// --- 10. Analizar solo

/** `momento|clave`: en un tramo de partida, cuál jugada cambió la evaluación. */
const momento: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const before = r.q![1]!.split(' ');
  const skip = semilla(r.id) % 3;
  const start = before.slice(0, skip).reduce(play, load(r.q![0]!));
  const mistake = r.l![0]!;
  const reply = r.j![mistake]![1];
  const tail = reply && semilla(r.id) % 2 ? [reply] : [];
  const line = [...before.slice(skip), mistake, ...tail];
  let here = start;
  const written = line.map((u) => { const text = `${here.turn === 'white' ? 'Blancas' : 'Negras'}: ${san(here, u, notacion)}`; here = play(here, u); return text; });
  const at = before.length - skip;
  const pos = posicionDe(r);
  const loss = Math.round(winLoss(r.j![laMejorJ(r)]![0], r.j![mistake]![0]));
  return pregunta(id, {
    titulo: '¿Cuál fue el momento crítico?', texto: 'Mira este tramo de una partida. Una sola jugada cambió quién está mejor.', vista: { fen: fenOf(start), previa: line, orientacion: pos.turn }, opciones: written.map((texto, i) => ({ id: String(i), texto })), correcta: String(at),
    explica: `Antes de esa jugada la posición estaba equilibrada. Después, quien la hizo perdió ${loss} de cada 100 puntos de probabilidad de ganar. Era mejor ${quoted(pos, laMejorJ(r), notacion)}.`,
    falla: 'Después de cada jugada pregunta qué amenaza y qué dejó de defender. Busca la primera que permite algo fuerte.', clase: 'amenaza-no-vista', pista: `La cometieron las ${bandoDe(pos.turn)}.`, solucion: { fen: fenOf(pos), previa: [], flechas: [flecha(mistake), flecha(laMejorJ(r), 'defiende')] },
  });
};
const laMejorJ = (r: Real) => Object.keys(r.j!).reduce((a, b) => (r.j![b]![0] > r.j![a]![0] ? b : a));
/** Los errores guardan la jugada hecha en `l`: la solución es la mejor del análisis. */
const sinLinea = (build: Constructor): Constructor => (parts, id, n) => build([`${parts[0]}!`, ...parts.slice(1)], id, n);
const FALLO = { amenaza: 'No atendió algo que ya estaba atacado', suelta: 'La propia jugada dejó algo sin defensa', oportunidad: 'No vio una captura o un jaque que ganaba', juicio: 'Eligió un plan peor sin perder nada de inmediato' };
type Fallo = keyof typeof FALLO;
/** Qué paso del método falló, con hechos del tablero. */
export function fallo(r: Real): Fallo | undefined {
  const pos = posicionDe(r);
  const mistake = r.l![0]!;
  const best = laMejorJ(r);
  const reply = r.j![mistake]![1];
  const after = play(pos, mistake);
  const wins = reply !== null && captura(after, reply) && saldo(after, reply) >= 1;
  if (wins) {
    const victim = destino(reply!);
    const before = enRiesgo(pos)?.map((x) => x.casilla) ?? [];
    if (before.includes(victim)) return 'amenaza';
    return victim === destino(mistake) || !before.includes(victim) ? 'suelta' : undefined;
  }
  if ((captura(pos, best) && saldo(pos, best) >= 1) || (play(pos, best).isCheck() && r.j![best]![0] >= 150)) return 'oportunidad';
  return reply && !play(after, reply).isCheck() && !captura(after, reply) && !captura(pos, best) ? 'juicio' : undefined;
}
const mejora = sinLinea(conCandidatas(encuentra({
  titulo: 'Corrige la partida', texto: 'Aquí se cometió un error. Anota tus candidatas y encuentra lo que debió jugarse.', pista: (pos, r, n) => `Se jugó ${quoted(pos, trae(clave(r)).l![0]!, n)} y fue un error. ¿Por qué?`,
  explica: (pos, r, n) => { const x = trae(clave(r)).l![0]!; const reply = r.j![x]![1]; return `En la partida se jugó ${quoted(pos, x, n)}${reply ? ` y permitía ${quoted(play(pos, x), reply, n)}` : ''}.`; },
  razon: (_p, r) => { const f = fallo(trae(clave(r))); return f && razonDe('¿Qué falló en la jugada de la partida?', FALLO, f); },
})));
const clave = (r: Real) => `criticos:${r.id}`;
const libre = (r: Real) => fallo(r) !== undefined;
const dE = (kind: string, parte: [number, number], f?: (r: Real) => boolean) => de(kind, 'criticos', ['cambia'], parte, undefined, f);
export const analizarSolo: Leccion = {
  id: 'analizar-solo', finito: true, datos: carga('criticos'), tareas: { momento, mejora },
  pasos: [
    idea('Método', 'Tres momentos, no cuarenta jugadas', ['Un momento crítico es donde una sola decisión cambia quién está mejor. Encuéntralos primero sin ayuda.', 'Recorre la partida y pregunta: ¿dónde cambió la situación?, ¿dónde dudé?, ¿qué me sorprendió?'], { fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1' }),
    haz('momento|criticos:@cambia'),
    idea('Método', 'Reconstruye lo que pensaste', ['En cada momento escribe las candidatas que viste, la respuesta que esperabas y tu razón. Luego compara.', 'Lo que buscas no es la jugada correcta, sino el paso de tu pensamiento que falló.'], { fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1' }),
    haz('mejora|criticos:@cambia+6'),
  ],
  bloques: {
    propia: [dE('momento', [0, 3]), dE('mejora', [0, 3]), dE('momento', [0, 3]), dE('mejora', [0, 3], libre), dE('momento', [0, 3])],
    examen: [dE('momento', [1, 3]), dE('momento', [2, 3]), dE('momento', [1, 3]), dE('momento', [2, 3]), dE('mejora', [1, 3]), dE('mejora', [2, 3]), dE('mejora', [1, 3], libre), dE('mejora', [2, 3], libre)],
    repaso: [dE('momento', [1, 3]), dE('mejora', [2, 3]), dE('momento', [2, 3]), dE('mejora', [1, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 10. Usar el motor

const NIVELES = { igual: 'Casi iguales', mejor: 'Un bando está mejor, pero la partida sigue abierta', ganada: 'Un bando tiene una ventaja que debería ganar' };
const nivelDe = (cp: number): keyof typeof NIVELES => (Math.abs(cp) < 60 ? 'igual' : Math.abs(cp) < 200 ? 'mejor' : 'ganada');
const FACTORES: Record<Factor, string> = { rey: 'Un rey está más expuesto', material: 'Un bando tiene más material', actividad: 'Las piezas de un bando trabajan más', peones: 'Un bando tiene peones más débiles', espacio: 'Un bando tiene más espacio' };
const traduce: Constructor = ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const cp = blancas(pos, Object.values(r.j!)[0]![0]);
  const level = nivelDe(cp);
  const f = r.t as Factor;
  return pregunta(id, {
    titulo: `El motor dice ${numero(cp)}`, texto: 'Tradúcelo a palabras.', vista: { ...vistaDe(r), orientacion: 'white' }, opciones: opciones(NIVELES), correcta: level,
    explica: `${numero(cp)} favorece a las ${bandoDe(cp > 0 ? 'white' : 'black')}. ${FACTORES[f]}.${partidaDe(r)}`, falla: 'Menos de medio peón es casi igual. Más de dos peones debería ganar.', pista: 'El signo dice quién; el tamaño dice cuánto.',
    razon: razonDe('¿Qué factor lo explica?', FACTORES, f),
  });
};
const lejos = (r: Real) => { const v = Math.abs(Object.values(r.j!)[0]![0]); return (v < 170 || v > 230) && v > 80; };
const QUE_HAGO = { sigue: 'Nada: son casi iguales, sigo con la mía', busca: 'Es un error: busco qué respuesta permite' };
const importa: Constructor = ([key, move], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const best = laMejorJ(r);
  const same = aceptadas({ ...r, l: [] }).includes(move!);
  const [a, b] = [best, move!].map((u) => blancas(pos, r.j![u]![0])) as [number, number];
  const reply = r.j![move!]![1];
  return pregunta(id, {
    titulo: '¿Vale la pena revisarlo?', texto: `Jugaste ${quoted(pos, move!, notacion)}: ${numero(b)}. El motor prefería ${quoted(pos, best, notacion)}: ${numero(a)}. ¿Qué haces?`, vista: { ...vistaDe(r), flechas: [flecha(move!), flecha(best, 'defiende')] }, opciones: opciones(QUE_HAGO), correcta: same ? 'sigue' : 'busca',
    explica: same ? 'Para una persona esa diferencia no existe. Elige la que entiendes.' : `Permitía ${reply ? quoted(play(pos, move!), reply, notacion) : 'una respuesta fuerte'}.`, falla: 'Compara los dos números. ¿La diferencia pasa de medio peón?', pista: 'Unas décimas no cambian nada.',
  });
};
const META: Partial<Record<Lote, [string, string]>> = { columnas: ['torre', 'Activar una torre'], debiles: ['puesto', 'Instalar una pieza en una casilla débil'], rupturas: ['ruptura', 'Abrir la posición con un peón'], prevenir: ['frenar', 'Frenar la idea del rival'] };
const METAS = Object.fromEntries(Object.values(META).map(([k, v]) => [k, v]));
const queIdea: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const [k] = META[key!.split(':')[0] as Lote]!;
  const u = r.l![0]!;
  return pregunta(id, { titulo: '¿Qué idea tiene?', texto: `El motor recomienda ${quoted(pos, u, notacion)}. Explícalo.`, vista: { ...vistaDe(r), flechas: [flecha(u)] }, opciones: opciones(METAS), correcta: k, explica: `${METAS[k]}.${partidaDe(r)}`, falla: 'Haz la jugada en tu mente. ¿Qué puedes hacer ahora, o qué ya no puede hacer el rival?', pista: 'Mira qué pieza mueve y qué cambia en su nueva casilla.' });
};
const dT = (parte: [number, number]) => de('traduce', 'factores', ['actividad', 'espacio', 'peones', 'rey', 'material'], parte, undefined, lejos);
const dI = (bad: boolean, parte: [number, number]) => de('importa', 'incierto', ['varias'], parte, (r) => { const ok = aceptadas({ ...r, l: [] }).filter((u) => u !== laMejorJ(r)); return `|${bad ? r.s : ok[semilla(r.id) % ok.length]}`; });
const lotesIdea = Object.keys(META) as Lote[];
const TIPOS: Partial<Record<Lote, string[]>> = { columnas: ['abierta', 'semi', 'septima'], debiles: ['ocupa'], rupturas: ['centro', 'lado'], prevenir: ['frena'], tipicas: ['aislado', 'carlsbad', 'cerrada', 'erizo', 'colgantes', 'simetrica'], peorpieza: ['mejora'] };
const dQ = (parte: [number, number]): Ranura => (azar) => { const l = lotesIdea[ruedo(azar, lotesIdea.length)]!; return de('idea', l, TIPOS[l]!, parte)(azar); };
export const usarMotor: Leccion = {
  id: 'usar-motor', finito: true, datos: carga('factores', 'incierto', ...lotesIdea), tareas: { traduce, importa, idea: queIdea },
  pasos: [
    idea('Concepto', 'El número no es la explicación', ['Un motor es un programa que calcula jugadas. Da un número: con signo más están mejor las blancas; con signo menos, las negras. Uno vale más o menos un peón.', 'Aquí el número es muy alto. La traducción es corta: las blancas tienen un caballo de más y nada lo equilibra.'], { fen: '6k1/5ppp/8/8/3N4/8/5PPP/6K1 w - - 0 1' }),
    haz('traduce|factores:@material'),
    idea('Método', 'Ignora las décimas', ['Si tu jugada y la del motor están a unas décimas, son iguales para una persona. Elige la que entiendes.', 'Si la diferencia es grande, no memorices la jugada: busca qué respuesta permitía la tuya.'], { fen: '6k1/5ppp/8/8/3N4/8/5PPP/6K1 w - - 0 1' }),
    haz('idea|columnas:@abierta'),
  ],
  bloques: {
    propia: [dT([0, 3]), dI(false, [0, 3]), dQ([0, 3]), dI(true, [0, 3]), dT([0, 3]), dQ([0, 3])],
    examen: [dT([1, 3]), dT([2, 3]), dT([1, 3]), dI(false, [1, 3]), dI(true, [2, 3]), dI(false, [2, 3]), dQ([1, 3]), dQ([2, 3]), dQ([1, 3])],
    repaso: [dT([1, 3]), dI(true, [1, 3]), dI(false, [2, 3]), dQ([2, 3])],
  },
  reglas: reglas([6, 4], [9, 7], [4, 3]),
};

// --- 10. Errores repetidos

const clasifica: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const x = r.l![0]!;
  const reply = r.j![x]![1];
  const f = fallo(r)!;
  const CURA = { amenaza: 'Antes de mover, mirar qué atacó la última jugada del rival', suelta: 'Antes de soltar la pieza, revisar qué deja de defender', oportunidad: 'Empezar cada turno por jaques y capturas', juicio: 'Comparar las dos posiciones que resultan antes de elegir' };
  return pregunta(id, {
    titulo: '¿Qué paso falló?', texto: `Se jugó ${quoted(pos, x, notacion)}${reply ? ` y la mejor respuesta era ${quoted(play(pos, x), reply, notacion)}` : ''}. Lo correcto era ${quoted(pos, laMejorJ(r), notacion)}.`, vista: { ...vistaDe(r), flechas: [flecha(x), flecha(laMejorJ(r), 'defiende')] }, opciones: opciones(FALLO), correcta: f,
    explica: `${FALLO[f]}.`, falla: 'Compara la posición antes y después de la jugada: ¿el problema ya existía o lo creó la jugada?', pista: 'Mira primero si la pieza que cae ya estaba atacada.', razon: razonDe('¿Qué costumbre lo evita?', CURA, f),
  });
};
const CORTO: Record<Fallo, string> = { amenaza: 'amenazas no atendidas', suelta: 'piezas que dejé sin defensa al mover', oportunidad: 'oportunidades que no vi', juicio: 'planes equivocados sin perder nada' };
const ENTRENA: Record<Fallo, string> = { amenaza: 'Ejercicios de defensa y de encontrar amenazas', suelta: 'La revisión antes de mover y seguridad de piezas', oportunidad: 'Táctica: jaques y capturas', juicio: 'Evaluación y planes' };
/** `agrupa|a-b-c-d`: cuántos errores de cada clase. La mayor es única. */
const agrupa: Constructor = ([counts], id) => {
  const n = counts!.split('-').map(Number);
  const keys = Object.keys(CORTO) as Fallo[];
  const top = keys[n.indexOf(Math.max(...n))]!;
  return pregunta(id, { titulo: '¿Qué entrenas primero?', texto: `Ejemplo de lista después de varias partidas: ${keys.map((k, i) => `${n[i]} ${CORTO[k]}`).join(', ')}. Todos costaron más o menos lo mismo.`, vista: { fen: '8/8/8/8/8/8/8/8 w - - 0 1' }, opciones: keys.map((k) => ({ id: k, texto: ENTRENA[k] })), correcta: top, explica: `Es el error repetido: ${n[keys.indexOf(top)]} veces. Los demás pueden esperar.`, falla: 'No todos a la vez. ¿Cuál aparece más?', pista: 'Busca el número más grande.' });
};
const dAgrupa: Ranura = (azar) => { const top = ruedo(azar, 4); const max = 4 + ruedo(azar, 4); return `agrupa|${[0, 1, 2, 3].map((i) => (i === top ? max : ruedo(azar, max - 1))).join('-')}`; };
const dK = (parte: [number, number], f?: Fallo) => de('clasifica', 'criticos', ['cambia'], parte, undefined, (r) => (f ? fallo(r) === f : fallo(r) !== undefined));
export const patronesError: Leccion = {
  id: 'patrones-error', finito: true, datos: carga('criticos'), tareas: { clasifica, agrupa },
  pasos: [
    idea('Concepto', 'Muchos errores, pocas causas', ['Un error repetido es la misma clase de fallo en partidas distintas. Si arreglas la causa, desaparecen varios.', 'La app ya clasifica los errores de tus partidas. Aquí aprendes a hacerlo tú.'], { fen: '4k3/8/8/3r4/8/8/3B4/3K4 w - - 0 1' }),
    haz('clasifica|criticos:@cambia'),
    idea('Método', 'Uno a la vez', ['Junta unos diez errores, cuéntalos por causa y entrena el más frecuente durante dos semanas.', 'Si cambias de tema cada día, no sabrás qué funcionó.'], { fen: '4k3/8/8/3r4/8/8/3B4/3K4 w - - 0 1' }),
    haz('agrupa|5-1-2-1'),
  ],
  bloques: {
    propia: [dK([0, 3], 'suelta'), dAgrupa, dK([0, 3], 'oportunidad'), dK([0, 3]), dK([0, 3])],
    examen: [dK([1, 3]), dK([2, 3]), dK([1, 3], 'suelta'), dK([2, 3], 'oportunidad'), dK([1, 3]), dK([2, 3]), dAgrupa, dAgrupa],
    repaso: [dK([1, 3]), dK([2, 3]), dAgrupa, dK([1, 3])],
  },
  reglas: reglas([5, 3], [8, 7], [4, 3]),
};

// --- 10. Partidas modelo

const CLASE = { fuerza: 'Forzada: un jaque o una captura', peon: 'De peones: cambia la estructura o gana espacio', amenaza: 'De ataque: crea una amenaza nueva', coloca: 'De colocación: mejora una pieza o el rey' };
const claseDe = (pos: Chess, u: string): keyof typeof CLASE => {
  const after = play(pos, u);
  if (captura(pos, u) || after.isCheck()) return 'fuerza';
  if (roleAt(pos, origen(u)) === 'pawn') return 'peon';
  const before = enRiesgo(turnado(pos))?.length ?? 0;
  return (enRiesgo(after)?.length ?? 0) > before ? 'amenaza' : 'coloca';
};
/** Riesgos del rival antes de la jugada: se miran con el turno cambiado. */
const turnado = (pos: Chess) => { const s = pos.clone(); s.turn = rivalDe(pos); return s; };
const predice: Constructor = (parts, id, notacion) => {
  const r = trae(parts[0]!);
  const t = encuentra({
    titulo: 'Predice la jugada', texto: 'Quien juega ganó esta partida. ¿Qué jugó?', pista: (pos, x) => `Fue una decisión de este tipo. ${CLASE[claseDe(pos, x.l![0]!)]}.`,
    explica: (pos, x) => `${CLASE[claseDe(pos, x.l![0]!)]}.${partidaDe(x)}`, razon: (pos, _x, _n, u) => razonDe('¿Qué clase de decisión fue?', CLASE, claseDe(pos, u)),
  })(parts, id, notacion);
  return r.q?.[1] ? { ...t, vista: { ...t.vista, fen: r.q[0]!, previa: r.q[1].split(' ') }, solucion: { ...t.solucion, vista: { ...t.solucion.vista, fen: r.fen, previa: [] } } } : t;
};
const dM = (parte: [number, number]) => de('predice', 'modelo', ['momento'], parte);
export const partidasModelo: Leccion = {
  id: 'partidas-modelo', finito: true, datos: carga('modelo'), tareas: { predice },
  pasos: [
    idea('Método', 'Decide antes de mirar', ['Una partida modelo muestra un plan bien llevado. No pases las jugadas: tapa la siguiente, decide y luego compara.', 'Si aciertas, revisa si tu razón era la misma. Si fallas, busca qué vio el maestro.'], { fen: '6k1/pp3ppp/8/8/8/8/PP3PPP/2R3K1 w - - 0 1' }),
    haz('predice|modelo:@momento'),
    idea('Método', 'Elige partidas que te sirvan', ['Busca partidas con estructuras que tú juegas. Al final de cada ejercicio verás de qué partida salió: puedes buscarla completa.', 'Otra jugada igual de buena también cuenta como acierto.'], { fen: '6k1/pp3ppp/2p5/3p4/3P4/4P3/PP3PPP/6K1 w - - 0 1' }),
    haz('predice|modelo:@momento+6'),
  ],
  bloques: {
    propia: [dM([0, 3]), dM([0, 3]), dM([0, 3]), dM([0, 3]), dM([0, 3])],
    examen: [1, 2, 1, 2, 1, 2, 1, 2].map((p) => dM([p, 3])),
    repaso: [1, 2, 1, 2].map((p) => dM([p, 3])),
  },
  reglas: reglas([5, 3], [8, 5], [4, 2]),
};

// --- 11. Decidir sin certeza

const PERMITE = { jaque: 'Un jaque', captura: 'Una captura', tranquila: 'Una jugada tranquila que mejora o ataca' };
const permite = (pos: Chess, u: string, reply: string): keyof typeof PERMITE => { const a = play(pos, u); return play(a, reply).isCheck() ? 'jaque' : captura(a, reply) ? 'captura' : 'tranquila'; };
const descarta: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const bad = r.s!;
  const good = mezcla(aceptadas({ ...r, l: [] }), r.id).slice(0, 2);
  const reply = r.j![bad]![1];
  return pregunta(id, {
    titulo: 'Descarta una', texto: `${turnoDe(pos)} Tu intuición propone tres jugadas. Dos son buenas. ¿Cuál descartas?`, vista: vistaDe(r), opciones: mezcla([bad, ...good], `${r.id}d`).map((u) => ({ id: u, texto: san(pos, u, notacion) })), correcta: bad,
    explica: `Permite ${reply ? quoted(play(pos, bad), reply, notacion) : 'una respuesta fuerte'}.`, falla: 'Para cada una busca la respuesta más fuerte del rival. Basta un problema concreto para descartarla.', clase: 'calculo-incompleto', repasar: 'comparar', pista: 'Mira qué deja de defender cada una.', solucion: { flechas: [flecha(bad)] },
    ...(reply ? { razon: razonDe('¿Con qué la castiga el rival?', PERMITE, permite(pos, bad, reply), `Con ${quoted(play(pos, bad), reply, notacion)}.`) } : {}),
  });
};
const eligeBuena = sinLinea(encuentra({ titulo: 'Elige una buena', texto: 'Hay varias jugadas correctas y ninguna es perfecta. Decide sin gastar de más.', pista: () => 'Propón dos o tres, descarta las que tienen un problema y quédate con la que mejora una pieza.', explica: (pos, r) => `Había ${aceptadas({ ...r, l: [] }).length} jugadas igual de buenas en la práctica.${partidaDe(r)}` }));
const dV = (kind: string, parte: [number, number]) => de(kind, 'incierto', ['varias'], parte);
export const decidirIncierto: Leccion = {
  id: 'decidir-incierto', finito: true, datos: carga('incierto'), tareas: { descarta, elige: eligeBuena },
  pasos: [
    idea('Método', 'Propón, descarta, elige', ['Tu intuición propone jugadas porque ya viste muchas posiciones parecidas. El cálculo revisa que no tengan un problema concreto.', 'Descartar es más fácil que elegir: basta una respuesta fuerte del rival.'], { fen: 'r1bq1rk1/pp2bppp/2n1pn2/3p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 9' }),
    haz('descarta|incierto:@varias'),
    idea('Método', 'No busques la perfecta', ['Si dos jugadas sobreviven a tu revisión, elige la que mejora una pieza y conserva opciones. Y sigue adelante.', 'El tiempo que gastes comparando iguales te faltará después.'], { fen: 'r1bq1rk1/pp2bppp/2n1pn2/3p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 9' }),
    haz('elige|incierto:@varias+6'),
  ],
  bloques: {
    propia: [dV('descarta', [0, 3]), dV('elige', [0, 3]), dV('descarta', [0, 3]), dV('elige', [0, 3]), dV('descarta', [0, 3])],
    examen: [dV('descarta', [1, 3]), dV('descarta', [2, 3]), dV('descarta', [1, 3]), dV('descarta', [2, 3]), dV('elige', [1, 3]), dV('elige', [2, 3]), dV('elige', [1, 3]), dV('elige', [2, 3])],
    repaso: [dV('descarta', [1, 3]), dV('elige', [2, 3]), dV('descarta', [2, 3]), dV('elige', [1, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 11. Reloj

const PORQUE_RELOJ = { recaptura: 'Hay que recuperar lo que acaban de capturar', parejas: 'Muchas jugadas valen casi lo mismo', unica: 'Una jugada es claramente mejor que las demás y no es evidente' };
const cuanto: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const w = (r.t === 'piensa' ? 'unica' : r.s) as keyof typeof PORQUE_RELOJ;
  const best = laMejorJ(r);
  return pregunta(id, {
    titulo: '¿Piensas mucho o juegas pronto?', texto: `${turnoDe(pos)} Haz un vistazo de jaques, capturas y amenazas. ¿Este momento merece tiempo?`, vista: vistaDe(r), opciones: [{ id: 'piensa', texto: 'Me detengo a calcular' }, { id: 'pronto', texto: 'Juego pronto algo razonable' }], correcta: r.t,
    explica: `${PORQUE_RELOJ[w]}. ${w === 'parejas' ? `Una opción: ${quoted(pos, best, notacion)}.` : `Era ${quoted(pos, best, notacion)}.`}`, falla: w === 'unica' ? 'Prueba las jugadas naturales: casi todas permiten algo.' : 'Aquí no hay nada que decidir a fondo. Guarda el tiempo.', clase: 'mala-evaluacion', pista: '¿Qué pasa si haces la primera jugada natural que se te ocurre?', solucion: { flechas: [flecha(best)] },
    razon: razonDe('¿Por qué?', PORQUE_RELOJ, w),
  });
};
/** `reparte|minutos-jugadas`: la mitad se guarda y la otra se reparte. */
const reparte: Constructor = ([data], id) => {
  const [minutes, moves] = data!.split('-').map(Number) as [number, number];
  const right = minutes / 2 / moves;
  const text = (x: number) => (x < 1 ? `${Math.round(x * 60)} segundos` : x === 1 ? '1 minuto' : `${x} minutos`);
  return pregunta(id, { titulo: 'Reparte el tiempo', texto: `Te quedan ${minutes} minutos para ${moves} jugadas. Si guardas la mitad para los momentos críticos, ¿cuánto gastas en una jugada normal?`, vista: { fen: '8/8/8/8/8/8/8/8 w - - 0 1' }, opciones: [right / 2, right, right * 2, right * 4].map((x) => ({ id: String(x), texto: text(x) })), correcta: String(right), explica: `La mitad son ${minutes / 2} minutos. Entre ${moves} jugadas, ${text(right)} para cada una.`, falla: 'Primero parte el tiempo a la mitad y luego divide entre las jugadas.', clase: 'mala-evaluacion', pista: `La mitad son ${minutes / 2} minutos.` });
};
const PARES = [20, 30, 40].flatMap((m) => [20, 10, 40].map((n) => [m, n] as const)).concat([[60, 30], [60, 15], [80, 40], [80, 20], [90, 45], [90, 30], [16, 8], [24, 12], [12, 24], [10, 20]]).filter(([m, n]) => Number.isInteger((m / 2 / n) * 60 / 15));
const dReparte = (part: number): Ranura => (azar) => { const l = PARES.filter((_, i) => i % 3 === part); return `reparte|${l[ruedo(azar, l.length)]!.join('-')}`; };
const resuelve = conCandidatas(encuentra({ titulo: 'Este sí merecía tiempo', texto: 'Una jugada es claramente mejor. Calcula sin prisa.', pista: () => 'Anota dos o tres candidatas y busca la mejor respuesta contra cada una.', explica: () => 'Las demás jugadas naturales empeoraban la posición.' }));
const dL = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'reloj', tipos, parte);
export const tiempoReloj: Leccion = {
  id: 'tiempo-reloj', finito: true, datos: carga('reloj'), tareas: { cuanto, reparte, resuelve: sinLinea(resuelve) },
  pasos: [
    idea('Concepto', 'El tiempo también se gasta', ['En una partida con reloj tienes una cantidad fija para todas tus jugadas. Si se acaba, pierdes.', 'Juega pronto las recapturas y las posiciones donde muchas jugadas valen lo mismo. Detente cuando una sola jugada funciona.'], { fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1' }),
    haz('cuanto|reloj:@pronto'),
    idea('Método', 'Guarda la mitad', ['Una guía sencilla: aparta la mitad del tiempo para los momentos críticos y reparte la otra mitad entre las jugadas normales.', 'Si llevas mucho tiempo entre dos jugadas iguales, elige una y sigue.'], { fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1' }),
    haz('reparte|40-20'),
  ],
  bloques: {
    propia: [dL('cuanto', ['piensa'], [0, 3]), dL('cuanto', ['pronto'], [0, 3]), dReparte(0), dL('resuelve', ['piensa'], [0, 3]), dL('cuanto', ['pronto', 'piensa'], [0, 3])],
    examen: [dL('cuanto', ['piensa'], [1, 3]), dL('cuanto', ['pronto'], [1, 3]), dL('cuanto', ['pronto'], [2, 3]), dL('cuanto', ['piensa'], [2, 3]), dL('cuanto', ['pronto', 'piensa'], [1, 3]), dReparte(1), dL('resuelve', ['piensa'], [1, 3]), dL('resuelve', ['piensa'], [2, 3])],
    repaso: [dL('cuanto', ['piensa'], [1, 3]), dL('cuanto', ['pronto'], [2, 3]), dReparte(2), dL('resuelve', ['piensa'], [2, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 11. Transformar

const ENTREGA = { devuelve: 'Material: devuelvo una parte de lo que tenía de más', cambia: 'Actividad: intercambio piezas para simplificar' };
const transforma = encuentra({
  titulo: 'Transforma tu ventaja', texto: 'Vas mejor. Encuentra cómo cambiar tu ventaja por otra más fácil de ganar.', pista: (_p, r) => (r.t === 'devuelve' ? 'No quieras conservarlo todo.' : 'Busca un intercambio que deje al rival sin defensa.'),
  explica: (pos, r) => { const lead = material(pos, pos.turn) - material(pos, rivalDe(pos)); return `${ENTREGA[r.t as keyof typeof ENTREGA]}. ${lead > 0 ? `Tenías ${lead} punto${lead > 1 ? 's' : ''} de más y la ventaja sigue siendo grande.` : 'La ventaja sigue siendo grande.'}${partidaDe(r)}`; },
  razon: (_p, r) => razonDe('¿Qué entregas a cambio?', ENTREGA, r.t),
});
/** `conviene|clave`: un intercambio con ventaja, frente a uno que ayuda al rival. */
const conviene: Constructor = ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const yes = key!.startsWith('transforma');
  const u = yes ? r.l![0]! : r.s!;
  const alt = yes ? u : r.q![0]!;
  return pregunta(id, { titulo: '¿Te ayuda este intercambio?', texto: `${turnoDe(pos)} Piensas en ${quoted(pos, u, notacion)}. Compara la posición de ahora con la que queda.`, vista: { ...vistaDe(r), flechas: [flecha(u)] }, opciones: [{ id: 'si', texto: 'Sí, mi ventaja queda mejor' }, { id: 'no', texto: 'No, ayuda más al rival' }], correcta: yes ? 'si' : 'no', explica: yes ? `Era lo mejor. La ventaja se mantiene con menos piezas.${partidaDe(r)}` : `Era mejor ${quoted(pos, alt, notacion)}.${partidaDe(r)}`, falla: 'Imagina el tablero sin las dos piezas. ¿Quién quedó con las más activas?', pista: 'Mira primero si llevas ventaja y si el rival recaptura mejorando.', solucion: { flechas: [flecha(alt)] } });
};
const dW = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'transforma', tipos, parte);
const dNo = (parte: [number, number]) => de('conviene', 'cambios', ['evita'], parte);
export const transformar: Leccion = {
  id: 'transformar', finito: true, datos: carga('transforma', 'cambios'), tareas: { transforma, conviene },
  pasos: [
    idea('Concepto', 'Las ventajas se usan', ['Transformar una ventaja es cambiarla por otra que dure más. Aquí las blancas tienen un peón de más y la torre activa.', 'Intercambian torres y pierden actividad. A cambio queda un final de peones muy sencillo.'], { fen: '3r4/4kpp1/7p/8/8/8/PP3PP1/3R2K1 w - - 0 1', previa: ['d1d8', 'e7d8'] }),
    haz('transforma|transforma:@cambia'),
    idea('Método', 'Devuelve un poco para quedarte con lo demás', ['Si tienes material de más y te atacan, entrega algo para quitar el ataque. Quien quiere conservarlo todo suele perderlo todo.', 'Antes de hacerlo, compara: ¿la posición nueva es más fácil de ganar que la de ahora?'], { fen: '3r4/4kpp1/7p/8/8/8/PP3PP1/3R2K1 w - - 0 1' }),
    haz('conviene|cambios:@evita'),
  ],
  bloques: {
    propia: [dW('transforma', ['cambia'], [0, 3]), dW('transforma', ['devuelve'], [0, 3]), dNo([0, 3]), dW('conviene', ['cambia'], [0, 3]), dW('transforma', ['cambia', 'devuelve'], [0, 3])],
    examen: [dW('transforma', ['cambia'], [1, 3]), dW('transforma', ['cambia'], [2, 3]), dW('transforma', ['devuelve'], [1, 3]), dW('transforma', ['devuelve'], [2, 3]), dNo([1, 3]), dNo([2, 3]), dW('conviene', ['cambia'], [1, 3]), dW('conviene', ['cambia'], [2, 3])],
    repaso: [dW('transforma', ['cambia'], [1, 3]), dW('transforma', ['devuelve'], [2, 3]), dNo([1, 3]), dW('conviene', ['cambia'], [2, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 11. Compensación

const RECIBE = { rey: 'El rey rival está más expuesto', actividad: 'Mis piezas trabajan más', peones: 'El rival tiene peones más débiles', espacio: 'Tengo más espacio', nada: 'Nada concreto' };
type Recibe = keyof typeof RECIBE;
const recibe = (r: Real): Recibe | undefined => {
  const pos = posicionDe(r);
  const mine = (Object.entries(factores(pos)) as [Factor, number][]).filter(([k]) => k !== 'material').map(([k, v]) => [k, pos.turn === 'white' ? v : -v] as const);
  const strong = mine.filter(([, v]) => v >= 0.9);
  if (r.t === 'no') return mine.every(([, v]) => v < 0.6) ? 'nada' : undefined;
  return strong.length === 1 && mine.every(([k, v]) => k === strong[0]![0] || v < 0.8) ? strong[0]![0] as Recibe : undefined;
};
const hay: Constructor = ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const w = recibe(r);
  const less = material(pos, rivalDe(pos)) - material(pos, pos.turn);
  const who = bandoDe(pos.turn);
  return pregunta(id, {
    titulo: '¿Hay compensación?', texto: `Las ${who} tienen ${less} punto${less > 1 ? 's' : ''} menos y les toca. ¿Reciben lo suficiente a cambio?`, vista: vistaDe(r), opciones: [{ id: 'si', texto: 'Sí, está equilibrado o mejor' }, { id: 'no', texto: 'No, solo hay menos material' }], correcta: r.t,
    explica: `${w ? `${RECIBE[w]}. ` : ''}${r.t === 'si' ? 'La posición se sostiene con menos material.' : 'El rival está mejor.'}${partidaDe(r)}`, falla: 'Recorre rey, actividad, peones y espacio. ¿Puedes señalar algo concreto?', pista: 'Imagina que el rival recibe dos jugadas tranquilas. ¿Qué te quedaría?',
    ...(w ? { razon: { pregunta: `¿Qué reciben las ${who} a cambio?`, opciones: opciones(RECIBE).map((o) => ({ ...o, texto: o.texto.replace('Mis piezas', 'Sus piezas').replace('Tengo', 'Tienen') })), correcta: w, explica: `${RECIBE[w].replace('Mis piezas', 'Sus piezas').replace('Tengo', 'Tienen')}.` } } : {}),
  });
};
const conserva = completa({ titulo: 'Conserva la iniciativa', texto: 'Cada jugada debe obligar. Llega hasta donde se cobra.', explica: cobra });
const dH = (t: string, parte: [number, number], f?: (r: Real) => boolean) => de('hay', 'compensa', [t], parte, undefined, f);
const dN = (parte: [number, number]) => de('conserva', 'ataque', ['mate', 'gana'], parte);
const conRecibo = (r: Real) => recibe(r) !== undefined;
export const compensacion: Leccion = {
  id: 'compensacion', finito: true, datos: carga('compensa', 'ataque'), tareas: { hay, conserva },
  pasos: [
    idea('Concepto', '¿Qué recibes?', ['La compensación es lo que tienes a cambio del material que falta: ataque, piezas activas, espacio o debilidades rivales.', 'Aquí las negras tienen una torre menos y nada a cambio. No hay compensación.'], { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1' }),
    haz('hay|compensa:@si'),
    idea('Concepto', 'La iniciativa se gasta', ['Tienes la iniciativa si cada jugada tuya crea una amenaza y el rival solo contesta.', 'Si juegas una jugada lenta, el rival se ordena y el material vuelve a contar. Sigue apretando hasta cobrar.'], { fen: '6k1/5ppp/8/6N1/8/3B4/5PPP/3Q2K1 w - - 0 1' }),
    haz('conserva|ataque:@gana'),
  ],
  bloques: {
    propia: [dH('si', [0, 3]), dH('no', [0, 3], conRecibo), dN([0, 3]), dH('si', [0, 3], conRecibo), dH('no', [0, 3])],
    examen: [dH('si', [1, 3]), dH('si', [2, 3]), dH('no', [1, 3]), dH('no', [2, 3]), dH('si', [1, 3]), dH('no', [2, 3]), dN([1, 3]), dN([2, 3])],
    repaso: [dH('si', [1, 3]), dH('no', [2, 3]), dN([1, 3]), dH('si', [2, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- 11. Defensa

const RECURSO = { jaque: 'Un jaque que gana tiempo', captura: 'Eliminar o intercambiar a un atacante', rey: 'Mover el rey a tiempo', cubre: 'Cubrir o bloquear con otra pieza' };
const recurso = (pos: Chess, u: string): keyof typeof RECURSO => (play(pos, u).isCheck() ? 'jaque' : captura(pos, u) ? 'captura' : roleAt(pos, origen(u)) === 'king' ? 'rey' : 'cubre');
const salva = encuentra({
  titulo: 'Salva la partida', texto: 'Estás en problemas. Una jugada sostiene la posición.', pista: () => 'Nombra la amenaza. Después busca jaques, intercambios y bloqueos.', explica: (pos, r) => `Recurso: ${RECURSO[recurso(pos, r.l![0]!)].toLowerCase()}.`,
  razon: (pos, _r, _n, u) => razonDe('¿Qué recurso defensivo usaste?', RECURSO, recurso(pos, u)),
});
const sosten = completa({ titulo: 'Sostén la defensa', texto: 'No basta la primera jugada. Sigue encontrando las siguientes.', explica: (pos, r) => `Recurso: ${RECURSO[recurso(pos, r.l![0]!)].toLowerCase()}.` });
const variasJ = (r: Real) => r.l!.length >= 3;
const dD = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'defensa', tipos, parte, undefined, kind === 'sosten' ? variasJ : undefined);
export const defensaDificil: Leccion = {
  id: 'defensa-dificil', finito: true, datos: carga('defensa'), tareas: { salva, sosten },
  pasos: [
    idea('Método', 'Nombra la amenaza', ['Peor no es perdido. Primero di con exactitud qué amenaza el rival. Muchas veces es una sola cosa.', 'Aquí las blancas amenazan mate en la última fila. Resuelto eso, la posición es pareja.'], { fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1', flechas: [{ desde: 'b1', hasta: 'b8', papel: 'ataca' }] }),
    haz('salva|defensa:@unica'),
    idea('Método', 'Cuatro recursos', ['Los recursos defensivos se buscan en orden: jaques que ganan tiempo, intercambiar atacantes, mover el rey y bloquear.', 'Si vas a perder algo, elige qué. Un peón a tiempo vale menos que una partida.'], { fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1' }),
    haz('salva|defensa:@salva'),
  ],
  bloques: {
    propia: [dD('salva', ['unica'], [0, 3]), dD('salva', ['salva'], [0, 3]), dD('sosten', ['salva', 'unica'], [0, 3]), dD('salva', ['unica'], [0, 3]), dD('salva', ['salva'], [0, 3])],
    examen: [dD('salva', ['unica'], [1, 3]), dD('salva', ['unica'], [2, 3]), dD('salva', ['salva'], [1, 3]), dD('salva', ['salva'], [2, 3]), dD('sosten', ['salva', 'unica'], [1, 3]), dD('sosten', ['salva', 'unica'], [2, 3]), dD('salva', ['unica'], [1, 3]), dD('sosten', ['salva', 'unica'], [1, 3])],
    repaso: [dD('salva', ['unica'], [2, 3]), dD('salva', ['salva'], [1, 3]), dD('sosten', ['salva', 'unica'], [2, 3]), dD('salva', ['unica'], [1, 3])],
  },
  reglas: reglas([5, 3], [8, 5], [4, 2]),
};

// --- 11. Cálculo de maestro

export const calculoMaestro = nivelLargo('calculo-maestro', 'maestro', [
  idea('Método', 'Trabaja por capas', ['Estos son los más difíciles del curso. Puedes tardar diez o quince minutos en uno, y está bien fallar.', 'Capa uno: candidatas. Capa dos: la línea principal de cada una. Capa tres: las respuestas que la rompen. Capa cuatro: comparar.'], { fen: 'r4rk1/5Npp/8/8/8/1Q6/6PP/7K w - - 0 1' }),
  haz('linea|largo:@largo'),
  idea('Método', 'Segunda revisión', ['Antes de mover, recorre otra vez la línea elegida y pregunta en cada turno del rival: ¿tiene algo que no miré?', 'Muchos errores de jugadores fuertes no son por falta de profundidad. Son una respuesta omitida en la segunda jugada.'], { fen: 'r4rk1/5Npp/8/8/8/1Q6/6PP/7K w - - 0 1', previa: ['f7h6', 'g8h8'] }),
  haz('remata|=2r3k1/5ppp/8/8/8/8/4R3/K3R3 w - - 0 1=e2e8 c8e8 e1e8'),
]);

// --- 11. Repertorio propio

const quePlan: Constructor = ([name], id) => {
  const a = REPERTORIO.find((x) => x.id === name)!;
  const end = LINEAS[a.id]!.reduce(play, INICIAL());
  const others = mezcla(REPERTORIO.filter((x) => x.bando === a.bando && x.plan !== a.plan && !(a.id === 'dos-caballos' && x.id === 'italiana') && !(a.id === 'italiana' && x.id === 'dos-caballos')), a.id).slice(0, 2);
  return pregunta(id, { titulo: a.nombre, texto: `Terminó la línea. Llevas las ${bandoDe(a.bando)}. ¿Qué plan sigue?`, vista: { fen: fenOf(INICIAL()), previa: LINEAS[a.id]!, orientacion: a.bando }, opciones: mezcla([a, ...others], `${a.id}p`).map((x) => ({ id: x.id, texto: x.plan })), correcta: a.id, explica: 'Escribe el plan junto a la línea: es lo que recordarás cuando el rival cambie una jugada.', falla: 'Mira los peones del centro, las columnas abiertas y las piezas que faltan por salir.', pista: 'Descarta los planes que hablan de piezas o peones que no están ahí.', solucion: { fen: fenOf(end), previa: [] } });
};
/** `amplia|a-b-c`: derrotas por respuesta rival. */
const amplia: Constructor = ([data], id) => {
  const [bando, ...n] = data!.split('-');
  const list = bando === 'b' ? ['la siciliana', 'la francesa', 'la Caro-Kann'] : ['el peón de rey', 'el peón de dama', 'la inglesa'];
  const nums = n.map(Number);
  const top = nums.indexOf(Math.max(...nums));
  return pregunta(id, { titulo: '¿Qué preparas primero?', texto: `Ejemplo: con ${bando === 'b' ? 'blancas' : 'negras'} perdiste ${nums.map((x, i) => `${x} de ${8} contra ${list[i]}`).join(', ')}. ¿Qué parte del repertorio trabajas?`, vista: { fen: fenOf(INICIAL()), orientacion: bando === 'b' ? 'white' : 'black' }, opciones: [...list.map((x, i) => ({ id: String(i), texto: `Contra ${x}` })), { id: 'todo', texto: 'Cambio todo el repertorio' }], correcta: String(top), explica: 'Se amplía donde se pierde. Lo demás ya funciona.', falla: 'Mira dónde pierdes más seguido.', pista: 'Los tres números son sobre la misma cantidad de partidas.' });
};
const dAmplia: Ranura = (azar) => { const top = ruedo(azar, 3); const max = 4 + ruedo(azar, 4); return `amplia|${ruedo(azar, 2) ? 'b' : 'n'}-${[0, 1, 2].map((i) => (i === top ? max : ruedo(azar, max - 1))).join('-')}`; };
const dPlan = (part: number): Ranura => (azar) => { const l = REPERTORIO.filter((_, i) => i % 2 === part); return `plan|${l[ruedo(azar, l.length)]!.id}`; };
const dRep = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'repertorio', tipos, parte);
const dLinea: Ranura = (azar) => `linea|${REPERTORIO[ruedo(azar, REPERTORIO.length)]!.id}`;
export const repertorioPropio: Leccion = {
  id: 'repertorio-propio', finito: true, datos: carga('repertorio'), tareas: { ...primerRepertorio.tareas, plan: quePlan, amplia },
  pasos: [
    idea('Concepto', 'Posiciones que sabes jugar', ['Tu preparación no es una lista de jugadas. Para cada apertura escribe la línea, la estructura que resulta y el plan de los dos bandos.', 'A la estructura del tablero se llega desde varias aperturas. Estudiarla una vez sirve para todas.'], { fen: '6k1/pp3ppp/2p5/3p4/3P4/4P3/PP3PPP/6K1 w - - 0 1' }),
    haz('plan|caro'),
    idea('Método', 'Amplía donde pierdes', ['Tus partidas dicen qué respuesta te falta. Trabaja esa, no la que más te divierte.', 'No cambies todo después de una derrota: casi nunca se perdió por la apertura.'], { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' }),
    haz('amplia|b-6-2-1'),
  ],
  bloques: {
    propia: [dPlan(0), dRep('sigue', ['blancas', 'negras'], [0, 3]), dAmplia, dRep('sorpresa', ['sorpresa'], [0, 3]), dLinea, dPlan(0)],
    examen: [dPlan(1), dPlan(1), dAmplia, dRep('sigue', ['blancas'], [2, 3]), dRep('sigue', ['negras'], [1, 3]), dRep('sorpresa', ['sorpresa'], [1, 3]), dRep('sorpresa', ['sorpresa'], [2, 3]), dLinea, dLinea],
    repaso: [dPlan(1), dRep('sorpresa', ['sorpresa'], [2, 3]), dRep('sigue', ['negras', 'blancas'], [2, 3]), dLinea],
  },
  reglas: reglas([6, 4], [9, 7], [4, 3]),
};

// --- 11. Plan de entrenamiento

const TEMAS_META = ['horquillas', 'clavadas', 'finales de torre', 'finales de peones', 'mates en dos', 'defensa', 'rupturas de peones', 'cálculo largo'];
/** `meta|tema-aciertos-dias`: distinguir una meta que se puede comprobar. */
const meta: Constructor = ([data], id) => {
  const [t, n, days] = data!.split('-').map(Number) as [number, number, number];
  const topic = TEMAS_META[t]!;
  const list = mezcla([
    { id: 'si', texto: `Resolver 10 posiciones nuevas de ${topic} y acertar ${n} al primer intento, en ${days} días` },
    { id: 'vaga', texto: `Mejorar mucho en ${topic} este mes` },
    { id: 'repite', texto: `Repetir las mismas 10 posiciones de ${topic} hasta saberlas de memoria` },
  ], data!);
  const POR = { completa: 'Dice cuánto, de qué y para cuándo, con posiciones nuevas', animo: 'Suena más motivadora', facil: 'Es la más fácil de cumplir' };
  return pregunta(id, { titulo: '¿Cuál es una meta útil?', texto: `Quieres trabajar ${topic}. Elige la meta que podrás comprobar.`, vista: { fen: '8/8/8/8/8/8/8/8 w - - 0 1' }, opciones: list, correcta: 'si', explica: 'Al terminar el plazo sabrás si la cumpliste.', falla: '¿Cómo sabrías, sin discutir, que la cumpliste?', pista: 'Busca un número, un tema y una fecha.', razon: razonDe('¿Por qué sirve?', POR, 'completa') });
};
const dMeta: Ranura = (azar) => `meta|${ruedo(azar, TEMAS_META.length)}-${6 + ruedo(azar, 3)}-${[7, 10, 14][ruedo(azar, 3)]}`;
const SIGUE = { cambia: 'Paso al siguiente error de mi lista', sigue: 'Sigo igual unos días más', baja: 'Bajo la dificultad y repaso la lección' };
/** `ajusta|tema-meta-resultado`. */
const ajusta: Constructor = ([data], id) => {
  const [t, goal, got] = data!.split('-').map(Number) as [number, number, number];
  const right = got >= goal ? 'cambia' : got >= goal - 2 ? 'sigue' : 'baja';
  return pregunta(id, { titulo: '¿Qué haces ahora?', texto: `Tu meta era acertar ${goal} de 10 posiciones nuevas de ${TEMAS_META[t]}. Acertaste ${got}.`, vista: { fen: '8/8/8/8/8/8/8/8 w - - 0 1' }, opciones: opciones(SIGUE), correcta: right, explica: { cambia: 'Cumpliste. Lo repasarás más adelante, mezclado con otros temas.', sigue: 'Estás cerca: el material es el adecuado.', baja: 'Estás lejos: con material demasiado difícil se adivina más de lo que se aprende.' }[right], falla: 'Compara el resultado con la meta: ¿cumplida, cerca o lejos?', pista: 'Cerca es quedarse a uno o dos aciertos.' });
};
const dAjusta: Ranura = (azar) => { const goal = 6 + ruedo(azar, 3); const got = [goal + ruedo(azar, 2), goal - 1 - ruedo(azar, 2), 1 + ruedo(azar, goal - 4)][ruedo(azar, 3)]!; return `ajusta|${ruedo(azar, TEMAS_META.length)}-${goal}-${got}`; };
const LOTES_MEZCLA: [Lote, string[]][] = [['combinacion', ['dos']], ['defensa', ['salva', 'unica']], ['tipicas', TIPOS.tipicas!], ['prevenir', ['frena']], ['rupturas', TIPOS.rupturas!], ['ataque', ['mate', 'gana']], ['transforma', ['cambia', 'devuelve']], ['columnas', TIPOS.columnas!], ['modelo', ['momento']], ['reyactivo', ['peones', 'piezas']]];
/** Sin avisar el tema: así se presentan las posiciones en una partida. */
const mezclada = conCandidatas(encuentra({ titulo: 'Sin pistas', texto: 'Puede ser táctica, estrategia, defensa o final. Usa tu método completo.', pista: () => 'Empieza por la amenaza del rival. Después jaques, capturas y tu peor pieza.', explica: (pos, r) => `${CLASE[claseDe(pos, r.l![0]!)]}. ${cobra0(pos, r)}` }));
const cobra0 = (pos: Chess, r: Real) => (r.l!.length > 1 ? cobra(pos, r) : partidaDe(r).trim());
const dMezcla = (parte: [number, number]): Ranura => (azar) => { const [l, t] = LOTES_MEZCLA[ruedo(azar, LOTES_MEZCLA.length)]!; return de('mezclada', l, t, parte)(azar); };
export const planEntrenamiento: Leccion = {
  id: 'plan-entrenamiento', finito: true, datos: carga(...LOTES_MEZCLA.map(([l]) => l)), tareas: { meta, ajusta, mezclada },
  pasos: [
    idea('Concepto', 'Ahora diriges tú', ['El ciclo de entrenamiento es simple: juega una partida lenta, analízala, elige un error, practícalo y vuelve a jugar para ver si cambió.', 'Ponte metas que se puedan comprobar: cuánto, de qué y para cuándo.'], { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1' }),
    haz('meta|2-7-14'),
    idea('Realidad', 'Lo que falta después del curso', ['Aquí aprendiste el método y practicaste con posiciones de todos los niveles. Eso no te convierte en maestro por sí solo.', 'Llegar ahí toma años de partidas serias contra rivales fuertes. La diferencia es que ahora sabes qué hacer con cada una.'], { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' }),
    haz('mezclada|modelo:@momento+12'),
  ],
  bloques: {
    propia: [dMeta, dMezcla([0, 3]), dAjusta, dMezcla([0, 3]), dMezcla([0, 3])],
    examen: [dMeta, dAjusta, dAjusta, dMezcla([1, 3]), dMezcla([2, 3]), dMezcla([1, 3]), dMezcla([2, 3]), dMezcla([1, 3]), dMezcla([2, 3])],
    repaso: [1, 2, 1, 2].map((p) => dMezcla([p, 3])),
  },
  reglas: reglas([5, 3], [9, 7], [4, 3]),
};
export const etapaPreparacion = [analizarSolo, usarMotor, patronesError, partidasModelo, decidirIncierto, tiempoReloj, transformar, compensacion, defensaDificil, calculoMaestro, repertorioPropio, planEntrenamiento];
