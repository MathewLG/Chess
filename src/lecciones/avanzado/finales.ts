/** Etapa 6: finales con resultado exacto, finales de partidas reales y partidas contra Stockfish. */
import type { Chess } from 'chessops/chess';
import { makeSquare } from 'chessops/util';
import { carga, posicionDe } from '../../content/reales.ts';
import type { Real } from '../../content/types.ts';
import { fenOf, load, material, play } from '../../rules/position.ts';
import { casillasClave, corre, cuadrado, oposicion } from '../../rules/finales.ts';
import { destino, origen } from '../../rules/temas.ts';
import type { Constructor, Meta, Razon } from '../../tareas/types.ts';
import { haz, idea, reglas } from '../comun.ts';
import type { Leccion } from '../types.ts';
import { aceptadas, bandoDe, completa, de, encuentra, flecha, laMejor, pregunta, quoted, rivalDe, roleAt, trae, turnoDe, vistaDe } from './comun.ts';
import { cobra } from './tactica.ts';

const rey = (pos: Chess, c: 'white' | 'black') => makeSquare(pos.board.kingOf(c)!);
const peon = (pos: Chess) => makeSquare([...pos.board.pieces('white', 'pawn')][0]!);
const valorDe = (r: Real) => Math.max(...Object.values(r.j!).map(([v]) => v));
/** El bando con peón gana. En las tablas siempre es el blanco. */
const ganaBlanco = (pos: Chess, r: Real) => valorDe(r) === (pos.turn === 'white' ? 900 : -900);
const RESULTADO = [{ id: 'gana', texto: 'Ganan las blancas' }, { id: 'empata', texto: 'Es empate' }];

/** Por qué una jugada de rey o de peón conserva el resultado. */
function motivo(pos: Chess, uci: string): string {
  const after = play(pos, uci);
  const kingMove = roleAt(pos, origen(uci)) === 'king';
  const pawns = after.board.pieces('white', 'pawn');
  const simple = after.board.occupied.size() === 3 && pawns.size() === 1;
  if (simple && kingMove && pos.turn === 'white' && casillasClave(peon(after)).includes(destino(uci))) return 'Tu rey ocupa una casilla clave: el peón va a coronar.';
  if (kingMove && oposicion(after)) return 'Quedan los reyes frente a frente y le toca al rival: tienes la oposición.';
  if (simple && kingMove && pos.turn === 'black' && destino(uci)[0] === peon(after)[0]) return 'Tu rey se queda delante del peón, en su misma columna.';
  if (roleAt(pos, origen(uci)) === 'pawn') return 'El peón avanza justo ahora: antes o después el resultado cambia.';
  return 'Las demás jugadas cambian el resultado.';
}
/** `juicio|clave`: resultado exacto con juego correcto. */
const juicio = (razon: (pos: Chess, r: Real) => Razon | undefined, consejo: string, explica: (pos: Chess, r: Real) => string): Constructor => ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const wins = ganaBlanco(pos, r);
  const why = razon(pos, r);
  return pregunta(id, {
    titulo: '¿Se gana o se empata?', texto: `${turnoDe(pos)} Los dos bandos juegan lo mejor posible.`, vista: { ...vistaDe(r), orientacion: 'white' }, opciones: RESULTADO, correcta: wins ? 'gana' : 'empata',
    explica: `${explica(pos, r)} Resultado exacto: ${wins ? 'ganan las blancas' : 'empate'}.`, falla: consejo, pista: consejo, solucion: { flechas: [flecha(laMejor(r))] }, ...(why ? { razon: why } : {}),
  });
};
/** `unica|clave`: una sola jugada conserva el resultado. */
const unica = (titulo: string, consejo: string, porque: (pos: Chess, uci: string) => string = motivo): Constructor => ([key], id, notacion) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const ok = aceptadas(r);
  const best = laMejor(r);
  const wins = r.j ? valorDe(r) === 900 : r.q?.[0] === 'gana';
  return {
    id, titulo, texto: `${turnoDe(pos)} ${wins ? 'Se gana' : 'Se empata'}, pero solo con ${ok.length === 1 ? 'una jugada' : 'muy pocas jugadas'}.`, vista: vistaDe(r), accion: { tipo: 'jugada' },
    revisa: ([x]) => {
      if (ok.includes(x!)) return { bien: true, texto: porque(pos, x!) };
      const [value, reply] = r.j?.[x!] ?? [0, null];
      return { bien: false, clase: 'calculo-incompleto', texto: `Con esa ${value === 0 ? 'solo se empata' : 'se pierde'}.${reply ? ` El rival contesta ${quoted(play(pos, x!), reply, notacion)}.` : ''}` };
    },
    correcta: [best], solucion: { texto: `Era ${quoted(pos, best, notacion)}. ${porque(pos, best)}`, vista: { flechas: [flecha(best)] } }, pista: consejo,
  };
};
/** Partida desde una posición guardada. */
const juega = (titulo: string, texto: string, consejo: string, meta: (pos: Chess) => Meta): Constructor => ([key], id) => {
  const r = trae(key!);
  const from = posicionDe(r);
  const pos = r.t === 'cambio' ? r.l!.reduce(play, from) : from;
  return {
    id, titulo, texto, vista: { fen: fenOf(pos), orientacion: meta(pos).bando }, accion: { tipo: 'partida', meta: meta(pos) },
    revisa: ([x]) => (x === 'ganada' ? { bien: true, texto: 'Lo demostraste sobre el tablero, no solo en teoría.' } : { bien: false, clase: 'calculo-incompleto', texto: consejo }),
    correcta: ['ganada'], solucion: { texto: consejo },
  };
};

// --- Rey y peón

const PORQUE_KP: [string, string, (p: Chess) => boolean, boolean][] = [
  ['clave', 'El rey blanco ocupa una casilla clave', (p) => casillasClave(peon(p)).includes(rey(p, 'white')), true],
  ['orilla', 'Es un peón de la orilla y el rey negro llega al rincón', (p) => 'ah'.includes(peon(p)[0]!), false],
  ['frente', 'Los reyes están frente a frente y las blancas tienen que ceder', (p) => oposicion(p) && p.turn === 'white', false],
];
const razonKP = (pos: Chess, r: Real): Razon | undefined => {
  const wins = ganaBlanco(pos, r);
  const hits = PORQUE_KP.filter(([, , test]) => test(pos));
  if (hits.length !== 1 || hits[0]![3] !== wins) return undefined;
  return { pregunta: '¿Qué lo decide?', opciones: PORQUE_KP.map(([k, texto]) => ({ id: k, texto })), correcta: hits[0]![0], explica: `${hits[0]![1]}.` };
};
const CONSEJO_KP = 'Mira tres cosas: si el rey blanco va delante del peón, si los reyes quedan frente a frente y a quién le toca.';
const marcaClave: Constructor = ([fen], id) => {
  const pos = load(fen!);
  const right = casillasClave(peon(pos));
  return {
    id, titulo: 'Marca las casillas clave', texto: 'Toca las casillas donde el rey blanco asegura la coronación.', vista: { fen: fen! }, accion: { tipo: 'casillas', varias: true },
    revisa: (x) => { const extra = x.filter((s) => !right.includes(s)); const n = right.filter((s) => !x.includes(s)).length; return extra.length + n === 0 ? { bien: true, texto: 'Si tu rey llega a cualquiera de ellas, el peón corona.' } : { bien: false, clase: 'concepto-faltante', sobran: extra, texto: n > 0 ? `Te falta${n > 1 ? 'n' : ''} ${n}. Dos filas por delante del peón: su columna y las dos vecinas.` : 'Hay alguna de más.' }; },
    correcta: right, solucion: { texto: `Son ${right.join(', ')}.`, vista: { destinos: right } }, pista: 'Dos filas por delante del peón.',
  };
};
const corona = juega('Lleva el peón a coronar', 'Tienes 25 jugadas. Primero el rey, después el peón.', 'Pon tu rey delante del peón y gana una casilla clave antes de avanzarlo. Cuidado con ahogar al rival.', () => ({ bando: 'white', gana: 'decisiva', maximo: 25, nivel: 6 }));
const aguanta = juega('Defiende el empate', 'Tu rey está solo. No dejes coronar durante 15 jugadas, o consigue el empate antes.', 'Quédate delante del peón, retrocede en línea recta y responde poniéndote frente al rey rival.', () => ({ bando: 'black', gana: 'resiste', maximo: 15, nivel: 6 }));
const juicioKP = juicio(razonKP, CONSEJO_KP, (pos, r) => { const w = razonKP(pos, r); return w ? w.explica : ganaBlanco(pos, r) ? 'El rey blanco logra abrirle camino al peón.' : 'El rey negro llega a tiempo delante del peón.'; });
const dF = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'finalpeon', tipos, parte);
export const finalReyPeon: Leccion = {
  id: 'final-rey-peon', finito: true, datos: carga('finalpeon'), tareas: { juicio: juicioKP, unica: unica('La única jugada', CONSEJO_KP), clave: marcaClave, corona, aguanta },
  pasos: [
    idea('Concepto', 'Casi no quedan piezas', ['Cuando casi todo se ha intercambiado empieza un final. Ahí un peón vale oro, porque puede coronar.', 'Con un solo peón, lo que importa es dónde está tu rey. Si ocupa una de las tres casillas marcadas, gana siempre. Son las casillas clave.'], { fen: '4k3/8/8/8/4P3/4K3/8/8 w - - 0 1', destinos: ['d6', 'e6', 'f6'] }),
    haz('clave|4k3/8/8/8/8/2P5/2K5/8 w - - 0 1'),
    idea('Defensa', 'Frente a frente', ['Los reyes están cara a cara y les toca a las blancas: tienen que ceder. Es la oposición, igual que en el mate con torre.', 'El que defiende se pone delante del peón, retrocede en línea recta y busca quedar así.'], { fen: '8/8/8/4k3/8/4K3/4P3/8 w - - 0 1', flechas: [{ desde: 'e5', hasta: 'e4', papel: 'defiende' }] }),
    haz('unica|=8/8/4k3/8/8/4K3/4P3/8 w - - 0 1=e3e4=gana'),
    idea('Excepción', 'El peón de la orilla', ['Con el peón en una orilla, al rey negro le basta con llegar al rincón. Las blancas no lo pueden sacar de ahí: si se acercan, queda ahogado.', 'Recuérdalo antes de intercambiar todo por un peón así.'], { fen: 'k7/8/K7/P7/8/8/8/8 w - - 0 1' }),
    haz('juicio|finalpeon:@juicio-e'),
  ],
  bloques: {
    propia: [dF('juicio', ['juicio-g'], [0, 2]), dF('unica', ['gana'], [0, 2]), dF('juicio', ['juicio-e'], [0, 2]), dF('corona', ['partida-g'], [0, 2]), dF('unica', ['empata'], [0, 2]), dF('aguanta', ['partida-e'], [0, 2])],
    examen: [dF('juicio', ['juicio-g'], [1, 2]), dF('juicio', ['juicio-e'], [1, 2]), dF('unica', ['gana'], [1, 2]), dF('unica', ['empata'], [1, 2]), dF('unica', ['gana'], [1, 2]), dF('unica', ['empata'], [1, 2]), dF('corona', ['partida-g'], [1, 2]), dF('aguanta', ['partida-e'], [1, 2])],
    repaso: [dF('juicio', ['juicio-g', 'juicio-e'], [1, 2]), dF('unica', ['gana'], [1, 2]), dF('unica', ['empata'], [1, 2]), dF('corona', ['partida-g'], [1, 2])],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Carrera

const LUGAR = { dentro: 'Está dentro del cuadrado', entra: 'Está fuera, pero le toca y entra', fuera: 'Está fuera y no alcanza a entrar' };
const lado = (pos: Chess): -1 | 1 => (rey(pos, 'black').charCodeAt(0) < peon(pos).charCodeAt(0) ? -1 : 1);
const alcanza: Constructor = ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const c = corre(pos);
  const zone = cuadrado(peon(pos), lado(pos));
  const where = zone.includes(rey(pos, 'black')) ? 'dentro' : c.alcanza ? 'entra' : 'fuera';
  return pregunta(id, {
    titulo: '¿El rey negro alcanza al peón?', texto: `${turnoDe(pos)} El peón solo corre. Decide sin contar jugada por jugada.`, vista: { ...vistaDe(r), orientacion: 'white', foco: peon(pos) },
    opciones: [{ id: 'si', texto: 'Sí, lo alcanza' }, { id: 'no', texto: 'No, el peón corona' }], correcta: c.alcanza ? 'si' : 'no',
    explica: `${LUGAR[where]}. Al peón le faltan ${c.pasos} jugadas para ${c.meta}.`, falla: 'Dibuja el cuadrado desde el peón hasta la última fila y fíjate a quién le toca.', clase: 'calculo-incompleto',
    pista: `Al peón le faltan ${c.pasos} jugadas. El cuadrado mide ${c.pasos + 1} casillas por lado.`, solucion: { destinos: zone },
    razon: { pregunta: '¿Dónde está el rey negro?', opciones: Object.entries(LUGAR).map(([k, texto]) => ({ id: k, texto })), correcta: where, explica: `${LUGAR[where]}.` },
  });
};
const dC = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'carrera', tipos, parte);
export const reglaCuadrado: Leccion = {
  id: 'regla-cuadrado', finito: true, datos: carga('carrera'), tareas: { alcanza, unica: unica('La única jugada', 'Cuenta cuántas jugadas le faltan a cada peón y quién corona con jaque.') },
  pasos: [
    idea('Concepto', 'El cuadrado del peón', ['Este peón pasado ya no tiene peones rivales que lo frenen. Dibuja un cuadrado desde él hasta la última fila, igual de ancho que de largo.', 'Si el rey negro está dentro, lo alcanza. Aquí está justo afuera: si le toca, entra y llega. Si no le toca, el peón corona.'], { fen: '8/8/8/P3k3/8/8/8/6K1 b - - 0 1', destinos: cuadrado('a5', 1) }),
    haz('alcanza|=8/8/8/P3k3/8/8/8/6K1 w - - 0 1'),
    idea('Detalle', 'El primer paso doble', ['Si el peón no se ha movido, puede avanzar dos casillas. Dibuja el cuadrado como si ya estuviera una fila más adelante.', 'En una carrera de dos peones, cuenta también quién corona con jaque: ese gana un turno.'], { fen: '8/8/8/6k1/8/8/P7/6K1 w - - 0 1', destinos: cuadrado('a2', 1) }),
    haz('alcanza|=8/8/8/6k1/8/8/P7/7K b - - 0 1'),
  ],
  bloques: {
    propia: [dC('alcanza', ['alcanza'], [0, 2]), dC('alcanza', ['escapa'], [0, 2]), dC('unica', ['atrapa'], [0, 2]), dC('alcanza', ['escapa', 'alcanza'], [0, 2]), dC('unica', ['dos-gana'], [0, 2]), dC('unica', ['dos-empata'], [0, 2])],
    examen: [dC('alcanza', ['alcanza'], [1, 2]), dC('alcanza', ['escapa'], [1, 2]), dC('alcanza', ['alcanza', 'escapa'], [1, 2]), dC('unica', ['atrapa'], [1, 2]), dC('unica', ['dos-gana'], [1, 2]), dC('unica', ['dos-gana'], [1, 2]), dC('unica', ['dos-empata'], [1, 2]), dC('unica', ['atrapa'], [1, 2])],
    repaso: [dC('alcanza', ['alcanza', 'escapa'], [1, 2]), dC('unica', ['dos-gana'], [1, 2]), dC('unica', ['dos-empata'], [1, 2]), dC('unica', ['atrapa'], [1, 2])],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Rey activo

/** Qué busca el rey al terminar la línea, solo con hechos visibles. */
function mision(pos: Chess, r: Real): 'ataca' | 'defiende' | 'centro' | 'oposicion' {
  const u = r.l![0]!;
  const after = play(pos, u);
  const touch = (c: 'white' | 'black') => [...after.board.pieces(c, 'pawn')].some((s) => near(makeSquare(s), destino(u)));
  const before = (c: 'white' | 'black') => [...pos.board.pieces(c, 'pawn')].some((s) => near(makeSquare(s), origen(u)));
  if (oposicion(after)) return 'oposicion';
  if (touch(rivalDe(pos)) && !before(rivalDe(pos))) return 'ataca';
  if (touch(pos.turn) && !before(pos.turn)) return 'defiende';
  return 'centro';
}
const near = (a: string, b: string) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(Number(a[1]) - Number(b[1]))) === 1;
const MISION = { ataca: 'Ataca un peón rival', defiende: 'Protege un peón propio', oposicion: 'Se pone frente al rey rival y le deja el turno', centro: 'Se acerca a donde hará falta, sin tocar nada todavía' };
const reyActua = encuentra({
  titulo: 'Usa tu rey', texto: 'La mejor jugada es de rey. ¿Hacia dónde?', explica: (pos, r) => `${MISION[mision(pos, r)]}. ${cobra(pos, r)}`, pista: () => 'Pregunta qué peón rival es débil, cuál tuyo necesita ayuda y dónde quedaría el otro rey.',
  razon: (pos, r) => ({ pregunta: '¿Qué hace tu rey ahí?', opciones: Object.entries(MISION).map(([k, texto]) => ({ id: k, texto })), correcta: mision(pos, r), explica: `${MISION[mision(pos, r)]}.` }),
});
const reyLinea = completa({ titulo: 'Rey en marcha', texto: 'Empieza con el rey y termina la secuencia.', explica: (pos, r) => `${MISION[mision(pos, r)]}. ${cobra(pos, r)}` });
const dR = (kind: string, t: string, parte: [number, number]) => de(kind, 'reyactivo', [t], parte);
export const reyActivo: Leccion = {
  id: 'rey-activo', finito: true, datos: carga('reyactivo'), tareas: { rey: reyActua, linea: reyLinea },
  pasos: [
    idea('Concepto', 'Sin damas, el rey sale', ['Al principio escondes al rey. Cuando se van las damas, el peligro baja y se convierte en una pieza que pelea.', 'Una pieza con actividad alcanza muchas casillas útiles. El rey blanco del centro ataca y abre camino. El negro, en la orilla, mira.'], { fen: '7k/8/8/3K4/8/4P3/8/8 b - - 0 1', foco: 'd5' }),
    haz('rey|=8/8/8/3p3k/8/3K4/3P4/8 w - - 0 1=d3d4'),
    idea('Método', '¿Qué peón cae? ¿Cuál se salva?', ['En cada final pregunta: ¿qué peón rival puede atacar mi rey?, ¿cuál mío necesita ayuda?, ¿puedo cerrarle el paso al otro rey?', 'Muchas veces una sola casilla de diferencia decide si ganas o empatas.'], { fen: '8/8/3k4/p7/8/3K4/1P6/8 w - - 0 1' }),
    haz('linea|=8/8/4k3/8/8/4K3/4P3/8 w - - 0 1=e3e4'),
  ],
  bloques: {
    propia: [dR('rey', 'peones', [0, 3]), dR('rey', 'piezas', [0, 3]), dR('linea', 'peones', [0, 3]), dR('rey', 'peones', [0, 3]), dR('linea', 'piezas', [0, 3])],
    examen: [dR('rey', 'peones', [1, 3]), dR('rey', 'peones', [2, 3]), dR('rey', 'piezas', [1, 3]), dR('rey', 'piezas', [2, 3]), dR('linea', 'peones', [1, 3]), dR('linea', 'peones', [2, 3]), dR('linea', 'piezas', [1, 3]), dR('rey', 'peones', [1, 3])],
    repaso: [dR('rey', 'peones', [1, 3]), dR('rey', 'piezas', [2, 3]), dR('linea', 'peones', [2, 3]), dR('linea', 'piezas', [1, 3])],
  },
  reglas: reglas([5, 3], [8, 6], [4, 3]),
};

// --- Zugzwang

const TURNO: Record<string, string> = { '900': 'Gana', '0': 'Empata', '-900': 'Pierde' };
const pasaria: Constructor = ([key], id) => {
  const r = trae(key!);
  const pos = posicionDe(r);
  const yes = r.t.startsWith('espera');
  const now = String(valorDe(r));
  return pregunta(id, {
    titulo: '¿Le convendría pasar?', texto: `${turnoDe(pos)} Imagina que pudieran saltarse el turno. ¿Les iría mejor que moviendo?`, vista: { ...vistaDe(r), orientacion: 'white' },
    opciones: [{ id: 'si', texto: 'Sí: tener que mover les perjudica' }, { id: 'no', texto: 'No: pasar no les ayuda' }], correcta: yes ? 'si' : 'no',
    explica: yes ? `Moviendo, el resultado exacto es que ${TURNO[now]!.toLowerCase()} quien juega. Sin mover le iría mejor: es zugzwang.` : `Quien juega ${TURNO[now]!.toLowerCase()} de todas formas. No es zugzwang.`,
    falla: 'Prueba sus jugadas una por una: ¿todas ceden algo?', clase: 'calculo-incompleto', pista: 'Haz la lista de jugadas que tiene. ¿Alguna mantiene todo como está?',
    razon: { pregunta: 'Moviendo, ¿cómo termina para quien juega?', opciones: Object.entries(TURNO).map(([k, texto]) => ({ id: k, texto })), correcta: now, explica: `Con juego correcto: ${TURNO[now]!.toLowerCase()}.` },
  });
};
const dejaZug = unica('Déjalo en zugzwang', 'Busca la jugada que mantiene todo igual y le pasa el turno al rival.', (pos, u) => { const after = play(pos, u); return `Ahora las ${bandoDe(after.turn)} tienen que mover y cualquier jugada empeora su posición.`; });
const dZ = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'zugzwang', tipos, parte);
export const zugzwang: Leccion = {
  id: 'zugzwang', finito: true, datos: carga('zugzwang'), tareas: { pasaria, pone: dejaZug },
  pasos: [
    idea('Concepto', 'No se puede pasar', ['Las negras querrían quedarse quietas. Pero tienen que mover, y su única jugada deja entrar al rey blanco en d7. El peón corona.', 'A eso se le llama zugzwang: tener que mover te perjudica.'], { fen: '4k3/4P3/3K4/8/8/8/8/8 b - - 0 1', flechas: [{ desde: 'e8', hasta: 'f7', papel: 'defiende' }, { desde: 'd6', hasta: 'd7', papel: 'ataca' }] }),
    haz('pasaria|zugzwang:@espera'),
    idea('Método', 'Pierde un turno a propósito', ['Para poner en zugzwang al rival, busca una jugada que no cambie nada importante y le deje el turno.', 'Con reyes frente a frente, el que tiene que mover cede. Por eso a veces conviene llegar un turno después.'], { fen: '8/8/8/4k3/8/4K3/4P3/8 b - - 0 1' }),
    haz('pone|zugzwang:@pone'),
  ],
  bloques: {
    propia: [dZ('pasaria', ['espera'], [0, 2]), dZ('pone', ['pone'], [0, 2]), dZ('pasaria', ['normal', 'normal2'], [0, 2]), dZ('pone', ['pone2'], [0, 2]), dZ('pasaria', ['espera2'], [0, 2])],
    examen: [dZ('pasaria', ['espera'], [1, 2]), dZ('pasaria', ['normal'], [1, 2]), dZ('pasaria', ['espera2'], [1, 2]), dZ('pasaria', ['normal2'], [1, 2]), dZ('pone', ['pone'], [1, 2]), dZ('pone', ['pone'], [1, 2]), dZ('pone', ['pone2'], [1, 2]), dZ('pone', ['pone2'], [1, 2])],
    repaso: [dZ('pasaria', ['espera', 'espera2'], [1, 2]), dZ('pasaria', ['normal', 'normal2'], [1, 2]), dZ('pone', ['pone'], [1, 2]), dZ('pone', ['pone2'], [1, 2])],
  },
  reglas: reglas([5, 3], [8, 7], [4, 3]),
};

// --- Torres

const delante = (pos: Chess) => { const [p, k] = [peon(pos), rey(pos, 'black')]; return k[0] === p[0] && k[1]! > p[1]!; };
const juicioTorre = juicio((pos, r) => {
  const wins = ganaBlanco(pos, r);
  const front = delante(pos);
  if (front === wins) return undefined;
  return { pregunta: '¿Dónde está el rey que defiende?', opciones: [{ id: 'si', texto: 'Delante del peón: buena defensa' }, { id: 'no', texto: 'Apartado de la columna del peón: el peón tiene el camino abierto' }], correcta: front ? 'si' : 'no', explica: front ? 'Con el rey delante del peón y la torre activa, se defiende.' : 'Sin rey delante, el peón avanza.' };
}, 'Mira si el rey negro está delante del peón, qué tan avanzado va y qué tan activas están las torres.', (pos) => (delante(pos) ? 'El rey negro está delante del peón.' : 'El rey negro no está delante del peón.'));
const porTorre = (pos: Chess, u: string) => {
  const role = roleAt(pos, origen(u))!;
  if (role === 'rook') return play(pos, u).isCheck() ? 'El jaque de la torre obliga al rey antes de que se acomode.' : 'La torre llega a tiempo a la fila o columna que importa.';
  return role === 'king' ? 'Todo dependía de la casilla del rey.' : 'El peón avanza en el momento justo.';
};
const lucena = juega('Construye el puente', 'Tienes 25 jugadas para coronar o ganar la torre. Aleja al rey, sube tu torre a la cuarta fila y saca a tu rey.', 'Primero jaque de torre para alejar al rey rival. Luego torre a la cuarta fila. Sal con el rey y tapa los jaques con la torre.', () => ({ bando: 'white', gana: 'decisiva', maximo: 25, nivel: 6 }));
const philidor = juega('Defensa de Philidor', 'Resiste 15 jugadas. Tu torre vigila la sexta fila hasta que el peón avance.', 'Mueve la torre por la sexta fila. Cuando el peón pise esa fila, vete a la primera y da jaques desde lejos.', () => ({ bando: 'black', gana: 'resiste', maximo: 15, nivel: 6 }));
const dT = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'torre', tipos, parte);
export const finalesTorre: Leccion = {
  id: 'finales-torre', finito: true, datos: carga('torre'), tareas: { juicio: juicioTorre, unica: unica('La única jugada', 'Compara jaques de torre, cortar al rey con la torre y mover el rey. Solo una conserva el resultado.', porTorre), lucena, philidor },
  pasos: [
    idea('Ganar', 'La posición de Lucena', ['Tu rey está delante de su peón y la torre negra le cierra la salida. Se gana construyendo un puente.', 'Uno: jaque para alejar al rey negro. Dos: tu torre sube a la cuarta fila. Tres: sale tu rey, y cuando te den jaques, la torre se interpone.'], { fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', flechas: [{ desde: 'c1', hasta: 'd1', papel: 'ataca', numero: 1 }, { desde: 'd1', hasta: 'd4', papel: 'ataca', numero: 2 }] }),
    haz('lucena|=1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1'),
    idea('Empatar', 'La defensa de Philidor', ['Tu rey se queda delante del peón. Tu torre vigila la sexta fila: por ahí el rey blanco no pasa.', 'Espera moviendo la torre a los lados. Si el peón avanza a la sexta, el rey blanco pierde su escondite: vete a la primera fila y da jaques.'], { fen: '4k3/R7/7r/4P3/4K3/8/8/8 b - - 0 1', flechas: [{ desde: 'h6', hasta: 'a6', papel: 'defiende' }] }),
    haz('philidor|=4k3/R7/7r/4P3/4K3/8/8/8 b - - 0 1'),
  ],
  bloques: {
    propia: [dT('juicio', ['juicio-g'], [0, 2]), dT('unica', ['gana'], [0, 2]), dT('juicio', ['juicio-e'], [0, 2]), dT('unica', ['empata'], [0, 2]), dT('lucena', ['lucena'], [0, 2]), dT('philidor', ['philidor'], [0, 2])],
    examen: [dT('juicio', ['juicio-g'], [1, 2]), dT('juicio', ['juicio-e'], [1, 2]), dT('juicio', ['juicio-g', 'juicio-e'], [1, 2]), dT('unica', ['gana'], [1, 2]), dT('unica', ['gana'], [1, 2]), dT('unica', ['empata'], [1, 2]), dT('unica', ['empata'], [1, 2]), dT('lucena', ['lucena'], [1, 2]), dT('philidor', ['philidor'], [1, 2])],
    repaso: [dT('juicio', ['juicio-g', 'juicio-e'], [1, 2]), dT('unica', ['gana'], [1, 2]), dT('unica', ['empata'], [1, 2]), dT('lucena', ['lucena'], [1, 2])],
  },
  reglas: reglas([6, 4], [9, 7], [4, 3]),
};

// --- Piezas menores

const oscura = (s: string) => (s.charCodeAt(0) - 97 + Number(s[1])) % 2 === 1;
const alfilDe = (pos: Chess, c: 'white' | 'black') => { const [s] = pos.board.pieces(c, 'bishop'); return s === undefined ? undefined : makeSquare(s); };
const juicioMenor = juicio((pos) => {
  const [w, b] = [alfilDe(pos, 'white')!, alfilDe(pos, 'black')];
  const target = b ? oscura(b) : oscura(`${peon(pos)[0]}8`);
  const same = oscura(w) === target;
  return b
    ? { pregunta: '¿Cómo son los alfiles?', opciones: [{ id: 'si', texto: 'Van por casillas del mismo color' }, { id: 'no', texto: 'Van por casillas de distinto color' }], correcta: same ? 'si' : 'no', explica: same ? 'Se disputan las mismas casillas: se puede expulsar al que defiende.' : 'Nunca se disputan una casilla: el que defiende bloquea y no lo sacan.' }
    : { pregunta: '¿El alfil controla la casilla donde corona el peón?', opciones: [{ id: 'si', texto: 'Sí, es de su color' }, { id: 'no', texto: 'No, es del otro color' }], correcta: same ? 'si' : 'no', explica: same ? 'Puede echar al rey del rincón.' : 'No puede echar al rey del rincón.' };
}, 'Fíjate en el color de las casillas del alfil y en la casilla que tiene que controlar.', (pos) => (alfilDe(pos, 'black') ? `Alfiles de ${oscura(alfilDe(pos, 'white')!) === oscura(alfilDe(pos, 'black')!) ? 'igual' : 'distinto'} color.` : `El alfil ${oscura(alfilDe(pos, 'white')!) === oscura(`${peon(pos)[0]}8`) ? 'sí' : 'no'} controla ${peon(pos)[0]}8.`));
const porMenor = (pos: Chess, u: string) => {
  const role = roleAt(pos, origen(u))!;
  if (role === 'king') return oposicion(play(pos, u)) ? 'Tu rey se pone frente al rival y le deja el turno.' : 'Tu rey llega justo a la casilla que hacía falta.';
  return { bishop: 'El alfil controla a tiempo la casilla decisiva.', knight: 'El caballo cuida lo que hace falta y no estorba a su peón.', pawn: 'El peón avanza en el momento justo.' }[role as 'bishop' | 'knight' | 'pawn'];
};
const dM = (kind: string, tipos: string[], parte: [number, number]) => de(kind, 'menores', tipos, parte);
export const finalesMenores: Leccion = {
  id: 'finales-menores', finito: true, datos: carga('menores'), tareas: { juicio: juicioMenor, unica: unica('La única jugada', 'Decide qué casilla es la importante y quién la controla.', porMenor) },
  pasos: [
    idea('Concepto', 'El alfil del color equivocado', ['El peón corona en a8, que es clara. El alfil blanco va por casillas oscuras: nunca podrá echar al rey del rincón.', 'Es empate aunque las blancas tengan alfil y peón de más. Solo pasa con peones de la orilla.'], { fen: 'k7/8/1K6/P7/8/8/8/2B5 w - - 0 1', foco: 'a8' }),
    haz('juicio|menores:@color-g'),
    idea('Concepto', 'Alfiles de distinto color', ['El alfil negro va por casillas claras y el blanco por oscuras. Nunca se tocan.', 'El rey negro bloquea al peón en una casilla clara y el alfil blanco no puede atacarlo ahí. Con alfiles de distinto color, un peón de más suele no bastar.'], { fen: '8/8/4k3/8/4P3/3KB3/8/7b w - - 0 1', foco: 'e6' }),
    haz('juicio|menores:@distinto-e'),
  ],
  bloques: {
    propia: [dM('juicio', ['color-g'], [0, 2]), dM('juicio', ['color-e'], [0, 2]), dM('unica', ['cierra'], [0, 2]), dM('juicio', ['mismo-g', 'distinto-e'], [0, 2]), dM('unica', ['bloquea'], [0, 2]), dM('unica', ['caballo'], [0, 2])],
    examen: [dM('juicio', ['color-g', 'color-e'], [1, 2]), dM('juicio', ['mismo-g'], [1, 2]), dM('juicio', ['distinto-e'], [1, 2]), dM('unica', ['rincon'], [1, 2]), dM('unica', ['cierra'], [1, 2]), dM('unica', ['bloquea'], [1, 2]), dM('unica', ['gana'], [1, 2]), dM('unica', ['caballo'], [1, 2])],
    repaso: [dM('juicio', ['color-g', 'color-e'], [1, 2]), dM('juicio', ['mismo-g', 'distinto-e'], [1, 2]), dM('unica', ['bloquea', 'gana'], [1, 2]), dM('unica', ['caballo', 'cierra'], [1, 2])],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

// --- Convertir

const puntosDe = (pos: Chess) => material(pos, pos.turn) - material(pos, rivalDe(pos));
const cambia = encuentra({
  titulo: 'Simplifica', texto: 'Hay un intercambio que deja un final mejor. Encuéntralo.', explica: (pos, r) => `Se intercambian piezas y queda lo que te conviene. ${cobra(pos, r)}`, pista: () => 'Mira qué piezas se enfrentan. ¿Qué queda en el tablero si las quitas?',
  razon: (pos, r) => {
    const end = r.l!.reduce(play, pos);
    const more = material(end, pos.turn) - material(end, rivalDe(pos));
    const right = end.isCheckmate() ? 'mate' : more > 0 ? 'mas' : more === 0 ? 'igual' : undefined;
    return right && right !== 'mate' ? { pregunta: 'Al terminar la secuencia, ¿cómo queda el material?', opciones: [{ id: 'mas', texto: 'Tengo más que el rival' }, { id: 'igual', texto: 'Estamos iguales' }, { id: 'menos', texto: 'Tengo menos' }], correcta: right, explica: `Blancas ${material(end, 'white')}, negras ${material(end, 'black')}.` } : undefined;
  },
});
const cambiaLinea = completa({ titulo: 'Simplifica hasta el final', explica: cobra });
const convierte = juega('Convierte la ventaja', 'Llega a 5 puntos de ventaja en 40 jugadas, o da mate antes. Sin prisa.', 'Intercambia piezas y no peones, activa tu rey y avanza el peón pasado con apoyo.', (pos) => ({ bando: r0(pos), gana: 'decisiva', maximo: 40, nivel: 4 }));
const r0 = (pos: Chess): 'white' | 'black' => (material(pos, 'white') >= material(pos, 'black') ? 'white' : 'black');
/** Finales con ventaja clara, pero todavía no decisiva, para jugarlos completos. */
const jugable = (r: Real) => { const end = r.l!.reduce(play, posicionDe(r)); const lead = -puntosDe(end); return !end.isEnd() && lead >= 1 && lead <= 4 && end.board.pawn.size() >= 3 && r.l!.length % 2 === 1; };
const dV = (kind: string, parte: [number, number], filtra?: (r: Real) => boolean) => de(kind, 'simplifica', ['cambio'], parte, undefined, filtra);
export const convertir: Leccion = {
  id: 'convertir', finito: true, datos: carga('simplifica'), tareas: { cambia, linea: cambiaLinea, convierte },
  pasos: [
    idea('Concepto', 'Menos piezas, más ventaja', ['Las blancas tienen un peón de más. Intercambian torres: el rey negro recaptura y queda un final de peones ganado.', 'Eso es simplificar: quitar piezas para que tu ventaja sea lo único que importa. Intercambia piezas, no peones.'], { fen: '3r4/4kpp1/7p/8/8/8/PP3PP1/3R2K1 w - - 0 1', previa: ['d1d8', 'e7d8'] }),
    haz('cambia|=3r4/4kpp1/7p/8/8/3R4/PP3PP1/6K1 w - - 0 1=d3d8 e7d8'),
    idea('Cuidado', 'Mira a dónde llegas', ['No todo final con más material se gana. Torre y peón, alfil del color equivocado o alfiles de distinto color pueden ser empate.', 'Antes de intercambiar, evalúa la posición que queda como si fuera un ejercicio nuevo.'], { fen: 'k7/8/1K6/P7/8/8/8/2B5 w - - 0 1' }),
    haz('convierte|=8/4kpp1/7p/8/8/8/PP3PP1/6K1 w - - 0 1'),
  ],
  bloques: {
    propia: [dV('cambia', [0, 3]), dV('linea', [0, 3]), dV('cambia', [0, 3]), dV('convierte', [0, 3], jugable), dV('cambia', [0, 3])],
    examen: [dV('cambia', [1, 3]), dV('cambia', [2, 3]), dV('linea', [1, 3]), dV('linea', [2, 3]), dV('cambia', [1, 3]), dV('linea', [2, 3]), dV('cambia', [2, 3]), dV('convierte', [1, 3], jugable)],
    repaso: [dV('cambia', [1, 3]), dV('linea', [2, 3]), dV('cambia', [2, 3]), dV('convierte', [2, 3], jugable)],
  },
  reglas: reglas([5, 4], [8, 7], [4, 3]),
};
export const etapaFinales = [finalReyPeon, reglaCuadrado, reyActivo, zugzwang, finalesTorre, finalesMenores, convertir];
