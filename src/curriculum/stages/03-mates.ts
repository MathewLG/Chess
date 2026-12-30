import type { DetailedSkill } from '../types.ts';

const base = { etapa: 3, nivel: 'detalle' } as const;

export const mates: DetailedSkill[] = [
  {
    ...base,
    id: 'mate-en-uno',
    titulo: 'Mate en una jugada',
    objetivo: 'Encuentra el mate en una jugada revisando las casillas de escape del rey.',
    prerequisitos: ['rutina'],
    piensa: ['observar', 'candidatas'],
    ensena: [{ id: 'escape', termino: 'casilla de escape', patron: 'escap\\w*', definicion: 'Casilla a la que el rey puede huir.' }],
    explicacion: [
      'Primero mira al rey rival: ¿qué casillas de escape le quedan?',
      'Busca un jaque que además cubra todas esas casillas.',
      'Antes de jugar, comprueba que nadie pueda capturar tu pieza ni interponerse.',
    ],
    ejemplos: [
      { fen: '7k/8/6K1/8/8/8/8/R7 w - - 0 1', texto: 'El rey blanco cubre g7 y h7. La torre da jaque en a8 y cubre g8: mate.', afirma: [{ tipo: 'mates-en-1', jugadas: ['a1a8'] }] },
    ],
    errores: [
      { texto: 'Dar jaque sin revisar los escapes.', clase: 'calculo-incompleto', repasar: 'jaque-mate' },
      { texto: 'Conformarse con ganar material cuando había mate.', clase: 'candidata-omitida' },
    ],
    ejercicios: [
      { texto: 'Marcar las casillas de escape del rey antes de buscar el mate.', fuente: 'generador' },
      { texto: 'Encontrar el mate (tema mateIn1). Se acepta cualquier jugada que dé mate.', fuente: 'lichess', porque: true },
    ],
    dominio: '9 de 10 posiciones nuevas con al menos cuatro tipos de pieza que dan mate.',
  },
  {
    ...base,
    id: 'mate-apoyado',
    titulo: 'La dama con apoyo',
    objetivo: 'Da mate con la dama junto al rey rival, defendida por otra pieza.',
    prerequisitos: ['mate-en-uno'],
    ensena: [{ id: 'apoyo', termino: 'apoyo', patron: 'apoy\\w*', definicion: 'Pieza que defiende a la que da mate para que el rey no la capture.' }],
    explicacion: [
      'Pegada al rey, la dama le quita casi todas las casillas.',
      'El rey podría capturarla. Por eso necesita un apoyo: otra pieza que la defienda.',
      'Busca una casilla junto al rey que ya esté atacada por otra pieza tuya.',
    ],
    ejemplos: [
      { fen: '5rk1/5p1p/5PpQ/8/8/8/8/K7 w - - 0 1', texto: 'La dama entra en g7 apoyada por el peón de f6: mate.', afirma: [{ tipo: 'mates-en-1', jugadas: ['h6g7'] }] },
      { fen: '5rk1/5ppp/7Q/8/8/8/8/K7 w - - 0 1', texto: 'Sin apoyo, el rey captura la dama.', afirma: [{ tipo: 'linea', jugadas: ['h6g7', 'g8g7'], termina: 'sigue' }] },
    ],
    errores: [
      { texto: 'Acercar la dama sin apoyo.', clase: 'calculo-incompleto', repasar: 'casilla-segura' },
      { texto: 'No ver que un alfil o un peón lejano ya da apoyo.', clase: 'candidata-omitida', repasar: 'defendida' },
    ],
    ejercicios: [
      { texto: 'Señalar qué pieza da apoyo a la dama, o decir que ninguna.', fuente: 'generador' },
      { texto: 'Mate en una con dama apoyada.', fuente: 'lichess', porque: true },
    ],
    dominio: '7 de 8 posiciones nuevas con tres tipos de apoyo.',
  },
  {
    ...base,
    id: 'mate-pasillo',
    titulo: 'El mate del pasillo',
    objetivo: 'Reconoce y ejecuta el mate en la última fila.',
    prerequisitos: ['mate-en-uno'],
    ensena: [{ id: 'pasillo', termino: 'mate del pasillo', patron: 'pasillos?', definicion: 'Mate de torre o dama en la última fila, con el rey encerrado por sus propios peones.' }],
    explicacion: [
      'Después de enrocar, los tres peones protegen al rey, pero también lo encierran.',
      'Si una torre o una dama entra en la última fila y nadie puede capturarla ni interponerse, es mate.',
      'Señal de alerta: ninguna pieza vigila la última fila y ningún peón del rey se ha movido.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1', texto: 'La torre entra en e8: mate.', afirma: [{ tipo: 'mates-en-1', jugadas: ['e1e8'] }] },
      { fen: '1r4k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1', texto: 'Con una torre negra en b8, la entrada en e8 solo pierde la torre.', afirma: [{ tipo: 'linea', jugadas: ['e1e8', 'b8e8'], termina: 'sigue', balance: -5 }] },
    ],
    errores: [
      { texto: 'No revisar qué pieza defiende la última fila.', clase: 'calculo-incompleto', repasar: 'contar' },
      { texto: 'Olvidar que tu propio rey también puede estar en un pasillo.', clase: 'amenaza-no-vista', repasar: 'amenaza' },
    ],
    ejercicios: [
      { texto: 'Decidir si el pasillo funciona y explicar qué lo impide.', fuente: 'propio', porque: true },
      { texto: 'Mates en una y en dos con el tema backRankMate.', fuente: 'lichess' },
    ],
    dominio: '7 de 8 posiciones nuevas, dos en las que el pasillo está defendido y no funciona.',
  },
  {
    ...base,
    id: 'escalera',
    titulo: 'La escalera con dos torres',
    objetivo: 'Da mate con dos torres, o dama y torre, contra el rey solo.',
    prerequisitos: ['mate-pasillo'],
    piensa: ['calcular'],
    ensena: [{ id: 'escalera', termino: 'escalera', patron: 'escaleras?', definicion: 'Dos torres que se turnan para quitarle filas al rey hasta la orilla.' }],
    explicacion: [
      'Una torre vigila una fila para que el rey no regrese. La otra da jaque en la siguiente.',
      'Se turnan y empujan al rey una fila a la vez hasta la orilla. Ahí es mate.',
      'Si el rey se acerca a una torre, muévela por la misma fila hasta el otro lado del tablero.',
    ],
    ejemplos: [
      { fen: '3k4/7R/6R1/8/8/8/8/K7 w - - 0 1', texto: 'Último escalón: una torre cubre la fila 7 y la otra da mate en g8.', afirma: [{ tipo: 'mates-en-1', jugadas: ['g6g8'] }] },
      { fen: '8/8/8/3k4/8/8/7R/K5R1 w - - 0 1', texto: 'Aunque el rey esté en el centro, con juego correcto hay mate en 10 jugadas o menos.', afirma: [{ tipo: 'mate-forzado', maximo: 10 }] },
    ],
    errores: [
      { texto: 'Mover la torre que hacía de barrera.', clase: 'calculo-incompleto' },
      { texto: 'Dejar que el rey capture una torre.', clase: 'amenaza-no-vista', repasar: 'casilla-segura' },
    ],
    ejercicios: [
      { texto: 'Completar los últimos dos escalones.', fuente: 'generador', porque: true },
      { texto: 'Dar mate completo contra Stockfish.', fuente: 'mini-partida' },
    ],
    dominio: '3 mates completos desde posiciones nuevas, en 15 jugadas o menos y sin perder piezas.',
  },
  {
    ...base,
    id: 'mate-dama',
    titulo: 'Rey y dama contra rey',
    objetivo: 'Da mate con rey y dama desde cualquier posición, sin ahogar.',
    prerequisitos: ['mate-apoyado', 'escalera'],
    piensa: ['calcular', 'revisar'],
    ensena: [{ id: 'caja', termino: 'la caja', patron: 'cajas?', definicion: 'Zona del tablero donde queda encerrado el rey rival.' }],
    explicacion: [
      'La dama sola no puede dar mate: necesita el apoyo de su rey.',
      'Paso 1: con la dama, reduce la caja donde vive el rey rival. No hace falta dar jaque.',
      'Paso 2: cuando el rey esté en la orilla y conserve alguna jugada, deja la dama y acerca tu rey.',
      'Paso 3: da mate con la dama apoyada.',
      'En cada jugada revisa que el rey rival tenga adónde ir, salvo que sea mate.',
    ],
    ejemplos: [
      { fen: 'k7/8/1K6/8/8/8/8/3Q4 w - - 0 1', texto: 'El rey blanco cubre a7 y b7. La dama da mate en d8.', afirma: [{ tipo: 'mates-en-1', jugadas: ['d1d8'] }] },
      { fen: 'k7/8/8/8/8/8/2Q5/K7 w - - 0 1', texto: 'Cuidado: llevar la dama a c7 ahoga al rey y la partida es tablas.', afirma: [{ tipo: 'linea', jugadas: ['c2c7'], termina: 'ahogado' }] },
      { fen: '8/8/8/4k3/8/8/Q7/K7 w - - 0 1', texto: 'Aunque el rey esté en el centro, con juego correcto hay mate en 10 jugadas o menos.', afirma: [{ tipo: 'mate-forzado', maximo: 10 }] },
    ],
    errores: [
      { texto: 'Dar jaques sin reducir la caja.', clase: 'mala-evaluacion' },
      { texto: 'Ahogar al rey en la esquina.', clase: 'calculo-incompleto', repasar: 'ahogado' },
      { texto: 'Olvidar acercar el rey.', clase: 'concepto-faltante', repasar: 'mate-apoyado' },
    ],
    ejercicios: [
      { texto: 'Elegir la jugada que reduce la caja sin ahogar.', fuente: 'generador', porque: true },
      { texto: 'Dar mate completo contra Stockfish.', fuente: 'mini-partida' },
    ],
    dominio: '3 mates completos desde posiciones nuevas, en 20 jugadas o menos y sin ahogar.',
  },
  {
    ...base,
    id: 'mate-torre',
    titulo: 'Rey y torre contra rey',
    objetivo: 'Da mate con rey y torre usando la oposición y la jugada de espera.',
    prerequisitos: ['mate-dama'],
    piensa: ['calcular', 'decidir'],
    ensena: [
      { id: 'oposicion', termino: 'oposición', patron: 'oposición', definicion: 'Reyes frente a frente con una casilla en medio.' },
      { id: 'espera', termino: 'jugada de espera', patron: 'jugadas? de espera', definicion: 'Jugada que no cambia nada y obliga al rival a moverse.' },
    ],
    explicacion: [
      'La torre forma una caja más grande que la dama, así que el rey participa desde el principio.',
      'Cuando los reyes quedan en oposición, un jaque de torre obliga al rey rival a retroceder una fila.',
      'Si te toca y la posición ya es buena, haz una jugada de espera con la torre: el rival tendrá que ceder.',
      'En la orilla, con los reyes en oposición, el jaque es mate.',
    ],
    ejemplos: [
      { fen: '3k4/8/3K4/8/8/8/8/7R w - - 0 1', texto: 'Reyes en oposición y el negro en la orilla: la torre da mate en h8.', afirma: [{ tipo: 'mates-en-1', jugadas: ['h1h8'] }] },
      { fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', texto: 'Aunque el rey esté en el centro, con juego correcto hay mate en 16 jugadas o menos.', afirma: [{ tipo: 'mate-forzado', maximo: 16 }] },
    ],
    errores: [
      { texto: 'Dar jaque sin oposición y dejar salir al rey de la caja.', clase: 'calculo-incompleto', repasar: 'mate-dama' },
      { texto: 'Dejar la torre junto al rey rival sin defensa.', clase: 'amenaza-no-vista', repasar: 'casilla-segura' },
      { texto: 'Repetir jugadas sin avanzar hasta llegar a tablas.', clase: 'mala-evaluacion', repasar: 'otras-tablas' },
    ],
    ejercicios: [
      { texto: 'Decidir entre jaque, acercar el rey y jugada de espera.', fuente: 'generador', porque: true },
      { texto: 'Dar mate completo contra Stockfish.', fuente: 'mini-partida' },
    ],
    dominio: '3 mates completos desde posiciones nuevas, en 30 jugadas o menos.',
  },
  {
    ...base,
    id: 'mate-en-dos',
    titulo: 'Mate en dos: calcular una línea forzada',
    objetivo: 'Calcula mate en dos y anticipa cada respuesta del rival antes de mover.',
    prerequisitos: ['mate-apoyado', 'mate-pasillo'],
    piensa: ['candidatas', 'calcular'],
    ensena: [
      { id: 'forzada', termino: 'jugada forzada', patron: 'forzad[ao]s?|forzar', definicion: 'Respuesta que el rival tiene que hacer porque no hay otra o las demás son mucho peores.' },
      { id: 'linea', termino: 'línea', patron: 'línea forzada|líneas? de cálculo', definicion: 'Secuencia de jugadas imaginada, tuyas y del rival.' },
    ],
    explicacion: [
      'Empieza por los jaques: dejan pocas respuestas y son más fáciles de calcular.',
      'Para cada jaque, enumera todas las respuestas legales del rival. No solo la que esperas.',
      'Contra cada respuesta debe existir un mate. Si falla una, busca otra primera jugada.',
      'Calcula hasta el final sin tocar las piezas y mueve solo cuando veas el mate completo.',
    ],
    ejemplos: [
      { fen: '2r3k1/5ppp/8/8/8/8/4R3/K3R3 w - - 0 1', texto: 'Primera torre a e8 con jaque. La única respuesta es capturarla; la segunda torre recaptura y es mate.', afirma: [{ tipo: 'mate-forzado', maximo: 2 }, { tipo: 'mejor-unica', jugada: 'e2e8' }, { tipo: 'linea', jugadas: ['e2e8', 'c8e8', 'e1e8'], termina: 'mate' }] },
    ],
    errores: [
      { texto: 'Calcular solo la respuesta que te gusta.', clase: 'calculo-incompleto' },
      { texto: 'Descartar una jugada porque entrega material.', clase: 'candidata-omitida' },
      { texto: 'Imaginar una pieza donde ya no está.', clase: 'calculo-incompleto' },
    ],
    ejercicios: [
      { texto: 'Mate en dos (tema mateIn2) registrando la respuesta esperada antes de mover.', fuente: 'lichess', porque: true },
      { texto: 'Enumerar todas las respuestas legales a un jaque.', fuente: 'generador' },
    ],
    dominio: '7 de 9 posiciones nuevas al primer intento: dos de contar respuestas y siete mates en dos, con la respuesta del rival prevista en al menos cinco.',
  },
  {
    ...base,
    id: 'defender-mate',
    titulo: 'Defenderse de un mate',
    objetivo: 'Detecta una amenaza de mate y elige una defensa que funcione.',
    prerequisitos: ['mate-pasillo', 'mate-apoyado'],
    piensa: ['observar', 'decidir', 'revisar'],
    ensena: [],
    explicacion: [
      'Pregunta siempre: si el rival jugara otra vez, ¿tendría mate?',
      'Defensas: cubrir la casilla de mate, capturar la pieza peligrosa, interponer o darle una casilla de escape al rey.',
      'Contra el pasillo, avanzar un peón junto al rey le da aire. Hazlo cuando no debilite algo más urgente.',
      'Comprueba la defensa como si fueras el rival: busca de nuevo el mate.',
    ],
    ejemplos: [
      { fen: '3r2k1/5ppp/8/8/8/8/R4PPP/6K1 w - - 0 1', texto: 'Las negras amenazan mate en d1. Avanzar el peón a h3 abre un escape en h2.', afirma: [{ tipo: 'amenaza-mate', jugadas: ['d8d1'] }, { tipo: 'evita-mate', jugada: 'h2h3' }] },
    ],
    errores: [
      { texto: 'Seguir con el plan propio.', clase: 'amenaza-no-vista', repasar: 'amenaza' },
      { texto: 'Elegir una defensa que permite el mismo mate.', clase: 'calculo-incompleto', repasar: 'rutina' },
    ],
    ejercicios: [
      { texto: 'Señalar el mate amenazado y elegir la defensa.', fuente: 'lichess', porque: true },
      { texto: 'Clasificar defensas: cubrir, capturar, interponer o abrir un escape.', fuente: 'propio' },
    ],
    dominio: '7 de 8 posiciones nuevas con los cuatro tipos de defensa.',
  },
  {
    ...base,
    id: 'mates-tempranos',
    titulo: 'Mates en las primeras jugadas',
    objetivo: 'Reconoce los dos mates tempranos más comunes y se defiende de ambos.',
    prerequisitos: ['defender-mate'],
    piensa: ['observar'],
    ensena: [
      { id: 'pastor', termino: 'mate del pastor', patron: 'pastor', definicion: 'Mate temprano de dama en f7 (o f2) con apoyo del alfil.' },
      { id: 'loco', termino: 'mate del loco', patron: 'mate del loco', definicion: 'Mate más rápido posible, contra quien abre f y g sin cuidado.' },
    ],
    explicacion: [
      'Al inicio, f2 y f7 son puntos delicados: solo los defiende el rey.',
      'El mate del pastor junta dama y alfil contra f7. Se evita defendiendo f7 o cerrándole el paso a la dama.',
      'El mate del loco castiga mover los peones f y g al principio: la dama entra en diagonal.',
      'No lo busques como plan. Si el rival se defiende, tu dama queda expuesta.',
    ],
    ejemplos: [
      { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', texto: 'La dama captura en f7, apoyada por el alfil de c4: mate del pastor.', afirma: [{ tipo: 'mates-en-1', jugadas: ['h5f7'] }] },
      { fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', texto: 'Una jugada antes, las negras se defienden con el peón a g6, que además ataca a la dama.', afirma: [{ tipo: 'amenaza-mate', jugadas: ['h5f7'] }, { tipo: 'evita-mate', jugada: 'g7g6' }] },
      { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', texto: 'Mate del loco: 1. f3 e5 2. g4 Dh4#.', afirma: [{ tipo: 'linea', jugadas: ['f2f3', 'e7e5', 'g2g4', 'd8h4'], termina: 'mate' }] },
    ],
    errores: [
      { texto: 'Defender otra cosa y olvidar f7.', clase: 'amenaza-no-vista', repasar: 'amenaza' },
      { texto: 'Atacar la dama sin comprobar si aún hay mate.', clase: 'calculo-incompleto', repasar: 'defender-mate' },
    ],
    ejercicios: [
      { texto: 'Elegir una defensa contra el mate del pastor.', fuente: 'propio', porque: true },
      { texto: 'Partida en la que la computadora intenta el mate del pastor.', fuente: 'partida' },
    ],
    dominio: '6 de 7: seis posiciones nuevas, con ambos colores, y una partida en la que la computadora intenta el mate.',
  },
];
