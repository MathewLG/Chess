import type { DetailedSkill } from '../types.ts';

const base = { nivel: 'detalle' as const, etapa: 5 };
/** Cálculo: ver posiciones que todavía no existen, ordenarlas y elegir. */
export const calculo: DetailedSkill[] = [
  {
    ...base, id: 'visualizar', titulo: 'Ver el tablero sin mover', objetivo: 'Describe la posición exacta después de varias jugadas imaginadas.', prerequisitos: ['mate-en-dos', 'combinacion'], piensa: ['calcular'],
    ensena: [{ id: 'visualizar', termino: 'visualizar', patron: 'visualiz\\w*', definicion: 'Ver en la mente cómo queda el tablero después de unas jugadas, sin tocar nada.' }],
    explicacion: [
      'Calcular es imaginar posiciones. Si la imagen es borrosa, la conclusión también.',
      'Los errores más comunes son dos: seguir viendo una pieza donde ya no está y olvidar una que ya fue capturada.',
      'Avanza jugada por jugada y dilo con palabras: qué pieza salió, a dónde llegó y qué línea dejó abierta.',
      'Al terminar, haz un inventario: dónde quedó la pieza que movió, qué ataca y si hay jaque.',
    ],
    ejemplos: [
      { fen: 'r3k3/8/8/3N4/8/8/5PPP/6K1 w - - 0 1', texto: 'Imagina Cc7+, Rd7 y Cxa8. El caballo termina en a8 y la torre negra ya no existe.', afirma: [{ tipo: 'linea', jugadas: ['d5c7', 'e8d7', 'c7a8'], balance: 5 }] },
    ],
    errores: [
      { texto: 'Contar con una pieza que ya había sido capturada en la línea.', clase: 'calculo-incompleto' },
      { texto: 'Olvidar que una jugada anterior abrió o cerró una línea.', clase: 'calculo-incompleto', repasar: 'descubierto' },
    ],
    ejercicios: [
      { texto: 'Tras dos o tres jugadas imaginadas, señalar qué ataca una pieza.', fuente: 'lichess' },
      { texto: 'Contar el material al final de una secuencia sin moverla, y decir en qué casilla quedó la última pieza.', fuente: 'lichess', porque: true },
    ],
    dominio: '6 de 8 secuencias nuevas al primer intento, sin ver las piezas moverse.',
  },
  {
    ...base, id: 'candidatas-amplias', titulo: 'Buscar candidatas con método', objetivo: 'Enumera candidatas forzadas y tranquilas antes de profundizar en una.', prerequisitos: ['combinacion'], piensa: ['candidatas'],
    ensena: [],
    explicacion: [
      'Primero haz la lista, después calcula. Si te lanzas con la primera idea, nunca sabrás que había otra mejor.',
      'La lista empieza por lo que más obliga: todos los jaques y todas las capturas, incluso los que parecen absurdos.',
      'Luego agrega amenazas y jugadas tranquilas que mejoran algo o quitan una salida al rival.',
      'Muchas jugadas ganadoras no capturan ni dan jaque. Son las que más se pasan por alto.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/8/8/5PPP/R2Q2K1 w - - 0 1', texto: 'Aquí hay dos jaques que terminan la partida: la dama en d8 y la torre en a8.', afirma: [{ tipo: 'mates-en-1', jugadas: ['d1d8', 'a1a8'] }] },
    ],
    errores: [
      { texto: 'Descartar un jaque o una captura sin mirarla porque pierde una pieza.', clase: 'candidata-omitida', repasar: 'sacrificio' },
      { texto: 'Buscar solo jaques y capturas y no ver la jugada tranquila.', clase: 'candidata-omitida' },
    ],
    ejercicios: [
      { texto: 'Marcar todos los jaques o todas las capturas de una posición.', fuente: 'lichess' },
      { texto: 'Anotar candidatas y elegir la mejor, sea forzada o tranquila.', fuente: 'lichess', porque: true },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento, con jugadas forzadas y tranquilas mezcladas.',
  },
  {
    ...base, id: 'arbol', titulo: 'El árbol de variantes', objetivo: 'Ordena el cálculo en ramas y vuelve al inicio sin perderse.', prerequisitos: ['visualizar', 'candidatas-amplias'], piensa: ['calcular'],
    ensena: [{ id: 'variante', termino: 'variante', patron: 'variantes?', definicion: 'Una secuencia posible de jugadas a partir de la posición. De cada respuesta del rival nace otra.' }],
    explicacion: [
      'Cada jugada tuya abre tantas ramas como respuestas tenga el rival. Tu jugada es buena solo si funciona en todas.',
      'Por eso convienen las jugadas forzadas: dejan pocas ramas.',
      'Recorre una rama hasta el final, guarda la conclusión en una frase y regresa a la posición inicial antes de empezar la siguiente.',
      'No vuelvas a calcular la misma rama. Si ya tienes su conclusión, confía en ella.',
    ],
    ejemplos: [
      { fen: '7k/8/5K2/8/8/8/8/R7 w - - 0 1', texto: 'Rf7 deja al rey negro una sola respuesta, h7. Una rama y se acabó: la torre da mate en h1.', afirma: [{ tipo: 'linea', jugadas: ['f6f7', 'h8h7', 'a1h1'], termina: 'mate' }] },
    ],
    errores: [
      { texto: 'Calcular solo la respuesta que te conviene.', clase: 'calculo-incompleto' },
      { texto: 'Mezclar posiciones de dos ramas distintas.', clase: 'calculo-incompleto', repasar: 'visualizar' },
    ],
    ejercicios: [
      { texto: 'Encontrar el remate que corresponde a cada respuesta del rival.', fuente: 'lichess' },
      { texto: 'Dar mate en dos o tres jugadas revisando todas las ramas y prever la defensa.', fuente: 'lichess', porque: true },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'cuando-parar', titulo: 'Saber cuándo dejar de calcular', objetivo: 'Detiene cada variante en una posición tranquila que pueda evaluar.', prerequisitos: ['arbol'], piensa: ['calcular', 'evaluar'],
    ensena: [{ id: 'tranquila', termino: 'posición tranquila', patron: 'posici(ón|ones) tranquilas?', definicion: 'Posición sin jaques peligrosos ni capturas con ganancia pendientes para ningún bando. Ya se puede evaluar.' }],
    explicacion: [
      'Parar antes de tiempo es el error más caro: cuentas el material justo antes de que te recapturen.',
      'Antes de parar, revisa los dos bandos: ¿queda algún jaque fuerte?, ¿alguna captura que gane?, ¿alguna pieza atacada?',
      'Si la respuesta es sí, sigue una jugada más. Si es no, detente y evalúa: seguir solo cansa.',
      'La evaluación final son las mismas señales de siempre: reyes, piezas en peligro y material.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/2p5/3n4/8/8/5PPP/3R2K1 w - - 0 1', texto: 'Si paras después de Txd5 creerás que ganaste un caballo. Falta la recaptura del peón.', afirma: [{ tipo: 'linea', jugadas: ['d1d5', 'c6d5'], balance: -2 }] },
    ],
    errores: [
      { texto: 'Evaluar en medio de un intercambio.', clase: 'calculo-incompleto', repasar: 'contar' },
      { texto: 'Seguir calculando cuando ya no pasa nada forzado.', clase: 'mala-evaluacion' },
    ],
    ejercicios: [
      { texto: 'Decidir si una posición es tranquila o hay que seguir.', fuente: 'lichess', porque: true },
      { texto: 'Decir qué falta calcular o cómo quedó el material.', fuente: 'lichess' },
    ],
    dominio: '7 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'mejor-respuesta', titulo: 'Buscar la mejor respuesta del rival', objetivo: 'Intenta refutar su propia jugada antes de confiar en ella.', prerequisitos: ['arbol'], piensa: ['revisar'],
    ensena: [{ id: 'refutar', termino: 'refutar', patron: 'refut\\w*', definicion: 'Encontrar la respuesta que demuestra que una jugada es mala.' }],
    explicacion: [
      'Antes de jugar, cambia de bando. Tu trabajo ahora es demostrar que tu jugada es mala.',
      'Busca los jaques, capturas y amenazas del rival en la posición nueva, no en la que ves.',
      'Fíjate en lo que tu jugada dejó: la casilla que abandonaste, la pieza que ya no defiendes, la línea que abriste.',
      'Si no logras refutarla con un esfuerzo honesto, juégala. Si la refutas, acabas de ahorrarte una derrota.',
    ],
    ejemplos: [
      { fen: '3r2k1/5ppp/8/8/3p4/8/5PPP/3R2K1 w - - 0 1', texto: 'El peón de d4 parece gratis. Pero desde la posición nueva se ve que la torre negra lo defendía de lejos: Txd4 y las blancas perdieron la torre.', afirma: [{ tipo: 'linea', jugadas: ['d1d4', 'd8d4'], balance: -4 }] },
    ],
    errores: [
      { texto: 'Suponer que el rival contestará lo que esperas.', clase: 'calculo-incompleto' },
      { texto: 'Buscar la respuesta en la posición actual y no en la que resulta.', clase: 'calculo-incompleto', repasar: 'visualizar' },
    ],
    ejercicios: [
      { texto: 'Ponerse en el lugar del rival y refutar una jugada real.', fuente: 'lichess' },
      { texto: 'Decidir si una jugada se sostiene.', fuente: 'lichess', porque: true },
    ],
    dominio: '7 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'jugada-intermedia', titulo: 'La jugada intermedia', objetivo: 'Considera una jugada más urgente antes de la recaptura esperada.', prerequisitos: ['mejor-respuesta'], piensa: ['calcular'],
    ensena: [{ id: 'intermedia', termino: 'jugada intermedia', patron: 'intermedias?', definicion: 'Jugada con una amenaza más fuerte que se hace antes de la recaptura que todos esperan.' }],
    explicacion: [
      'Cuando te capturan algo, la mano va sola a recapturar. Detente: la pieza seguramente seguirá ahí dentro de una jugada.',
      'Pregunta si tienes un jaque o una amenaza mayor que el rival deba atender primero.',
      'Funciona solo si tu amenaza es más grande que lo que el rival puede salvar o ganar mientras tanto.',
      'También el rival puede hacerlo. Cuando cuentes con una recaptura suya, revisa si tiene algo antes.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/8/2n5/1P3PPP/3R2K1 w - - 0 1', texto: 'El caballo negro acaba de capturar en c3 y ataca la torre. El peón puede recapturar, pero antes hay algo mejor: la torre da mate en d8.', afirma: [{ tipo: 'mates-en-1', jugadas: ['d1d8'] }] },
    ],
    errores: [
      { texto: 'Recapturar por reflejo.', clase: 'candidata-omitida', repasar: 'candidatas-amplias' },
      { texto: 'Hacer una jugada intermedia que el rival puede ignorar.', clase: 'calculo-incompleto' },
    ],
    ejercicios: [
      { texto: 'Encontrar la jugada que va antes de la recaptura y decir qué la hace urgente.', fuente: 'lichess', porque: true },
      { texto: 'Jugar la secuencia completa.', fuente: 'lichess' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'comparar', titulo: 'Comparar y decidir', objetivo: 'Compara las posiciones finales de dos candidatas y elige con una razón.', prerequisitos: ['cuando-parar', 'mejor-respuesta'], piensa: ['evaluar', 'decidir'],
    ensena: [],
    explicacion: [
      'No se comparan jugadas: se comparan las posiciones a las que llevan.',
      'Lleva cada candidata hasta una posición tranquila y descríbela en una frase. Después compara las frases.',
      'Si las dos son buenas, elige la que deja menos trabajo al rival para equivocarte a ti: la más simple y segura.',
      'Cuando una pierde algo concreto y la otra no, ya terminaste. No busques más.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/2p5/3n4/8/r7/1P3PPP/3R2K1 w - - 0 1', texto: 'Dos capturas. Txd5 termina con la recaptura del peón: pierdes 2 puntos. bxa3 gana una torre y nadie recaptura. Comparadas al final, no hay duda.', afirma: [{ tipo: 'linea', jugadas: ['d1d5', 'c6d5'], balance: -2 }, { tipo: 'linea', jugadas: ['b2a3'], balance: 5 }] },
    ],
    errores: [
      { texto: 'Comparar la primera jugada de cada línea y no el final.', clase: 'mala-evaluacion', repasar: 'cuando-parar' },
      { texto: 'Calcular mucho una candidata y casi nada la otra.', clase: 'calculo-incompleto' },
    ],
    ejercicios: [
      { texto: 'Elegir entre dos jugadas que se consideraron en partidas reales.', fuente: 'lichess', porque: true },
      { texto: 'Anotar candidatas, prever la respuesta y jugar.', fuente: 'lichess' },
    ],
    dominio: '7 de 9 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'calculo-largo', titulo: 'Calcular líneas largas', objetivo: 'Resuelve secuencias de tres jugadas propias o más sin que nadie anuncie el tema.', prerequisitos: ['comparar', 'jugada-intermedia'], piensa: ['candidatas', 'calcular', 'revisar', 'decidir'],
    ensena: [],
    explicacion: [
      'Aquí se junta todo: candidatas, ramas, mejor respuesta y parar a tiempo.',
      'Usa escalones: cuando llegues a una posición importante de la línea, fíjala bien en la mente y sigue desde ahí.',
      'Si te pierdes, regresa al último escalón, no al principio.',
      'Tómate el tiempo que haga falta. En estos ejercicios importa ver toda la línea, no la rapidez.',
    ],
    ejemplos: [
      { fen: 'r4rk1/5Npp/8/8/8/1Q6/6PP/7K w - - 0 1', texto: 'Tres jugadas propias: caballo a h6, dama a g8 y caballo a f7. El escalón es la posición con el rey en h8.', afirma: [{ tipo: 'linea', jugadas: ['f7h6', 'g8h8', 'b3g8', 'f8g8', 'h6f7'], termina: 'mate' }] },
    ],
    errores: [
      { texto: 'Mover en cuanto la primera jugada parece buena.', clase: 'calculo-incompleto' },
      { texto: 'Detenerse una jugada antes de la ganancia y descartar la línea.', clase: 'calculo-incompleto', repasar: 'cuando-parar' },
    ],
    ejercicios: [
      { texto: 'Anotar candidatas, jugar la línea completa y prever la defensa.', fuente: 'lichess', porque: true },
      { texto: 'Resolver posiciones difíciles de partidas reales.', fuente: 'lichess' },
    ],
    dominio: '5 de 8 líneas nuevas al primer intento. Son difíciles a propósito.',
  },
];
