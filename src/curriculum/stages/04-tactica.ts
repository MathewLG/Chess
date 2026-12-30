import type { DetailedSkill } from '../types.ts';

const base = { nivel: 'detalle' as const, etapa: 4 };
/** Táctica: ganar material o dar mate con secuencias cortas. Las posiciones de práctica vienen de partidas reales. */
export const tactica: DetailedSkill[] = [
  {
    ...base, id: 'horquilla', titulo: 'La horquilla', objetivo: 'Ataca dos piezas con una sola jugada.', prerequisitos: ['rutina', 'defender-mate'], piensa: ['candidatas'],
    ensena: [{ id: 'horquilla', termino: 'horquilla', patron: 'horquillas?', definicion: 'Una sola pieza ataca dos cosas a la vez. El rival salva una y pierde la otra.' }],
    explicacion: [
      'El rival solo tiene una jugada por turno. Si atacas dos cosas, no puede atender las dos.',
      'Cuando una de las dos es el rey, está obligado a atenderlo y la otra cae.',
      'El caballo es el que más horquillas hace: ataca sin que lo ataquen de vuelta. También las hacen los peones, la dama y hasta el rey.',
      'Para encontrarlas, busca piezas sin defensa y reyes expuestos. Después pregunta desde qué casilla se atacan juntos.',
      'Antes de jugarla, comprueba que no puedan capturar la pieza que ataca.',
    ],
    ejemplos: [
      { fen: 'r3k3/8/8/3N4/8/8/5PPP/6K1 w - - 0 1', texto: 'El caballo va a c7: jaque al rey y ataque a la torre de a8. El rey se mueve y la torre cae.', afirma: [{ tipo: 'mejor-unica', jugada: 'd5c7' }, { tipo: 'linea', jugadas: ['d5c7', 'e8d7', 'c7a8'], balance: 5 }] },
      { fen: '6k1/5ppp/8/2n1r3/8/3P3P/5PP1/5RK1 w - - 0 1', texto: 'El peón avanza a d4 y ataca al caballo y a la torre. Vale tan poco que cualquiera de los dos es ganancia.', afirma: [{ tipo: 'mejor-unica', jugada: 'd3d4' }] },
    ],
    errores: [
      { texto: 'Hacer la horquilla en una casilla donde capturan la pieza.', clase: 'calculo-incompleto', repasar: 'casilla-segura' },
      { texto: 'Atacar dos piezas que están defendidas y valen menos.', clase: 'mala-evaluacion', repasar: 'contar' },
      { texto: 'No mirar los saltos del caballo que dan jaque.', clase: 'candidata-omitida' },
    ],
    ejercicios: [
      { texto: 'Encontrar la horquilla y decir qué dos piezas ataca.', fuente: 'lichess', porque: true },
      { texto: 'Jugar la secuencia completa hasta ganar la pieza.', fuente: 'lichess' },
    ],
    dominio: '7 de 8 posiciones nuevas al primer intento, con horquillas de caballo, dama y peón.',
  },
  {
    ...base, id: 'clavada', titulo: 'La clavada', objetivo: 'Reconoce y aprovecha una pieza que no puede moverse.', prerequisitos: ['rutina', 'defender-mate'], piensa: ['observar'],
    ensena: [{ id: 'clavada', termino: 'clavada', patron: 'clavad[ao]s?|clavar', definicion: 'Una pieza que no puede apartarse porque detrás, en la misma línea, hay algo más valioso.' }],
    explicacion: [
      'Solo clavan las piezas que recorren líneas: alfil, torre y dama.',
      'Si detrás está el rey, moverse es ilegal. Si detrás hay una dama o una torre, moverse es legal pero cuesta caro.',
      'Una pieza clavada defiende mal: a menudo no puede recapturar. Lo que parecía defendido queda colgado.',
      'Contra una pieza clavada, lo mejor suele ser atacarla otra vez, sobre todo con un peón.',
      'Cuidado con la clavada contra una dama: la pieza sí puede moverse si al hacerlo gana algo mayor, por ejemplo con mate.',
    ],
    ejemplos: [
      { fen: '4k3/8/3p4/4n3/8/3P4/8/4R1K1 w - - 0 1', texto: 'El caballo de e5 está clavado contra su rey. El peón avanza a d4, lo ataca y no puede escapar.', afirma: [{ tipo: 'mejor-unica', jugada: 'd3d4' }] },
      { fen: '4k3/8/3p4/4n3/3P4/8/8/4R1K1 b - - 0 1', texto: 'El caballo no tiene ninguna jugada legal: apartarse dejaría a su rey en jaque.', afirma: [{ tipo: 'num-destinos', desde: 'e5', n: 0 }] },
      { fen: 'q5k1/5ppp/2n5/8/8/5B2/5PPP/6K1 b - - 0 1', texto: 'Aquí detrás del caballo está la dama. Puede moverse, pero el alfil se la lleva.', afirma: [{ tipo: 'legal', jugadas: ['c6e5'] }, { tipo: 'linea', jugadas: ['c6e5', 'f3a8'], balance: -9 }] },
    ],
    errores: [
      { texto: 'Contar como defensora a una pieza clavada.', clase: 'calculo-incompleto', repasar: 'contar' },
      { texto: 'Capturar enseguida la pieza clavada en vez de atacarla otra vez.', clase: 'candidata-omitida' },
      { texto: 'Creer que toda pieza clavada es ilegal de mover.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Señalar la pieza clavada y decir contra quién.', fuente: 'lichess', porque: true },
      { texto: 'Clavar una pieza o aprovechar una ya clavada.', fuente: 'lichess' },
    ],
    dominio: '7 de 8 posiciones nuevas al primer intento: dos de reconocer y seis de aprovechar.',
  },
  {
    ...base, id: 'enfilada', titulo: 'La enfilada', objetivo: 'Ataca una pieza valiosa que descubre a otra al moverse.', prerequisitos: ['clavada'], piensa: ['candidatas'],
    ensena: [{ id: 'enfilada', termino: 'enfilada', patron: 'enfiladas?', definicion: 'Ataque en línea a una pieza valiosa que, al apartarse, deja sin protección a la de atrás.' }],
    explicacion: [
      'Es la clavada al revés: la pieza más valiosa va delante y tiene que moverse.',
      'La más común es un jaque: el rey se aparta y cae lo que estaba detrás.',
      'Búscala cuando el rey rival y otra pieza compartan fila, columna o diagonal.',
      'La pieza de atrás debe quedar sin defensa o valer más que la tuya.',
    ],
    ejemplos: [
      { fen: '4r3/8/8/4k3/8/8/8/R5K1 w - - 0 1', texto: 'La torre da jaque en e1. El rey se aparta y la torre de e8 queda a su alcance.', afirma: [{ tipo: 'mejor-unica', jugada: 'a1e1' }, { tipo: 'linea', jugadas: ['a1e1', 'e5d6', 'e1e8'], balance: 5 }] },
    ],
    errores: [
      { texto: 'Dar el jaque desde una casilla donde capturan la pieza.', clase: 'calculo-incompleto', repasar: 'casilla-segura' },
      { texto: 'No ver que el rey, al moverse, defiende a la de atrás.', clase: 'calculo-incompleto' },
    ],
    ejercicios: [
      { texto: 'Encontrar la enfilada y decir qué cae después.', fuente: 'lichess', porque: true },
      { texto: 'Jugar la secuencia completa.', fuente: 'lichess' },
    ],
    dominio: '6 de 7 posiciones nuevas al primer intento, mezcladas con clavadas.',
  },
  {
    ...base, id: 'descubierto', titulo: 'Ataque descubierto y jaque doble', objetivo: 'Mueve una pieza para abrir el ataque de otra.', prerequisitos: ['horquilla', 'enfilada'], piensa: ['candidatas'],
    ensena: [
      { id: 'descubierto', termino: 'ataque descubierto', patron: 'descubiert[ao]s?', definicion: 'Una pieza se aparta y deja libre la línea de otra que estaba detrás. Son dos ataques en una jugada.' },
      { id: 'jaque-doble', termino: 'jaque doble', patron: 'jaques? dobles?', definicion: 'Dos piezas dan jaque a la vez. El rey tiene que moverse: no se puede capturar ni tapar a las dos.' },
    ],
    explicacion: [
      'Busca una torre, un alfil o una dama tuya que apunte a algo importante, con otra pieza tuya en medio.',
      'La pieza de en medio se mueve con libertad. Elige adónde: capturar, amenazar mate o atacar la dama.',
      'Si lo que se abre es un jaque, el rival no tiene tiempo de atender la otra amenaza.',
      'Contra un jaque doble solo sirve mover al rey. Por eso funciona aunque tus dos piezas estén atacadas.',
    ],
    ejemplos: [
      { fen: '4k3/8/8/1q6/4N3/8/5PPP/4R1K1 w - - 0 1', texto: 'El caballo salta a c3: la torre da jaque y el caballo ataca la dama. El rey se mueve y la dama cae.', afirma: [{ tipo: 'linea', jugadas: ['e4c3', 'e8d7', 'c3b5'], balance: 9 }] },
      { fen: '4k3/8/5N2/8/8/8/5PPP/4R1K1 b - - 0 1', texto: 'El caballo de f6 y la torre de e1 dan jaque al mismo tiempo.', afirma: [{ tipo: 'atacantes', casilla: 'e8', de: 'blancas', n: 2 }, { tipo: 'estado', es: 'jaque' }] },
    ],
    errores: [
      { texto: 'Mover la pieza de en medio a cualquier lado y desperdiciar uno de los dos ataques.', clase: 'candidata-omitida' },
      { texto: 'Buscar cómo tapar un jaque doble.', clase: 'regla', repasar: 'jaque' },
    ],
    ejercicios: [
      { texto: 'Encontrar la mejor casilla para la pieza que se aparta.', fuente: 'lichess', porque: true },
      { texto: 'Jugar jaques dobles hasta el final.', fuente: 'lichess' },
    ],
    dominio: '7 de 8 posiciones nuevas al primer intento: jaques descubiertos, ataques a otra pieza y jaques dobles.',
  },
  {
    ...base, id: 'defensor', titulo: 'Eliminar o desviar al defensor', objetivo: 'Encuentra qué pieza sostiene la defensa y la quita de su puesto.', prerequisitos: ['clavada', 'contar'], piensa: ['observar', 'candidatas'],
    ensena: [{ id: 'desviar', termino: 'desviación', patron: 'desvi\\w*', definicion: 'Obligar a una pieza a dejar la casilla o la línea que estaba cuidando.' }],
    explicacion: [
      'Cuando algo está defendido, pregunta quién lo defiende. Si es una sola pieza, el blanco es ella.',
      'Primera manera: capturar al defensor, aunque sea un intercambio parejo. Lo que cuidaba queda colgado.',
      'Segunda manera: desviarlo con una entrega o un jaque que lo obligue a irse.',
      'Una pieza con dos tareas está sobrecargada: exígele una y descuidará la otra.',
    ],
    ejemplos: [
      { fen: '6k1/1p3ppp/2n5/8/B2b4/8/5PPP/3R2K1 w - - 0 1', texto: 'El caballo de c6 es el único que defiende al alfil de d4. Lo captura el alfil blanco, recapturan, y la torre se lleva el alfil.', afirma: [{ tipo: 'mejor-unica', jugada: 'a4c6' }, { tipo: 'linea', jugadas: ['a4c6', 'b7c6', 'd1d4'], balance: 3 }] },
      { fen: '5qk1/5pp1/8/8/8/Q5P1/5P2/6KR w - - 0 1', texto: 'El rey es quien defiende a su dama. La torre se entrega en h8: si el rey la captura, deja sola a la dama.', afirma: [{ tipo: 'mejor-unica', jugada: 'h1h8' }, { tipo: 'linea', jugadas: ['h1h8', 'g8h8', 'a3f8'], balance: 4 }] },
    ],
    errores: [
      { texto: 'Contar puntos de una captura sin ver qué deja de estar defendido.', clase: 'mala-evaluacion', repasar: 'contar' },
      { texto: 'Desviar a una pieza que tenía ayuda de otra.', clase: 'calculo-incompleto', repasar: 'defendida' },
    ],
    ejercicios: [
      { texto: 'Marcar a todos los que defienden una casilla.', fuente: 'lichess' },
      { texto: 'Capturar o desviar al defensor y cobrar después.', fuente: 'lichess', porque: true },
    ],
    dominio: '7 de 8 posiciones nuevas al primer intento, con las dos maneras.',
  },
  {
    ...base, id: 'pieza-atrapada', titulo: 'La pieza atrapada', objetivo: 'Gana una pieza que se quedó sin casillas seguras.', prerequisitos: ['rutina', 'defender-mate'], piensa: ['observar', 'candidatas'],
    ensena: [],
    explicacion: [
      'Una pieza está perdida si la atacan y todas sus casillas de salida también son malas.',
      'Pasa sobre todo con alfiles y caballos en las orillas, y con damas que se metieron a capturar peones.',
      'No siempre conviene atacarla primero. A veces la mejor jugada le quita la última salida.',
      'Para no caer tú: antes de capturar un peón lejano, comprueba por dónde regresa tu pieza.',
    ],
    ejemplos: [
      { fen: '6k1/5pp1/4b2p/8/8/8/PPP2PPP/2KR4 b - - 0 1', texto: 'El alfil captura el peón de a2, las blancas avanzan b3 y le cierran la salida. Después el rey lo captura.', afirma: [{ tipo: 'linea', jugadas: ['e6a2', 'b2b3', 'g8f8', 'c1b2', 'f8e7', 'b2a2'], balance: -2 }] },
    ],
    errores: [
      { texto: 'Atacar la pieza sin fijarse en la casilla por la que escapa.', clase: 'calculo-incompleto', repasar: 'casilla-segura' },
      { texto: 'Capturar un peón lejano sin revisar el regreso.', clase: 'amenaza-no-vista', repasar: 'amenaza' },
    ],
    ejercicios: [
      { texto: 'Señalar qué pieza se quedó sin salida.', fuente: 'lichess' },
      { texto: 'Encontrar la jugada que encierra una pieza y decir cuál.', fuente: 'lichess', porque: true },
    ],
    dominio: '6 de 7 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'sacrificio', titulo: 'El sacrificio', objetivo: 'Entrega material cuando el cálculo demuestra lo que recibes.', prerequisitos: ['mate-en-dos', 'defensor'], piensa: ['calcular', 'decidir'],
    ensena: [{ id: 'sacrificio', termino: 'sacrificio', patron: 'sacrifi\\w*', definicion: 'Entregar material a propósito a cambio de algo mayor: mate, una pieza más valiosa o una posición ganada.' }],
    explicacion: [
      'Un sacrificio no es valentía, es una cuenta. Si no puedes decir qué recibes, no lo hagas.',
      'Busca los que obligan: con jaque o con amenaza de mate el rival tiene pocas respuestas y puedes calcularlas todas.',
      'Calcula también qué pasa si el rival no acepta la pieza.',
      'La mayoría de las entregas posibles son malas. Descartarlas bien vale tanto como encontrar la buena.',
    ],
    ejemplos: [
      { fen: 'r4r1k/6pp/7N/8/8/1Q6/6PP/7K w - - 0 1', texto: 'La dama se entrega en g8. La torre tiene que capturarla y encierra a su propio rey: el caballo da mate en f7.', afirma: [{ tipo: 'mejor-unica', jugada: 'b3g8' }, { tipo: 'linea', jugadas: ['b3g8', 'f8g8', 'h6f7'], termina: 'mate' }] },
    ],
    errores: [
      { texto: 'Sacrificar porque se ve peligroso para el rival, sin línea concreta.', clase: 'calculo-incompleto', repasar: 'mate-en-dos' },
      { texto: 'Descartar una entrega sin calcularla.', clase: 'candidata-omitida' },
    ],
    ejercicios: [
      { texto: 'Decidir si una entrega funciona y por qué.', fuente: 'lichess', porque: true },
      { texto: 'Jugar el sacrificio completo hasta el mate o la ganancia.', fuente: 'lichess' },
    ],
    dominio: '7 de 8 posiciones nuevas al primer intento, incluidas entregas que no funcionan.',
  },
  {
    ...base, id: 'combinacion', titulo: 'Combinar temas', objetivo: 'Enlaza dos temas tácticos en una sola secuencia.', prerequisitos: ['descubierto', 'sacrificio', 'pieza-atrapada'], piensa: ['observar', 'candidatas', 'calcular'],
    ensena: [{ id: 'combinacion', termino: 'combinación', patron: 'combinaci\\w+', definicion: 'Secuencia obligada que enlaza varios temas y termina en ganancia.' }],
    explicacion: [
      'En una partida nadie te dice qué tema hay. Primero busca señales: piezas sin defensa, reyes expuestos, piezas en la misma línea, defensores con dos tareas.',
      'Si ves una buena idea que falla por un detalle, busca la jugada que arregla ese detalle y va antes.',
      'Suele empezar con una entrega o un intercambio que coloca las piezas del rival donde te conviene.',
      'Calcula hasta que ya no queden jaques ni capturas importantes y cuenta el material.',
    ],
    ejemplos: [
      { fen: 'r4rk1/5Npp/8/8/8/1Q6/6PP/7K w - - 0 1', texto: 'Jaque doble del caballo en h6, el rey va a h8, sacrificio de dama en g8 y mate del caballo en f7. Dos temas en cadena.', afirma: [{ tipo: 'linea', jugadas: ['f7h6', 'g8h8', 'b3g8', 'f8g8', 'h6f7'], termina: 'mate' }] },
    ],
    errores: [
      { texto: 'Probar jugadas al azar sin buscar señales.', clase: 'candidata-omitida' },
      { texto: 'Detenerse cuando la primera idea falla, sin cambiar el orden.', clase: 'calculo-incompleto' },
    ],
    ejercicios: [
      { texto: 'Resolver sin saber el tema y nombrarlo después.', fuente: 'lichess', porque: true },
      { texto: 'Jugar combinaciones de tres jugadas o más.', fuente: 'lichess' },
    ],
    dominio: '7 de 9 posiciones nuevas con temas mezclados y sin avisar cuál es. Aquí es normal fallar más.',
  },
];
