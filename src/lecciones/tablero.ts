import { elige, entre, esClara, FILES, SQUARES } from '../tareas/azar.ts';
import type { Constructor, Juicio, Ranura } from '../tareas/types.ts';
import type { Leccion } from './types.ts';

export const VACIO = '8/8/8/8/8/8/8/8 w - - 0 1';

const columna = (letter: string) => [...'12345678'].map((n) => `${letter}${n}`);
const fila = (n: string) => [...FILES].map((f) => `${f}${n}`);

/** Todas las casillas de la diagonal que pasa por las dos indicadas. */
function diagonal(a: string, b: string): string[] {
  const slope = Math.sign((b.charCodeAt(0) - a.charCodeAt(0)) * (Number(b[1]) - Number(a[1])));
  const key = (s: string) => Number(s[1]) - slope * s.charCodeAt(0);
  return SQUARES.filter((s) => key(s) === key(a));
}
/** Solo diagonales de cuatro casillas o más: las cortas casi no se distinguen de una casilla suelta. */
const DIAGONALES = SQUARES.flatMap((s) => {
  const [f, r] = [FILES.indexOf(s[0]!), Number(s[1])];
  return [`${FILES[f + 1]}${r + 1}`, `${FILES[f + 1]}${r - 1}`].filter((t) => SQUARES.includes(t)).map((t) => diagonal(s, t));
}).filter((d) => d.length >= 4);

/** Explica un nombre equivocado sin decir cuál era el bueno. */
function errorDeNombre(said: string, right: string): Juicio {
  const mirrored = `${right[0]}${9 - Number(right[1])}`;
  const texto = said === mirrored ? 'La letra es correcta. El número se cuenta desde abajo: la fila 1 es la que tienes más cerca.'
    : said[0] === right[0] ? 'La letra es correcta. Revisa el número: cuenta las filas desde abajo.'
    : said[1] === right[1] ? 'El número es correcto. Revisa la letra: cuenta las columnas desde la izquierda, a, b, c...'
    : 'No es esa. Primero cuenta columnas desde la izquierda para la letra; después, filas desde abajo para el número.';
  return { bien: false, texto, clase: 'regla' };
}

/** `v`: letras y números visibles. `o`: ocultos. */
const visibles = (flag: string | undefined) => flag === 'v';

const toca: Constructor = ([square, flag], id) => ({
  id,
  titulo: `Toca la casilla ${square}`,
  texto: visibles(flag) ? 'Letra primero: busca la columna. Después sube hasta la fila.' : 'Ahora sin letras ni números a la vista.',
  vista: { fen: VACIO, coordenadas: visibles(flag) },
  accion: { tipo: 'casillas', varias: false },
  revisa: ([r]) => (r === square
    ? { bien: true, texto: `Esa es ${square}: columna ${square![0]}, fila ${square![1]}.` }
    : errorDeNombre(r!, square!)),
  correcta: [square!],
  solucion: { texto: `${square} está en la columna ${square![0]}, fila ${square![1]}.`, vista: { foco: square, coordenadas: true } },
  pista: `Columna ${square![0]}: es la número ${FILES.indexOf(square![0]!) + 1} desde la izquierda.`,
});

const nombra: Constructor = ([square, flag], id) => ({
  id,
  titulo: '¿Cómo se llama la casilla marcada?',
  texto: 'Elige la letra de su columna y el número de su fila.',
  vista: { fen: VACIO, coordenadas: visibles(flag), foco: square },
  accion: { tipo: 'nombre' },
  revisa: ([r]) => (r === square ? { bien: true, texto: `Es ${square}.` } : errorDeNombre(r!, square!)),
  correcta: [square!],
  solucion: { texto: `Es ${square}: columna ${square![0]}, fila ${square![1]}.`, vista: { coordenadas: true } },
  pista: 'Cuenta columnas desde la izquierda y filas desde abajo.',
});

const linea: Constructor = ([kind, name, flag], id) => {
  const squares = kind === 'columna' ? columna(name!) : fila(name!);
  return {
    id,
    titulo: `Marca toda la ${kind} ${name}`,
    texto: kind === 'columna' ? 'Son ocho casillas, de abajo hacia arriba.' : 'Son ocho casillas, de lado a lado.',
    vista: { fen: VACIO, coordenadas: visibles(flag) },
    accion: { tipo: 'casillas', varias: true },
    revisa: (r) => {
      if (squares.every((s) => r.includes(s)) && r.length === 8) return { bien: true, texto: `Esa es la ${kind} ${name}.` };
      const extra = r.filter((s) => !squares.includes(s));
      return { bien: false, clase: 'regla', sobran: extra, texto: extra.length > 0 ? `Marqué con una cruz las que no son de la ${kind} ${name}.` : 'Vas bien, pero faltan casillas: la línea va de orilla a orilla.' };
    },
    correcta: squares,
    solucion: { texto: `La ${kind} ${name} completa.`, vista: { destinos: squares, coordenadas: true } },
  };
};

const completa: Constructor = ([a, b], id) => {
  const squares = diagonal(a!, b!);
  return {
    id,
    titulo: 'Completa la diagonal',
    texto: 'Empieza en la casilla marcada y sigue la inclinación de los círculos hasta la orilla, hacia los dos lados. Marca todas las que faltan.',
    vista: { fen: VACIO, coordenadas: true, foco: a, destinos: [b!] },
    accion: { tipo: 'casillas', varias: true },
    revisa: (r) => {
      const missing = squares.filter((s) => s !== a && s !== b && !r.includes(s));
      const extra = r.filter((s) => !squares.includes(s));
      if (missing.length === 0 && extra.length === 0) return { bien: true, texto: `Una diagonal completa. Todas sus casillas son ${esClara(a!) ? 'claras' : 'oscuras'}.` };
      return { bien: false, clase: 'regla', sobran: extra, texto: extra.length > 0 ? 'Las que tienen cruz se salen de la línea. Dentro de una diagonal el color nunca cambia.' : 'Todavía faltan casillas: llega hasta la orilla por los dos lados.' };
    },
    correcta: squares.filter((s) => s !== a && s !== b),
    solucion: { texto: `Las ${squares.length} casillas de esta diagonal son ${esClara(a!) ? 'claras' : 'oscuras'}.`, vista: { destinos: squares.filter((s) => s !== a) } },
  };
};

const color: Constructor = (_, id) => ({
  id,
  titulo: 'Toca una casilla clara',
  texto: 'Cualquiera sirve.',
  vista: { fen: VACIO, coordenadas: false },
  accion: { tipo: 'casillas', varias: false },
  revisa: ([r]) => (esClara(r!) ? { bien: true, texto: 'Eso es una casilla clara. Claras y oscuras se alternan en todo el tablero.' } : { bien: false, texto: 'Esa es oscura. Toca una más clara.' }),
  correcta: ['e4'],
  solucion: { texto: 'La casilla marcada es clara.', vista: { foco: 'e4' } },
});

const nueva = (kind: 'toca' | 'nombra', flag: 'v' | 'o', set: (s: string) => boolean = () => true): Ranura =>
  (azar) => `${kind}|${elige(azar, SQUARES.filter(set))}|${flag}`;
const arriba = (s: string) => Number(s[1]) > 4;
const abajo = (s: string) => !arriba(s);

export const tablero: Leccion = {
  id: 'tablero',
  finito: true,
  tareas: { color, toca, nombra, linea, diagonal: completa },
  pasos: [
    {
      tipo: 'idea', rotulo: 'Concepto', titulo: 'Este es el tablero',
      texto: ['El tablero es una cuadrícula de 8 por 8. Cada cuadro se llama casilla: hay 64, unas claras y otras oscuras.', 'Primero reconoce las casillas. Después vas a aprender cómo se llaman.'],
      tablero: { fen: VACIO, coordenadas: false },
    },
    { tipo: 'haz', rotulo: 'Práctica guiada', tarea: 'color|clara' },
    {
      tipo: 'idea', rotulo: 'Concepto', titulo: 'Las columnas llevan letra',
      texto: ['Una columna es una línea vertical de ocho casillas. Se nombran con letras, de la a a la h, empezando por la izquierda.', 'Los círculos señalan la columna c. La letra está escrita abajo.'],
      tablero: { fen: VACIO, coordenadas: true, destinos: columna('c') },
    },
    { tipo: 'haz', rotulo: 'Práctica guiada', tarea: 'linea|columna|e|v' },
    {
      tipo: 'idea', rotulo: 'Concepto', titulo: 'Las filas llevan número',
      texto: ['Una fila es una línea horizontal de ocho casillas. Se numeran del 1 al 8, empezando por abajo.', 'Los círculos señalan la fila 2, la segunda desde abajo.'],
      tablero: { fen: VACIO, coordenadas: true, destinos: fila('2') },
    },
    { tipo: 'haz', rotulo: 'Práctica guiada', tarea: 'linea|fila|6|v' },
    {
      tipo: 'idea', rotulo: 'Ejemplo', titulo: 'El nombre de una casilla: letra y número',
      texto: ['Donde se cruzan una columna y una fila hay una sola casilla. Su nombre es la letra de la columna y luego el número de la fila.', 'La casilla marcada está en la columna e y en la fila 4. Se llama e4. Nunca se dice al revés.'],
      tablero: { fen: VACIO, coordenadas: true, foco: 'e4', destinos: [...columna('e'), ...fila('4')].filter((s) => s !== 'e4') },
    },
    { tipo: 'haz', rotulo: 'Práctica guiada', tarea: 'toca|c5|v' },
    { tipo: 'haz', rotulo: 'Práctica guiada', tarea: 'nombra|g3|v' },
    {
      tipo: 'idea', rotulo: 'Concepto', titulo: 'Las diagonales van inclinadas',
      texto: ['Una diagonal es una línea inclinada de casillas que se tocan por las esquinas. Todas son del mismo color.', 'Las diagonales no tienen un nombre corto. Se reconocen por sus casillas: esta va de la b1 a la h7 y todas son claras.'],
      tablero: { fen: VACIO, coordenadas: true, destinos: diagonal('b1', 'c2') },
    },
    { tipo: 'haz', rotulo: 'Práctica guiada', tarea: 'diagonal|c1|d2' },
    {
      tipo: 'idea', rotulo: 'Concepto', titulo: 'Cómo se coloca el tablero',
      texto: ['La casilla de la esquina inferior derecha siempre es clara. Aquí es h1, la marcada.', 'Si algún día juegas con un tablero de verdad, revisa eso primero.'],
      tablero: { fen: VACIO, coordenadas: true, foco: 'h1' },
    },
    { tipo: 'haz', rotulo: 'Sin letras a la vista', tarea: 'toca|b7|o' },
  ],
  bloques: {
    propia: [nueva('toca', 'v', arriba), nueva('nombra', 'v', arriba), nueva('toca', 'o', abajo), nueva('nombra', 'o', abajo), nueva('toca', 'o', arriba), (azar) => { const d = elige(azar, DIAGONALES); const i = entre(azar, 1, d.length - 2); return `diagonal|${d[i]}|${d[i + 1]}`; }, nueva('nombra', 'o', arriba), nueva('toca', 'o')],
    examen: [...Array.from({ length: 5 }, (_, i) => nueva('toca', 'o', i % 2 ? arriba : abajo)), ...Array.from({ length: 5 }, (_, i) => nueva('nombra', 'o', i % 2 ? arriba : abajo))],
    repaso: [nueva('toca', 'o', arriba), nueva('nombra', 'o', arriba), nueva('toca', 'o'), nueva('nombra', 'o')],
  },
  reglas: { propia: { total: 8, aciertos: 6 }, examen: { total: 10, aciertos: 10 }, repaso: { total: 4, aciertos: 3 } },
};
