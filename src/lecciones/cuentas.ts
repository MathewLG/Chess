/** Etapa 2: intercambios y cuenta de atacantes y defensores. */
import type { Chess } from 'chessops/chess';
import { parseSquare } from 'chessops/util';
import { capturasEn, saldo, secuencia } from '../rules/cambios.ts';
import { pointingAt } from '../rules/captures.ts';
import { capitalize, list, pieceAt, quoted, roleName } from '../rules/names.ts';
import { load, material, passTurn, play } from '../rules/position.ts';
import { arma, elige, entre, intenta, reparte } from '../tareas/azar.ts';
import type { Constructor, Ranura } from '../tareas/types.ts';
import { haz, idea, reglas } from './comun.ts';
import { puntos, valor } from './seguridad.ts';
import type { Leccion } from './types.ts';

let contadas: Record<string, string[]> = {};
/** Ejercicios generados cuya conclusión ya confirmó Stockfish. */
const cargaContadas = () => import('../content/contadas.json', { with: { type: 'json' } }).then((m) => { contadas = m.default as Record<string, string[]>; });
const deContadas = (key: string): Ranura => (azar) => { const l = contadas[key] ?? []; return l.length > 0 ? elige(azar, l) : undefined; };

const saldoTexto = (n: number) => (n > 0 ? `Ganas ${puntos(n)}` : n < 0 ? `Pierdes ${puntos(-n)}` : 'Quedas igual');
const flecha = (uci: string, papel: 'ataca' | 'defiende', numero?: number) => ({ desde: uci.slice(0, 2), hasta: uci.slice(2, 4), papel, ...(numero ? { numero } : {}) });
/** Lo que gana quien empieza si se juegan todas esas capturas. */
const resultado = (pos: Chess, line: string[]) => {
  const end = line.reduce(play, pos);
  const other = pos.turn === 'white' ? 'black' : 'white';
  return (material(end, pos.turn) - material(end, other)) - (material(pos, pos.turn) - material(pos, other));
};

/** `resultado|fen|captura|recaptura` */
const cuentaSimple: Constructor = ([fen, take, back], id, notacion) => {
  const pos = load(fen!);
  const [gain, cost] = [valor(pos, take!.slice(2, 4)), valor(pos, take!.slice(0, 2))];
  const right = gain - cost;
  const options = [...new Set([right, -right, gain, right === 0 ? -cost : 0])].sort((a, b) => b - a);
  return {
    id,
    titulo: '¿Cómo termina el intercambio?',
    texto: `Tú capturas (1) y el rival recaptura (2). Compara lo que recibes con lo que entregas.`,
    vista: { fen: fen!, flechas: [flecha(take!, 'ataca', 1), flecha(back!, 'defiende', 2)] },
    accion: { tipo: 'opcion', opciones: options.map((n) => ({ id: String(n), texto: saldoTexto(n) })) },
    revisa: ([r]) => (Number(r) === right ? { bien: true, texto: `Recibes ${gain} y entregas ${cost}.` }
      : { bien: false, clase: Number(r) === gain ? 'calculo-incompleto' : 'mala-evaluacion', ...(Number(r) === gain ? {} : { repasar: 'valor' }), texto: Number(r) === gain ? 'Eso es lo que recibes, pero falta restar la pieza que te recapturan.' : 'Resta otra vez: lo que recibes menos lo que entregas.' }),
    correcta: [String(right)],
    solucion: { texto: `Recibes ${puntos(gain)} por ${roleName(pos.board.get(parseSquare(take!.slice(2, 4))!)!.role)} y entregas ${cost} por ${roleName(pos.board.get(parseSquare(take!.slice(0, 2))!)!.role)}. ${saldoTexto(right)}. La jugada era ${quoted(pos, take!, notacion)}.` },
    pista: 'Peón 1, caballo 3, alfil 3, torre 5, dama 9.',
  };
};

/** Resultados posibles, de más a menos: el correcto junto a otros creíbles. */
const opcionesCuenta = (right: number, ...others: number[]) => [...new Set([right, ...others, -right, right + 2, right - 2])].slice(0, 4).sort((a, b) => b - a).map((n) => ({ id: String(n), texto: saldoTexto(n) }));
const cuentaDe = (pos: Chess, uci: string, notacion: Parameters<Constructor>[2]) => {
  const line = secuencia(pos, uci);
  let current = pos;
  const said = line.map((u) => { const text = quoted(current, u, notacion); current = play(current, u); return text; });
  return `${said.join(', ')}: ${saldoTexto(resultado(pos, line)).toLowerCase()}`;
};
/** `quien|fen|casilla`: elegir con qué pieza capturar. */
const quien: Constructor = ([fen, square], id, notacion) => {
  const pos = load(fen!);
  const all = capturasEn(pos, square!);
  const best = Math.max(...all.map((u) => saldo(pos, u)));
  const right = all.filter((u) => saldo(pos, u) === best);
  return {
    id,
    titulo: `¿Con qué pieza capturas en ${square}?`,
    texto: `Juegan las ${pos.turn === 'white' ? 'blancas' : 'negras'} y más de una pieza llega. Elige la captura que deja la mejor cuenta después de la recaptura.`,
    vista: { fen: fen!, foco: square! },
    accion: { tipo: 'jugada' },
    revisa: ([r]) => {
      if (right.includes(r!)) return { bien: true, texto: `${saldoTexto(best)}: entregas la pieza menos valiosa.` };
      if (!all.includes(r!)) return { bien: false, clase: 'candidata-omitida', texto: `Se pedía capturar en ${square}.` };
      return { bien: false, clase: 'mala-evaluacion', texto: `Con esa pieza la cuenta es: ${saldoTexto(saldo(pos, r!)).toLowerCase()}. Hay otra que cuesta menos.` };
    },
    correcta: [right[0]!],
    solucion: { texto: `Conviene ${quoted(pos, right[0]!, notacion)}. ${saldoTexto(best)}.`, vista: { flechas: [flecha(right[0]!, 'ataca')] } },
    pista: 'El rival va a recapturar. ¿Cuál de tus piezas te duele menos entregar?',
    razon: ([r]) => (all.includes(r!) ? {
      pregunta: '¿Cómo queda la cuenta con tu captura, si el rival contesta bien?',
      opciones: opcionesCuenta(saldo(pos, r!), saldo(pos, right[0]!), valor(pos, square!)),
      correcta: String(saldo(pos, r!)),
      explica: `${saldoTexto(saldo(pos, r!))}: recibes ${puntos(valor(pos, square!))} y pones en riesgo ${puntos(valor(pos, r!.slice(0, 2)))}.`,
    } : undefined),
  };
};

const lados = (pos: Chess, square: string) => {
  const rival = pos.turn === 'white' ? 'black' as const : 'white' as const;
  return { atacan: pointingAt(pos, square, pos.turn), defienden: pointingAt(pos, square, rival) };
};
/** `cuenta|fen|casilla` */
const cuenta: Constructor = ([fen, square], id, notacion) => {
  const pos = load(fen!);
  const { atacan, defienden } = lados(pos, square!);
  const [a, d] = [atacan.length, defienden.length];
  const options = [...new Set([[a, d], [a, d + 1], [a - 1, d], [a + 1, d], [a, d - 1]].filter(([x, y]) => x! > 0 && y! >= 0).map((x) => x.join('-')))].slice(0, 4).sort();
  const text = (o: string) => { const [x, y] = o.split('-').map(Number); return `${x} ataca${x === 1 ? '' : 'n'}, ${y} defiende${y === 1 ? '' : 'n'}`; };
  const arrows = [...atacan.map((s) => flecha(s + square, 'ataca')), ...defienden.map((s) => flecha(s + square, 'defiende'))];
  return {
    id,
    titulo: `Cuenta quién llega a ${square}`,
    texto: `Tú juegas con las ${pos.turn === 'white' ? 'blancas' : 'negras'}. ¿Cuántas piezas tuyas atacan ${pieceAt(pos, square!, notacion)} y cuántas rivales ${pieceAt(pos, square!, notacion).startsWith('la') ? 'la' : 'lo'} defienden?`,
    vista: { fen: fen!, foco: square! },
    accion: { tipo: 'opcion', opciones: options.map((o) => ({ id: o, texto: text(o) })) },
    revisa: ([r]) => (r === `${a}-${d}` ? { bien: true, texto: `${text(`${a}-${d}`)}.`, vista: { flechas: arrows } } : { bien: false, clase: 'calculo-incompleto', repasar: 'defendida', texto: 'Esa no es la cuenta. Recorre las columnas, filas y diagonales que llegan a la casilla.' }),
    correcta: [`${a}-${d}`],
    solucion: { texto: `Atacan: ${list(atacan.map((s) => pieceAt(pos, s, notacion)))}. Defiende${d === 1 ? '' : 'n'}: ${d === 0 ? 'nadie' : list(defienden.map((s) => pieceAt(pos, s, notacion)))}.`, vista: { flechas: arrows } },
    pista: 'Los reyes también cuentan. Los peones, solo en diagonal.',
  };
};

/** `conviene|fen|casilla`: capturar o no. */
const conviene: Constructor = ([fen, square], id, notacion) => {
  const pos = load(fen!);
  const all = capturasEn(pos, square!);
  const best = Math.max(...all.map((u) => saldo(pos, u)));
  const right = all.filter((u) => saldo(pos, u) === best);
  const yes = best > 0;
  const cheapest = right[0]!;
  return {
    id,
    titulo: `¿Conviene capturar en ${square}?`,
    texto: `Juegan las ${pos.turn === 'white' ? 'blancas' : 'negras'}. Cuenta atacantes y defensores, y revisa los valores. Si conviene, haz la captura.`,
    vista: { fen: fen!, foco: square! },
    accion: { tipo: 'jugada', ninguna: 'No conviene' },
    revisa: ([r]) => {
      if (r === 'ninguna') return yes ? { bien: false, clase: 'mala-evaluacion', texto: 'Sí conviene. Vuelve a contar, de la pieza menos valiosa a la más valiosa.' } : { bien: true, texto: `Si capturas y siguen todas: ${cuentaDe(pos, cheapest, notacion)}.` };
      if (!all.includes(r!)) return { bien: false, clase: 'candidata-omitida', texto: `La pregunta es si capturar en ${square}. Si no conviene, usa el botón.` };
      if (yes && right.includes(r!)) return { bien: true, texto: `La cuenta sale: ${cuentaDe(pos, r!, notacion)}.` };
      return { bien: false, clase: saldo(pos, r!) > 0 ? 'mala-evaluacion' : 'calculo-incompleto', texto: saldo(pos, r!) > 0 ? 'Capturar conviene, pero no empezando con esa pieza.' : `La cuenta sale mal: ${saldoTexto(saldo(pos, r!)).toLowerCase()} si el rival recaptura bien.` };
    },
    correcta: yes ? [cheapest] : ['ninguna'],
    solucion: { texto: `${yes ? 'Conviene' : 'No conviene'}. Si se juegan todas las capturas: ${cuentaDe(pos, cheapest, notacion)}. Cualquiera puede detenerse antes si le conviene.`, vista: { flechas: [...lados(pos, square!).atacan.map((s) => flecha(s + square, 'ataca')), ...lados(pos, square!).defienden.map((s) => flecha(s + square, 'defiende'))] } },
    pista: 'Imagina las capturas una por una y suma en cada paso.',
    engano: !yes,
    razon: ([r]) => {
      const uci = all.includes(r!) ? r! : cheapest;
      const total = resultado(pos, secuencia(pos, uci));
      return {
        pregunta: `Si ${r === 'ninguna' ? 'capturaras' : 'capturas'} y se juegan todas las capturas, ¿cómo quedas?`,
        opciones: opcionesCuenta(total, valor(pos, square!)),
        correcta: String(total),
        explica: `${capitalize(cuentaDe(pos, uci, notacion))}.`,
      };
    },
  };
};

/** Posición con una pieza rival en el centro de la disputa. */
const disputa = (azar: () => number, mineN: number, theirsN: number) => {
  const turn = elige(azar, ['w', 'b'] as const);
  const [m, t] = turn === 'w' ? [(s: string) => s.toUpperCase(), (s: string) => s] : [(s: string) => s, (s: string) => s.toUpperCase()];
  const square = `${elige(azar, ['c', 'd', 'e', 'f'])}${elige(azar, ['4', '5'])}`;
  const pick = () => elige(azar, ['r', 'n', 'b', 'q', 'p', 'r', 'n', 'b']);
  const pieces = reparte(azar, [m('k'), t('k'), ...Array.from({ length: mineN }, () => m(pick())), ...Array.from({ length: theirsN }, () => t(pick()))], { [square]: t(elige(azar, ['p', 'n', 'b', 'r', 'n', 'p'])) });
  const fen = arma(pieces, turn);
  if (!fen) return undefined;
  const pos = load(fen);
  if (pos.isCheck()) return undefined;
  try { passTurn(pos); } catch { return undefined; }
  const { atacan, defienden } = lados(pos, square);
  // Sin clavadas ni promociones: todo el que apunta puede capturar.
  return atacan.length === capturasEn(pos, square).length && atacan.length > 0 ? { fen, pos, square, atacan, defienden } : undefined;
};
const nuevoResultado: Ranura = intenta((azar) => {
  const d = disputa(azar, entre(azar, 1, 2), entre(azar, 1, 2));
  if (!d || d.atacan.length !== 1 || d.defienden.length !== 1) return undefined;
  const take = capturasEn(d.pos, d.square)[0]!;
  const back = capturasEn(play(d.pos, take), d.square);
  return back.length === 1 && !d.pos.board.king.has(parseSquare(take.slice(0, 2))!) && capturasEn(play(play(d.pos, take), back[0]!), d.square).length === 0 ? `resultado|${d.fen}|${take}|${back[0]}` : undefined;
}, 12000);
const nuevaCuenta: Ranura = intenta((azar) => {
  const d = disputa(azar, entre(azar, 2, 4), entre(azar, 1, 4));
  return d && d.atacan.length >= 2 && d.defienden.length >= 1 && d.atacan.length + d.defienden.length >= 3 ? `cuenta|${d.fen}|${d.square}` : undefined;
}, 12000);

/** Candidatas para `scripts/genera-contadas.ts`: ahí Stockfish confirma la conclusión. */
export const candidatasContadas: Record<'quien' | 'si' | 'no', Ranura> = {
  quien: intenta((azar) => {
    const d = disputa(azar, entre(azar, 2, 3), entre(azar, 1, 2));
    if (!d || d.defienden.length === 0) return undefined;
    const values = capturasEn(d.pos, d.square).map((u) => saldo(d.pos, u)).sort((a, b) => b - a);
    return values.length >= 2 && values[0]! > 0 && values[1]! < values[0]! ? `quien|${d.fen}|${d.square}` : undefined;
  }, 20000),
  si: intenta((azar) => {
    const d = disputa(azar, entre(azar, 2, 4), entre(azar, 1, 3));
    if (!d || d.atacan.length < 2 || d.defienden.length < 1) return undefined;
    return Math.max(...capturasEn(d.pos, d.square).map((u) => saldo(d.pos, u))) > 0 ? `conviene|${d.fen}|${d.square}` : undefined;
  }, 20000),
  no: intenta((azar) => {
    const d = disputa(azar, entre(azar, 2, 4), entre(azar, 2, 4));
    if (!d || d.atacan.length < 2 || d.defienden.length < 1) return undefined;
    return Math.max(...capturasEn(d.pos, d.square).map((u) => saldo(d.pos, u))) < 0 ? `conviene|${d.fen}|${d.square}` : undefined;
  }, 20000),
};

export const intercambios: Leccion = {
  id: 'intercambios',
  finito: true,
  datos: cargaContadas,
  tareas: { resultado: cuentaSimple, quien },
  pasos: [
    idea('Concepto', 'Lo que recibes menos lo que entregas', ['Un intercambio es una captura seguida de una recaptura. Aquí la torre toma al caballo y el peón la recaptura.', 'Recibes 3 y entregas 5: pierdes 2 puntos.'], { fen: '6k1/5ppp/3p4/4n3/8/8/4RPPP/6K1 w - - 0 1', previa: ['e2e5', 'd6e5'] }),
    haz('resultado|2b3k1/3r1ppp/8/4N3/8/8/5PPP/6K1 w - - 0 1|e5d7|c8d7'),
    idea('Contraste', 'Defendida no significa intocable', ['La torre de d7 está defendida, y aun así conviene tomarla con el caballo: recibes 5 y entregas 3.', 'No descartes una captura sin hacer la resta.'], { fen: '2b3k1/3r1ppp/8/4N3/8/8/5PPP/6K1 w - - 0 1', previa: ['e5d7', 'c8d7'] }),
    haz('resultado|6k1/4bppp/8/8/7b/5N2/5PPP/6K1 w - - 0 1|f3h4|e7h4'),
    idea('Concepto', 'Captura primero con lo que vale menos', ['El peón y la dama pueden tomar en d5. Las negras van a recapturar.', 'Con el peón entregas 1. Con la dama entregarías 9.'], { fen: '3r2k1/5ppp/8/3n4/4P3/8/3Q1PPP/6K1 w - - 0 1', flechas: [{ desde: 'e4', hasta: 'd5', papel: 'ataca', numero: 1 }, { desde: 'd2', hasta: 'd5', papel: 'ataca', numero: 2 }, { desde: 'd8', hasta: 'd5', papel: 'defiende' }] }),
    haz('quien|3r2k1/5ppp/8/3n4/8/2N5/3R1PPP/6K1 w - - 0 1|d5'),
  ],
  bloques: {
    propia: [nuevoResultado, deContadas('quien'), nuevoResultado, deContadas('quien'), nuevoResultado, deContadas('quien')],
    examen: [nuevoResultado, nuevoResultado, nuevoResultado, nuevoResultado, deContadas('quien'), deContadas('quien'), deContadas('quien'), deContadas('quien')],
    repaso: [nuevoResultado, deContadas('quien'), nuevoResultado, deContadas('quien')],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};

/** `ventaja|fen`: caballos y peones, gana quien logre 3 puntos de ventaja. */
const ventaja: Constructor = ([fen], id) => ({
  id,
  titulo: 'Caballos y peones',
  texto: 'Consigue 3 puntos de ventaja, o da jaque mate. Antes de cada captura, cuenta.',
  vista: { fen: fen! },
  accion: { tipo: 'partida', meta: { bando: 'white', gana: 'ventaja-3', nivel: 1 } },
  revisa: ([r]) => (r === 'ganada' ? { bien: true, titulo: 'Lograste la ventaja', texto: 'Contar antes de capturar dio resultado.' } : { bien: false, clase: 'calculo-incompleto', repasar: 'defendida', texto: 'Antes de mover, revisa si dejas algo colgado. Antes de capturar, cuenta la recaptura.' }),
  correcta: ['ganada'],
  solucion: { texto: 'Apunta con el caballo a peones que nadie defiende y protege los tuyos con otros peones.' },
});

export const contar: Leccion = {
  id: 'contar',
  finito: true,
  datos: cargaContadas,
  tareas: { cuenta, conviene, ventaja },
  pasos: [
    idea('Concepto', '¿Cuántos atacan, cuántos defienden?', ['El peón negro de d5 tenía dos atacantes, el caballo y la torre, y un solo defensor: el otro caballo.', 'Dos contra uno: tras las tres capturas, las blancas ganan un peón.'], { fen: '6k1/5ppp/5n2/3p4/8/2N5/5PPP/3R2K1 w - - 0 1', previa: ['c3d5', 'f6d5', 'd1d5'] }),
    haz('cuenta|6k1/5ppp/4pn2/3p4/8/2N5/5PPP/3R2K1 w - - 0 1|d5'),
    idea('Contraste', 'Con un defensor más, sale mal', ['Ahora también defiende el peón de e6. La misma secuencia termina con 4 puntos menos para las blancas.', 'Si atacas las mismas veces que defienden, normalmente no conviene. Falta revisar los valores.'], { fen: '6k1/5ppp/4pn2/3p4/8/2N5/5PPP/3R2K1 w - - 0 1', previa: ['c3d5', 'f6d5', 'd1d5', 'e6d5'] }),
    haz('conviene|6k1/5ppp/4pn2/3p4/8/2N5/5PPP/3R2K1 w - - 0 1|d5'),
    idea('Concepto', 'Cuenta y además pesa', ['Aquí el peón blanco ataca una vez y las negras defienden dos. Por número no saldría, pero un peón por un caballo es una gran cuenta.', 'Imagina la secuencia de la pieza menos valiosa a la más valiosa. Cada bando puede detenerse cuando le convenga.'], { fen: '3r2k1/5ppp/4p3/3n4/4P3/8/5PPP/6K1 w - - 0 1', foco: 'd5', flechas: [{ desde: 'e4', hasta: 'd5', papel: 'ataca' }, { desde: 'e6', hasta: 'd5', papel: 'defiende' }, { desde: 'd8', hasta: 'd5', papel: 'defiende' }] }),
    haz('conviene|3r2k1/5ppp/4p3/3n4/4P3/8/5PPP/3R2K1 w - - 0 1|d5'),
    haz('ventaja|1n2k1n1/pppppppp/8/8/8/8/PPPPPPPP/1N2K1N1 w - - 0 1', 'Mini-partida'),
  ],
  bloques: {
    propia: [nuevaCuenta, deContadas('si'), deContadas('no'), nuevaCuenta, deContadas('si'), deContadas('no')],
    examen: [nuevaCuenta, nuevaCuenta, deContadas('si'), deContadas('si'), deContadas('no'), deContadas('no'), deContadas('no'), deContadas('no')],
    repaso: [nuevaCuenta, deContadas('si'), deContadas('no'), deContadas('no')],
  },
  reglas: reglas([6, 4], [8, 7], [4, 3]),
};
