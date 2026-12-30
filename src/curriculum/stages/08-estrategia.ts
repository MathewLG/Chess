import type { DetailedSkill } from '../types.ts';

const base = { nivel: 'detalle' as const, etapa: 8 };
/** Estrategia: qué hacer cuando no hay nada que calcular a la fuerza. */
export const estrategia: DetailedSkill[] = [
  {
    ...base, id: 'evaluar-completo', titulo: 'Evaluar como un jugador fuerte', objetivo: 'Evalúa con cinco factores (rey, material, actividad, peones y espacio) y decide cuál pesa más.', prerequisitos: ['comparar', 'seguridad-rey', 'rey-activo'], piensa: ['evaluar'],
    ensena: [{ id: 'espacio', termino: 'espacio', patron: 'espacio', definicion: 'Terreno que controlan tus peones avanzados. Quien tiene más, mueve sus piezas con más libertad.' }],
    explicacion: [
      'Recorre siempre la misma lista: seguridad de los reyes, material, actividad de las piezas, peones y espacio.',
      'En cada punto anota quién está mejor, o si están iguales. No busques un número todavía.',
      'Luego decide cuál pesa más aquí. Con damas y líneas abiertas, el rey manda. En un final, mandan los peones y el rey activo.',
      'Las ventajas duran distinto: un ataque se acaba en pocas jugadas; un peón débil puede durar toda la partida.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/3N4/8/5PPP/6K1 w - - 0 1', texto: 'Reyes seguros, peones iguales, y las blancas tienen un caballo de más. El factor que decide es el material.', afirma: [{ tipo: 'favorece', a: 'blancas' }] },
    ],
    errores: [
      { texto: 'Contar solo las piezas y olvidar lo demás.', clase: 'mala-evaluacion', repasar: 'evaluar-basico' },
      { texto: 'Dar el mismo peso a todos los factores.', clase: 'mala-evaluacion' },
    ],
    ejercicios: [
      { texto: 'Decir quién está mejor y qué factor lo explica.', fuente: 'partida', porque: true },
      { texto: 'Comparar un solo factor entre los dos bandos.', fuente: 'partida' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'peor-pieza', titulo: 'Mejorar la peor pieza', objetivo: 'Identifica su pieza menos útil y le encuentra una ruta.', prerequisitos: ['evaluar-completo'], piensa: ['evaluar', 'candidatas'],
    ensena: [{ id: 'pieza-mala', termino: 'peor pieza', patron: 'peor pieza', definicion: 'La que menos hace en tu posición: tiene pocas casillas útiles y no ataca ni defiende nada importante.' }],
    explicacion: [
      'Cuando no sepas qué jugar, pregunta cuál es tu peor pieza y búscale un lugar mejor. Muchas veces esa es la jugada correcta.',
      'Para encontrarla, mira cuántas casillas útiles alcanza cada una. No cuentes las que controla un peón rival.',
      'Busca la ruta completa, no solo el primer salto. Un caballo puede necesitar dos o tres jugadas para llegar a donde sirve.',
      'Antes de empezar el paseo, comprueba que el rival no tenga nada urgente.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/8/8/5PPP/N5K1 w - - 0 1', texto: 'El caballo del rincón solo alcanza dos casillas. Cualquier plan empieza por sacarlo de ahí.', afirma: [{ tipo: 'num-destinos', desde: 'a1', n: 2 }] },
    ],
    errores: [
      { texto: 'Mover otra vez la pieza que ya estaba bien colocada.', clase: 'candidata-omitida' },
      { texto: 'Empezar una maniobra larga con una amenaza rival pendiente.', clase: 'amenaza-no-vista', repasar: 'rutina' },
    ],
    ejercicios: [
      { texto: 'Señalar la pieza que menos hace.', fuente: 'partida' },
      { texto: 'Encontrar la jugada que la mejora y decir qué gana.', fuente: 'partida', porque: true },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'columnas-abiertas', titulo: 'Columnas abiertas y séptima fila', objetivo: 'Coloca las torres donde más trabajan.', prerequisitos: ['evaluar-completo'], piensa: ['candidatas'],
    ensena: [
      { id: 'columna-abierta', termino: 'columna abierta', patron: 'columnas? abiertas?', definicion: 'Columna sin peones de ningún bando. Por ahí entran las torres.' },
      { id: 'semiabierta', termino: 'columna semiabierta', patron: 'columnas? semiabiertas?', definicion: 'Columna donde solo quedan peones del rival. Tu torre los presiona desde lejos.' },
      { id: 'septima', termino: 'séptima fila', patron: 'séptima fila', definicion: 'La segunda fila del rival, donde suelen estar sus peones. Una torre ahí los ataca y encierra al rey.' },
    ],
    explicacion: [
      'Una torre detrás de sus propios peones no hace nada. Necesita una columna libre.',
      'Si hay una columna abierta, llega primero. Si los dos la disputan, dobla las torres: una detrás de la otra.',
      'La meta es entrar: la séptima fila suele tener peones sin defensa y deja al rey contra el borde.',
      'Una columna que no lleva a ninguna casilla de entrada vale poco, aunque esté abierta.',
    ],
    ejemplos: [
      { fen: '6k1/pp3ppp/8/8/8/8/PP3PPP/2R3K1 w - - 0 1', texto: 'La columna c está abierta y la torre la controla. Puede entrar en la séptima fila con Tc7.', afirma: [{ tipo: 'legal', jugadas: ['c1c7'] }, { tipo: 'favorece', a: 'blancas' }] },
    ],
    errores: [
      { texto: 'Mover una torre por costumbre a la casilla de al lado del rey.', clase: 'candidata-omitida' },
      { texto: 'Intercambiar la única torre activa sin recibir nada.', clase: 'mala-evaluacion' },
    ],
    ejercicios: [
      { texto: 'Marcar las columnas abiertas y semiabiertas.', fuente: 'partida' },
      { texto: 'Encontrar la mejor jugada de torre y decir qué consigue.', fuente: 'partida', porque: true },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'casillas-debiles', titulo: 'Casillas débiles', objetivo: 'Detecta una casilla que ningún peón puede defender y la ocupa.', prerequisitos: ['evaluar-completo'], piensa: ['observar'],
    ensena: [
      { id: 'debil', termino: 'casilla débil', patron: 'casillas? débil(es)?', definicion: 'Casilla que ya ningún peón de ese bando puede defender.' },
      { id: 'puesto', termino: 'puesto avanzado', patron: 'puestos? avanzados?', definicion: 'Casilla débil del rival donde tu pieza se instala apoyada por un peón tuyo.' },
    ],
    explicacion: [
      'Los peones no retroceden. Cada avance deja atrás casillas que ese peón ya no defenderá.',
      'Para saber si una casilla es débil, mira las dos columnas vecinas: ¿queda algún peón rival que pueda llegar a atacarla?',
      'Un caballo en un puesto avanzado, apoyado por un peón, puede valer tanto como una torre. Nadie lo echa sin entregar algo.',
      'Cuida las tuyas: antes de avanzar un peón, mira qué deja sin defensa.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/p2p4/4p3/4P3/2N5/PP3PPP/6K1 w - - 0 1', texto: 'Ningún peón negro puede defender d5: no hay en la columna c y el de e ya pasó. El caballo entra ahí apoyado por el peón de e4.', afirma: [{ tipo: 'legal', jugadas: ['c3d5'] }] },
    ],
    errores: [
      { texto: 'Llamar débil a una casilla que un peón todavía puede defender.', clase: 'concepto-faltante' },
      { texto: 'Avanzar los peones junto al propio rey sin necesidad.', clase: 'mala-evaluacion', repasar: 'seguridad-rey' },
    ],
    ejercicios: [
      { texto: 'Decidir si una casilla es débil y por qué.', fuente: 'partida', porque: true },
      { texto: 'Llevar una pieza al puesto avanzado.', fuente: 'partida' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'alfil-o-caballo', titulo: '¿Alfil o caballo?', objetivo: 'Decide qué pieza conservar según la posición.', prerequisitos: ['peor-pieza', 'columnas-abiertas'], piensa: ['decidir'],
    ensena: [{ id: 'menores', termino: 'pieza menor', patron: 'piezas? menor(es)?', definicion: 'Un alfil o un caballo. Valen casi lo mismo, pero trabajan distinto.' }],
    explicacion: [
      'El alfil es mejor con líneas abiertas y peones en los dos lados. El caballo, con posiciones cerradas y un puesto fijo.',
      'Un alfil detrás de peones propios fijos en su color es malo: no puede pasar por ellos.',
      'Dos alfiles juntos cubren los dos colores y suelen valer un poco más que otra pareja. No los entregues gratis.',
      'La pregunta no es cuál vale más en general, sino cuál trabaja más en esta posición y en la que viene.',
    ],
    ejemplos: [
      { fen: '6k1/6pp/4p3/3pP3/2pP4/2P5/5BPP/6K1 w - - 0 1', texto: 'El alfil va por casillas oscuras y sus propios peones de c3, d4 y e5 están en ese color. Es un alfil malo.', afirma: [{ tipo: 'color-casilla', casilla: 'd4', color: 'oscura' }, { tipo: 'color-casilla', casilla: 'f2', color: 'oscura' }] },
    ],
    errores: [
      { texto: 'Cambiar siempre el caballo por el alfil, o al revés, por costumbre.', clase: 'mala-evaluacion' },
      { texto: 'No ver que el intercambio le abre una columna al rival.', clase: 'calculo-incompleto', repasar: 'columnas-abiertas' },
    ],
    ejercicios: [
      { texto: 'Decidir si conviene intercambiar alfil por caballo.', fuente: 'partida', porque: true },
      { texto: 'Encontrar la mejor jugada cuando ese intercambio es posible.', fuente: 'partida' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'cambios-estrategicos', titulo: 'Qué intercambiar y qué conservar', objetivo: 'Justifica un intercambio por la posición que resulta, no por los puntos.', prerequisitos: ['alfil-o-caballo', 'casillas-debiles', 'convertir'], piensa: ['evaluar', 'decidir'],
    ensena: [{ id: 'favorable', termino: 'intercambio favorable', patron: 'intercambios? favorables?', definicion: 'Intercambio parejo en puntos que te deja una posición mejor que la de antes.' }],
    explicacion: [
      'En un intercambio parejo desaparecen dos piezas iguales. La pregunta es cuál trabajaba más.',
      'Intercambia tu pieza mala por una buena del rival. Conserva la que ataca y elimina la que defiende.',
      'Si tienes menos espacio, intercambiar te libera. Si tienes más, evítalo: las piezas rivales se estorban entre ellas.',
      'Si te atacan, busca intercambiar damas o las piezas que apuntan a tu rey.',
    ],
    ejemplos: [
      { fen: '3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', texto: 'Las torres se miran, pero aquí no hay intercambio: Txd8 es jaque mate. Antes de pensar en lo que queda, revisa si hay algo inmediato.', afirma: [{ tipo: 'mates-en-1', jugadas: ['d1d8'] }] },
    ],
    errores: [
      { texto: 'Intercambiar solo para simplificar cuando no se tiene ventaja.', clase: 'mala-evaluacion' },
      { texto: 'Evitar un intercambio que quita la única pieza activa del rival.', clase: 'candidata-omitida' },
    ],
    ejercicios: [
      { texto: 'Decidir si intercambiar o conservar, y por qué.', fuente: 'partida', porque: true },
      { texto: 'Encontrar la mejor jugada cuando el intercambio no conviene.', fuente: 'partida' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'prevenir', titulo: 'Prevenir antes de atacar', objetivo: 'Encuentra el plan del rival y lo frena a tiempo.', prerequisitos: ['casillas-debiles', 'columnas-abiertas'], piensa: ['observar', 'candidatas'],
    ensena: [{ id: 'profilaxis', termino: 'profilaxis', patron: 'profilaxis', definicion: 'Jugada que frena lo que el rival quiere hacer, antes de que lo haga.' }],
    explicacion: [
      'Imagina que le regalas un turno al rival. ¿Qué jugaría? Eso es lo que quiere.',
      'Si esa jugada mejora mucho su posición, frénala. Si no, sigue con lo tuyo.',
      'La mejor prevención también hace algo por ti: defiende y activa una pieza al mismo tiempo.',
      'No se trata de tener miedo. Se trata de quitar la única idea buena del rival y dejarlo sin plan.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1', texto: 'Las blancas amenazan Tb8 mate. Una jugada como h6 da una casilla de escape y quita la amenaza.', afirma: [{ tipo: 'amenaza-mate', jugadas: ['b1b8'] }, { tipo: 'legal', jugadas: ['h7h6'] }] },
    ],
    errores: [
      { texto: 'Pensar solo en el plan propio.', clase: 'amenaza-no-vista', repasar: 'rutina' },
      { texto: 'Gastar una jugada en frenar algo que no era peligroso.', clase: 'mala-evaluacion' },
    ],
    ejercicios: [
      { texto: 'Decir qué jugaría el rival si le tocara otra vez.', fuente: 'partida' },
      { texto: 'Encontrar la jugada que lo frena y decir cómo.', fuente: 'partida', porque: true },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
];
