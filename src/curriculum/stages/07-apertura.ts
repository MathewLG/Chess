import type { DetailedSkill } from '../types.ts';

const base = { nivel: 'detalle' as const, etapa: 7 };
/** Principios de apertura: ideas primero, nombres después. */
export const apertura: DetailedSkill[] = [
  {
    ...base, id: 'desarrollo', titulo: 'Desarrollo y tiempo', objetivo: 'Saca las piezas con propósito sin perder jugadas.', prerequisitos: ['mates-tempranos', 'rutina'], piensa: ['evaluar'],
    ensena: [
      { id: 'desarrollo', termino: 'desarrollo', patron: 'desarroll\\w*', definicion: 'Sacar las piezas de su casilla inicial a lugares donde trabajen.' },
      { id: 'tiempo', termino: 'tiempo', patron: 'pierdes? (un )?tiempos?|perder (un )?tiempos?|gana(r|s|n)? (un )?tiempos?', definicion: 'En ajedrez, una jugada. Ganas un tiempo si obligas al rival a gastar la suya.' },
    ],
    explicacion: [
      'Al empezar, casi todas tus piezas están encerradas. Cada jugada que saca una pieza nueva te acerca a poder atacar y defender.',
      'Primero salen caballos y alfiles, después enrocas y al final conectas las torres. La dama espera: si sale temprano, la atacan y pierdes tiempos.',
      'No muevas dos veces la misma pieza sin una razón concreta. Una razón es capturar algo, evitar una pérdida o aprovechar un error.',
      'Si desarrollas atacando algo, ganas un tiempo: tú sacas una pieza y el rival solo se defiende.',
    ],
    ejemplos: [
      { fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', texto: 'Cf3 saca un caballo y ataca el peón de e5. Desarrolla y crea una amenaza en la misma jugada.', afirma: [{ tipo: 'legal', jugadas: ['g1f3'] }] },
    ],
    errores: [
      { texto: 'Sacar la dama en las primeras jugadas para buscar un mate rápido.', clase: 'mala-evaluacion', repasar: 'mates-tempranos' },
      { texto: 'Mover muchos peones de los lados mientras las piezas siguen en casa.', clase: 'mala-evaluacion' },
    ],
    ejercicios: [
      { texto: 'Contar qué bando tiene más piezas desarrolladas.', fuente: 'partida' },
      { texto: 'Encontrar la jugada de desarrollo que eligió un jugador fuerte y decir qué consigue.', fuente: 'partida', porque: true },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'centro', titulo: 'El centro', objetivo: 'Explica qué bando controla e4, d4, e5 y d5 y cómo disputarlo.', prerequisitos: ['desarrollo'], piensa: ['evaluar'],
    ensena: [{ id: 'centro', termino: 'control del centro', patron: 'control del centro', definicion: 'Ocupar o atacar las cuatro casillas de en medio: e4, d4, e5 y d5.' }],
    explicacion: [
      'Una pieza en el centro alcanza más casillas y llega rápido a los dos lados. Por eso las primeras jugadas pelean por esas cuatro casillas.',
      'Hay dos formas de pelear: ocupar con un peón o atacar desde lejos con peones y piezas.',
      'Si el rival ocupa el centro con peones, atácalo con los tuyos. Un peón que ataca a otro obliga a decidir: capturar, avanzar o defender.',
      'Antes de avanzar, comprueba que puedes sostener el peón. Un centro que se cae vale menos que uno pequeño y firme.',
    ],
    ejemplos: [
      { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R b KQkq - 0 4', texto: 'Hay un peón de cada bando en el centro. Los caballos y el alfil lo vigilan desde lejos. Nadie manda todavía.', afirma: [{ tipo: 'favorece', a: 'nadie' }] },
    ],
    errores: [
      { texto: 'Avanzar un peón central que el rival gana en pocas jugadas.', clase: 'calculo-incompleto', repasar: 'contar' },
      { texto: 'Dejar que el rival ocupe todo el centro sin atacarlo.', clase: 'candidata-omitida' },
    ],
    ejercicios: [
      { texto: 'Decidir quién controla una casilla central contando atacantes.', fuente: 'partida' },
      { texto: 'Encontrar el avance central correcto y decir si ocupa o disputa.', fuente: 'partida', porque: true },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'seguridad-rey', titulo: 'La seguridad del rey', objetivo: 'Decide cuándo y hacia dónde enrocar.', prerequisitos: ['centro', 'enroque'], piensa: ['evaluar', 'decidir'],
    ensena: [
      { id: 'seguridad-rey', termino: 'seguridad del rey', patron: 'seguridad del rey', definicion: 'Qué tan difícil es atacar a un rey: peones delante, piezas cerca y pocas líneas abiertas hacia él.' },
      { id: 'escudo', termino: 'peones del enroque', patron: 'peones del enroque', definicion: 'Los peones que quedan delante del rey enrocado. Lo protegen mientras no se mueven.' },
    ],
    explicacion: [
      'El centro se abre pronto. Un rey que se queda ahí recibe jaques por todos lados.',
      'El enroque corto es más rápido y deja al rey más cubierto. El largo lleva la torre al centro, pero el rey queda más expuesto.',
      'Antes de elegir lado, mira tres cosas: dónde están completos tus peones, hacia dónde apuntan las piezas rivales y qué columnas están abiertas.',
      'Después de enrocar, no muevas los peones del enroque sin motivo: cada avance deja casillas que ya no puedes cuidar.',
    ],
    ejemplos: [
      { fen: 'r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQ - 0 6', texto: 'Las blancas ya pueden enrocar corto. Los tres peones de ese lado siguen en su lugar.', afirma: [{ tipo: 'legal', jugadas: ['e1g1'] }] },
    ],
    errores: [
      { texto: 'Aplazar el enroque para capturar un peón.', clase: 'mala-evaluacion' },
      { texto: 'Enrocar hacia un lado donde el rival ya tiene piezas apuntando.', clase: 'amenaza-no-vista' },
    ],
    ejercicios: [
      { texto: 'Decidir si conviene enrocar corto o largo, y por qué.', fuente: 'partida', porque: true },
      { texto: 'Comparar qué rey está más seguro.', fuente: 'partida' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'castigar', titulo: 'Castigar errores de apertura', objetivo: 'Encuentra la jugada que aprovecha un desarrollo descuidado.', prerequisitos: ['seguridad-rey', 'combinacion'], piensa: ['candidatas'],
    ensena: [{ id: 'apertura', termino: 'apertura', patron: 'aperturas?', definicion: 'Las primeras jugadas de la partida, mientras los dos bandos sacan sus piezas.' }],
    explicacion: [
      'Los errores de apertura tienen señales: rey en el centro, piezas sin defensa, dama expuesta, casilla junto al rey defendida solo por él.',
      'Busca primero jaques y capturas. Con tantas piezas en casa, el rival tiene pocas defensas.',
      'Si no hay nada forzado, no inventes. El castigo a una jugada lenta suele ser seguir desarrollando.',
    ],
    ejemplos: [
      { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4', texto: 'La casilla f7 solo la defiende el rey. Dxf7 es jaque mate.', afirma: [{ tipo: 'mates-en-1', jugadas: ['f3f7'] }] },
    ],
    errores: [
      { texto: 'Atacar con dos piezas mientras las demás siguen en casa.', clase: 'mala-evaluacion' },
      { texto: 'Seguir desarrollando de memoria cuando el rival acaba de dejar algo sin defensa.', clase: 'amenaza-no-vista' },
    ],
    ejercicios: [
      { texto: 'Aprovechar el error y decir qué señal lo delataba.', fuente: 'lichess', porque: true },
      { texto: 'Jugar el castigo completo contra las mejores respuestas.', fuente: 'lichess' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'primer-repertorio', titulo: 'Un primer repertorio', objetivo: 'Juega las primeras jugadas por ideas, no de memoria.', prerequisitos: ['castigar'],
    ensena: [{ id: 'repertorio', termino: 'repertorio', patron: 'repertorios?', definicion: 'Las aperturas que decides jugar siempre, para conocer bien las posiciones que salen de ellas.' }],
    explicacion: [
      'No necesitas saber muchas aperturas. Necesitas pocas y entender para qué sirve cada jugada.',
      'Con blancas empezamos con el peón de rey y desarrollo rápido. Con negras respondemos en el centro: peón de rey contra peón de rey, peón de dama contra peón de dama.',
      'Si el rival juega algo que no conoces, vuelve a los principios: centro, desarrollo, rey seguro. Y pregunta qué dejó sin defensa.',
      'Los nombres sirven para buscar partidas, no para jugar mejor. Aprende primero la idea.',
    ],
    ejemplos: [
      { fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq - 0 4', texto: 'La italiana. El peón de c3 prepara avanzar otro peón a d4 y ocupar el centro.', afirma: [{ tipo: 'favorece', a: 'nadie' }] },
    ],
    errores: [
      { texto: 'Repetir la jugada memorizada cuando el rival cambió la suya.', clase: 'amenaza-no-vista', repasar: 'castigar' },
      { texto: 'Jugar muchas aperturas distintas sin entender ninguna.', clase: 'concepto-faltante' },
    ],
    ejercicios: [
      { texto: 'Jugar la siguiente jugada del repertorio y decir qué consigue.', fuente: 'propio', porque: true },
      { texto: 'Responder cuando el rival se sale de la línea con un error.', fuente: 'propio' },
      { texto: 'Jugar una línea completa.', fuente: 'propio' },
    ],
    dominio: '7 de 9 posiciones al primer intento, con los dos colores.',
  },
];
