import type { DetailedSkill } from '../types.ts';

const base = { etapa: 1, nivel: 'detalle' } as const;

export const reglas: DetailedSkill[] = [
  {
    ...base,
    id: 'tablero',
    titulo: 'El tablero y sus coordenadas',
    objetivo: 'Toca cualquier casilla a partir de su nombre y nombra cualquier casilla señalada.',
    prerequisitos: [],
    ensena: [
      { id: 'tablero', termino: 'tablero', patron: 'tableros?', definicion: 'Cuadrícula de 8 por 8 donde se juega.' },
      { id: 'casilla', termino: 'casilla', patron: 'casillas?', definicion: 'Cada uno de los 64 cuadros.' },
      { id: 'columna', termino: 'columna', patron: 'columnas?', definicion: 'Línea vertical de ocho casillas, con letra de la a a la h.' },
      { id: 'fila', termino: 'fila', patron: 'filas?', definicion: 'Línea horizontal de ocho casillas, con número del 1 al 8.' },
      { id: 'diagonal', termino: 'diagonal', patron: 'diagonal(es)?', definicion: 'Línea inclinada de casillas del mismo color que se tocan por las esquinas.' },
    ],
    explicacion: [
      'El tablero tiene 64 casillas: ocho columnas (letras) por ocho filas (números).',
      'El nombre de una casilla es su columna y luego su fila: la casilla e4 está en la columna e, fila 4.',
      'Una diagonal une casillas del mismo color por sus esquinas.',
      'Orientación: la casilla de la esquina inferior derecha siempre es clara.',
    ],
    ejemplos: [
      { texto: 'La casilla h1, abajo a la derecha, es clara. La a1, abajo a la izquierda, es oscura.', afirma: [{ tipo: 'color-casilla', casilla: 'h1', color: 'clara' }, { tipo: 'color-casilla', casilla: 'a1', color: 'oscura' }] },
    ],
    errores: [
      { texto: 'Decir primero el número y después la letra.', clase: 'regla' },
      { texto: 'Contar las filas desde arriba.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Tocar la casilla que se pide, primero con coordenadas visibles y luego sin ellas.', fuente: 'generador' },
      { texto: 'Nombrar la casilla iluminada.', fuente: 'generador' },
    ],
    dominio: '10 casillas nuevas seguidas sin error y sin coordenadas visibles.',
  },
  {
    ...base,
    id: 'bandos',
    titulo: 'Dos bandos, un turno a la vez',
    objetivo: 'Reconoce de quién es cada pieza y a quién le toca jugar.',
    prerequisitos: ['tablero'],
    ensena: [
      { id: 'pieza', termino: 'pieza', patron: 'piezas?', definicion: 'Cada figura que se mueve en el tablero.' },
      { id: 'bando', termino: 'bando', patron: 'bandos?|blancas|negras|rival', definicion: 'Cada uno de los dos equipos: blancas y negras. El otro jugador es tu rival.' },
      { id: 'jugada', termino: 'jugada', patron: 'jugadas?|turnos?', definicion: 'Mover una pieza en tu turno. Los turnos se alternan y empiezan las blancas.' },
      { id: 'posicion', termino: 'posición', patron: 'posición|posiciones', definicion: 'Dónde está cada pieza y a quién le toca.' },
    ],
    explicacion: [
      'Hay dos bandos: blancas y negras. Empiezan las blancas y se alternan una jugada cada quien.',
      'No se puede pasar: en tu turno siempre mueves una pieza tuya.',
      'En cada casilla cabe una sola pieza.',
    ],
    ejemplos: [
      { fen: '8/8/2k5/8/8/4K3/8/8 w - - 0 1', texto: 'Hay una pieza blanca en e3 y una negra en c6. Es turno de las blancas.', afirma: [{ tipo: 'turno', de: 'blancas' }] },
    ],
    errores: [
      { texto: 'Intentar mover una pieza del rival.', clase: 'regla' },
      { texto: 'Querer jugar dos veces seguidas.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Tocar una pieza que sí puedes mover según el turno indicado.', fuente: 'generador' },
      { texto: 'Decir a quién le toca después de una secuencia de jugadas.', fuente: 'generador' },
    ],
    dominio: '5 posiciones nuevas seguidas sin error.',
  },
  {
    ...base,
    id: 'rey',
    titulo: 'El rey',
    objetivo: 'Señala todas las casillas a las que puede ir el rey desde cualquier lugar del tablero.',
    prerequisitos: ['bandos'],
    ensena: [{ id: 'rey', termino: 'rey', patron: 'rey|reyes', definicion: 'La pieza más importante. Se mueve una casilla en cualquier dirección.' }],
    explicacion: [
      'El rey avanza una sola casilla: en su fila, en su columna o en diagonal.',
      'Cada bando tiene un rey y siempre está en el tablero. Toda la partida gira alrededor de él.',
      'En el centro del tablero tiene ocho opciones; en una esquina, tres.',
    ],
    ejemplos: [
      { fen: '8/8/2k5/8/8/4K3/8/8 w - - 0 1', texto: 'Desde e3, el rey blanco tiene ocho casillas.', afirma: [{ tipo: 'destinos', desde: 'e3', a: ['d2', 'e2', 'f2', 'd3', 'f3', 'd4', 'e4', 'f4'] }] },
      { fen: '8/8/2k5/8/8/8/8/7K w - - 0 1', texto: 'En la esquina h1 solo tiene tres.', afirma: [{ tipo: 'destinos', desde: 'h1', a: ['g1', 'g2', 'h2'] }] },
    ],
    errores: [
      { texto: 'Mover el rey dos casillas.', clase: 'regla' },
      { texto: 'Olvidar las casillas en diagonal.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Marcar todos los destinos del rey.', fuente: 'generador' },
      { texto: 'Llevar el rey a una casilla en el menor número de jugadas.', fuente: 'generador' },
    ],
    dominio: '5 de 6 posiciones nuevas con todos los destinos correctos, incluidas una orilla y una esquina.',
  },
  {
    ...base,
    id: 'torre',
    titulo: 'La torre',
    objetivo: 'Señala todos los destinos de una torre, incluso cuando otra pieza le cierra el paso.',
    prerequisitos: ['rey'],
    ensena: [{ id: 'torre', termino: 'torre', patron: 'torres?', definicion: 'Se mueve cualquier número de casillas en línea recta por su fila o su columna.' }],
    explicacion: [
      'La torre recorre filas y columnas tan lejos como quiera.',
      'No salta: si una pieza de su bando está en el camino, se detiene antes.',
    ],
    ejemplos: [
      { fen: '7k/8/8/8/3R4/8/8/K7 w - - 0 1', texto: 'Con el camino libre, la torre de d4 tiene 14 destinos.', afirma: [{ tipo: 'num-destinos', desde: 'd4', n: 14 }] },
      { fen: '7k/8/8/8/3R4/8/3K4/8 w - - 0 1', texto: 'Su propio rey en d2 la detiene: hacia abajo solo llega a d3.', afirma: [{ tipo: 'legal', jugadas: ['d4d3'] }, { tipo: 'ilegal', jugadas: ['d4d2', 'd4d1'] }] },
    ],
    errores: [
      { texto: 'Mover la torre en diagonal.', clase: 'regla' },
      { texto: 'Saltar una pieza que estorba.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Marcar los destinos de la torre.', fuente: 'generador' },
      { texto: 'Llegar a una casilla en dos jugadas rodeando un obstáculo.', fuente: 'generador' },
    ],
    dominio: '5 de 6 posiciones nuevas, al menos tres con obstáculos.',
  },
  {
    ...base,
    id: 'alfil',
    titulo: 'El alfil',
    objetivo: 'Señala todos los destinos de un alfil y reconoce las casillas que nunca podrá pisar.',
    prerequisitos: ['torre'],
    ensena: [{ id: 'alfil', termino: 'alfil', patron: 'alfil(es)?', definicion: 'Se mueve cualquier número de casillas en diagonal.' }],
    explicacion: [
      'El alfil recorre las diagonales y, como la torre, no salta.',
      'Nunca cambia de color: si empieza en casilla clara, siempre estará en casillas claras.',
    ],
    ejemplos: [
      { fen: '8/7k/8/8/3B4/8/8/7K w - - 0 1', texto: 'Desde d4 el alfil tiene 13 destinos, todos oscuros. La casilla d5 es clara: no puede llegar.', afirma: [{ tipo: 'num-destinos', desde: 'd4', n: 13 }, { tipo: 'color-casilla', casilla: 'd4', color: 'oscura' }, { tipo: 'color-casilla', casilla: 'd5', color: 'clara' }, { tipo: 'ilegal', jugadas: ['d4d5'] }] },
    ],
    errores: [
      { texto: 'Moverlo en línea recta como torre.', clase: 'regla', repasar: 'torre' },
      { texto: 'Buscar una ruta a una casilla del otro color.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Marcar los destinos del alfil.', fuente: 'generador' },
      { texto: 'Decidir si el alfil puede llegar a una casilla y mostrar la ruta.', fuente: 'generador' },
    ],
    dominio: '5 de 6 posiciones nuevas, al menos dos con una casilla inalcanzable.',
  },
  {
    ...base,
    id: 'dama',
    titulo: 'La dama',
    objetivo: 'Señala todos los destinos de la dama en las ocho direcciones.',
    prerequisitos: ['torre', 'alfil'],
    ensena: [{ id: 'dama', termino: 'dama', patron: 'damas?|reinas?', definicion: 'Combina torre y alfil. También se le llama reina.' }],
    explicacion: [
      'La dama se mueve como torre o como alfil, una de las dos formas en cada jugada.',
      'También la oirás llamar reina. Aquí usamos dama.',
    ],
    ejemplos: [
      { fen: '8/7k/8/8/3Q4/8/8/7K w - - 0 1', texto: 'Desde d4 la dama alcanza 27 casillas: 14 como torre y 13 como alfil.', afirma: [{ tipo: 'num-destinos', desde: 'd4', n: 27 }] },
    ],
    errores: [
      { texto: 'Olvidar una de las ocho direcciones.', clase: 'regla' },
      { texto: 'Doblar a media jugada: empezar recto y terminar en diagonal.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Marcar los destinos de la dama.', fuente: 'generador' },
      { texto: 'Llegar a una casilla en exactamente dos jugadas.', fuente: 'generador' },
    ],
    dominio: '5 de 6 posiciones nuevas, al menos tres con obstáculos.',
  },
  {
    ...base,
    id: 'caballo',
    titulo: 'El caballo',
    objetivo: 'Señala todos los saltos de un caballo y planea rutas de dos saltos.',
    prerequisitos: ['torre'],
    ensena: [{ id: 'caballo', termino: 'caballo', patron: 'caballos?', definicion: 'Salta en forma de L: dos casillas rectas y una hacia un lado. Es la única pieza que salta sobre otras.' }],
    explicacion: [
      'El caballo salta en L: dos casillas en línea recta y una hacia un lado.',
      'Puede saltar sobre cualquier pieza; solo importa la casilla donde cae.',
      'Cada salto cambia el color de su casilla: de clara a oscura o al revés.',
    ],
    ejemplos: [
      { fen: '7k/8/8/8/3N4/8/8/K7 w - - 0 1', texto: 'Desde d4 tiene ocho saltos.', afirma: [{ tipo: 'destinos', desde: 'd4', a: ['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5'] }] },
      { fen: '7k/8/8/8/8/8/RR6/NK6 w - - 0 1', texto: 'Aunque está encerrado en a1 por piezas propias, salta a b3 y a c2.', afirma: [{ tipo: 'destinos', desde: 'a1', a: ['b3', 'c2'] }] },
    ],
    errores: [
      { texto: 'Contar mal la L y caer en una casilla del mismo color.', clase: 'regla' },
      { texto: 'Creer que una pieza en el camino lo detiene.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Marcar los saltos del caballo.', fuente: 'generador' },
      { texto: 'Llegar a una casilla en dos saltos.', fuente: 'generador' },
    ],
    dominio: '6 de 7 posiciones nuevas, incluidas una orilla, una esquina y dos rutas de dos saltos.',
  },
  {
    ...base,
    id: 'captura',
    titulo: 'Capturar',
    objetivo: 'Encuentra todas las capturas posibles de una pieza.',
    prerequisitos: ['dama', 'caballo'],
    ensena: [
      { id: 'captura', termino: 'capturar', patron: 'captur\\w*', definicion: 'Mover una pieza a la casilla de una pieza rival, que sale del tablero.' },
      { id: 'atacar', termino: 'atacar', patron: 'atac\\w*|ataques?', definicion: 'Una pieza ataca una casilla cuando podría capturar ahí.' },
    ],
    explicacion: [
      'Si una pieza rival está en una casilla a la que puedes llegar, puedes ocuparla y retirar esa pieza.',
      'No se capturan piezas propias y capturar no es obligatorio.',
      'Una pieza ataca las casillas donde podría capturar en su siguiente jugada.',
    ],
    ejemplos: [
      { fen: '7k/8/8/3r4/8/8/8/3R3K w - - 0 1', texto: 'La torre blanca puede capturar la torre de d5. No puede pasar de largo hasta d7.', afirma: [{ tipo: 'legal', jugadas: ['d1d5'] }, { tipo: 'ilegal', jugadas: ['d1d7'] }] },
    ],
    errores: [
      { texto: 'Capturar y seguir avanzando en la misma jugada.', clase: 'regla' },
      { texto: 'Creer que capturar es obligatorio.', clase: 'regla' },
      { texto: 'No ver una captura lejana en diagonal.', clase: 'candidata-omitida', repasar: 'alfil' },
    ],
    ejercicios: [
      { texto: 'Hacer la única captura disponible.', fuente: 'generador' },
      { texto: 'Marcar todas las piezas rivales atacadas.', fuente: 'generador' },
      { texto: 'Capturar varias piezas quietas en el menor número de jugadas.', fuente: 'generador' },
    ],
    dominio: '6 de 7 posiciones nuevas con piezas mezcladas.',
  },
  {
    ...base,
    id: 'peon',
    titulo: 'El peón',
    objetivo: 'Distingue cómo avanza y cómo captura un peón.',
    prerequisitos: ['captura'],
    ensena: [{ id: 'peon', termino: 'peón', patron: 'peón|peones', definicion: 'Avanza una casilla hacia el lado rival y captura en diagonal. Nunca retrocede.' }],
    explicacion: [
      'El peón avanza una casilla al frente. Desde su casilla de salida puede avanzar una o dos.',
      'Captura distinto: una casilla en diagonal hacia adelante.',
      'Si tiene cualquier pieza enfrente, no puede avanzar ni capturarla.',
      'Es la única pieza que nunca retrocede.',
    ],
    ejemplos: [
      { fen: '7k/8/8/8/8/8/4P3/K7 w - - 0 1', texto: 'Desde su casilla de salida, el peón de e2 llega a e3 o a e4.', afirma: [{ tipo: 'destinos', desde: 'e2', a: ['e3', 'e4'] }] },
      { fen: '7k/8/8/3rp3/4P3/8/8/K7 w - - 0 1', texto: 'El peón de e4 está frenado por el de e5. Su única jugada es capturar la torre de d5.', afirma: [{ tipo: 'destinos', desde: 'e4', a: ['d5'] }] },
    ],
    errores: [
      { texto: 'Capturar de frente.', clase: 'regla' },
      { texto: 'Avanzar en diagonal sin capturar.', clase: 'regla' },
      { texto: 'Avanzar dos casillas después de haberse movido.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Marcar los destinos de un peón, blanco o negro.', fuente: 'generador' },
      { texto: 'Elegir el peón que puede capturar.', fuente: 'generador' },
    ],
    dominio: '7 de 8 posiciones nuevas, con ambos colores y al menos dos peones frenados.',
  },
  {
    ...base,
    id: 'posicion-inicial',
    titulo: 'La posición inicial',
    objetivo: 'Acomoda todas las piezas para empezar una partida.',
    prerequisitos: ['peon'],
    ensena: [{ id: 'posicion-inicial', termino: 'posición inicial', patron: 'posición inicial', definicion: 'Lugar de cada pieza al empezar la partida.' }],
    explicacion: [
      'Cada bando empieza con 16 piezas: un rey, una dama, dos torres, dos alfiles, dos caballos y ocho peones.',
      'En la primera fila, de la orilla al centro: torre, caballo y alfil. En medio van la dama y el rey.',
      'La dama va en la casilla de su color: la blanca en clara, d1; la negra en oscura, d8.',
      'Los peones ocupan la fila de enfrente.',
    ],
    ejemplos: [
      { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', texto: 'Al empezar solo se pueden mover los peones y los caballos, que saltan.', afirma: [{ tipo: 'color-casilla', casilla: 'd1', color: 'clara' }, { tipo: 'color-casilla', casilla: 'd8', color: 'oscura' }, { tipo: 'destinos', desde: 'g1', a: ['f3', 'h3'] }, { tipo: 'destinos', desde: 'f1', a: [] }] },
    ],
    errores: [
      { texto: 'Colocar la dama donde va el rey y el rey donde va la dama.', clase: 'regla' },
      { texto: 'Girar el tablero y dejar una casilla oscura abajo a la derecha.', clase: 'regla', repasar: 'tablero' },
    ],
    ejercicios: [
      { texto: 'Colocar las piezas que faltan.', fuente: 'generador' },
      { texto: 'Encontrar la pieza mal colocada.', fuente: 'generador' },
    ],
    dominio: '4 de 5 tableros nuevos, dos de ellos vistos desde el lado de las negras.',
  },
  {
    ...base,
    id: 'coronacion',
    titulo: 'La coronación',
    objetivo: 'Corona un peón y elige la pieza que conviene.',
    prerequisitos: ['peon'],
    ensena: [{ id: 'coronacion', termino: 'coronar', patron: 'coron\\w*', definicion: 'Cambiar un peón por dama, torre, alfil o caballo cuando llega a la última fila.' }],
    explicacion: [
      'Cuando un peón llega a la última fila, en esa misma jugada se convierte en dama, torre, alfil o caballo.',
      'Casi siempre se elige dama porque alcanza más casillas.',
      'Puedes tener dos o más damas: no importa si la original sigue en el tablero.',
    ],
    ejemplos: [
      { fen: '8/4P3/7k/8/8/8/8/K7 w - - 0 1', texto: 'El peón avanza a e8 y se convierte en la pieza que elijas.', afirma: [{ tipo: 'legal', jugadas: ['e7e8q', 'e7e8r', 'e7e8b', 'e7e8n'] }] },
      { fen: '3rk3/2P5/8/8/8/8/8/K7 w - - 0 1', texto: 'También puede coronar al capturar en d8.', afirma: [{ tipo: 'legal', jugadas: ['c7d8q', 'c7c8q'] }] },
    ],
    errores: [
      { texto: 'Creer que solo puede haber una dama por bando.', clase: 'regla' },
      { texto: 'Olvidar que también se corona al capturar.', clase: 'candidata-omitida', repasar: 'peon' },
    ],
    ejercicios: [
      { texto: 'Coronar en el menor número de jugadas.', fuente: 'generador' },
      { texto: 'Coronar cuando el camino recto está cerrado.', fuente: 'generador' },
    ],
    dominio: '4 de 5 posiciones nuevas, al menos dos coronando con captura.',
  },
  {
    ...base,
    id: 'jaque',
    titulo: 'El jaque',
    objetivo: 'Reconoce un jaque y encuentra todas las formas de salir de él.',
    prerequisitos: ['coronacion'],
    ensena: [
      { id: 'jaque', termino: 'jaque', patron: 'jaques?(?! mate)', definicion: 'El rey está atacado y hay que resolverlo de inmediato.' },
      { id: 'legal', termino: 'jugada legal', patron: 'i?legal(es)?', definicion: 'Jugada permitida por las reglas. Dejar a tu propio rey atacado es ilegal.' },
      { id: 'interponer', termino: 'interponer', patron: 'interpon\\w*|interpos\\w*', definicion: 'Poner una pieza en medio para cortar un ataque.' },
    ],
    explicacion: [
      'Hay jaque cuando una pieza ataca al rey rival.',
      'Si tu rey está en jaque, debes salir en esa jugada. Hay tres formas: mover el rey, capturar la pieza que ataca o interponer una pieza.',
      'El rey no puede ir a una casilla atacada. Tampoco puedes mover otra pieza si eso deja a tu rey atacado: es ilegal.',
      'Un jaque de caballo no se puede cortar, porque el caballo salta.',
    ],
    ejemplos: [
      { fen: '4k3/8/8/8/1b6/8/8/K3R3 b - - 0 1', texto: 'La torre da jaque. Las negras pueden mover el rey a d7, capturar en e1 o interponer el alfil en e7.', afirma: [{ tipo: 'estado', es: 'jaque' }, { tipo: 'legal', jugadas: ['e8d7', 'b4e1', 'b4e7'] }, { tipo: 'ilegal', jugadas: ['e8e7', 'b4c3'] }] },
    ],
    errores: [
      { texto: 'Ignorar el jaque y hacer otra jugada.', clase: 'amenaza-no-vista' },
      { texto: 'Mover el rey sobre la misma línea de ataque.', clase: 'regla' },
      { texto: 'Pensar solo en mover el rey y no ver una captura.', clase: 'candidata-omitida', repasar: 'captura' },
    ],
    ejercicios: [
      { texto: 'Decir si hay jaque y tocar la pieza que ataca.', fuente: 'generador' },
      { texto: 'Encontrar todas las salidas y clasificarlas: mover, capturar o interponer.', fuente: 'generador' },
      { texto: 'Guerra de peones: solo reyes y peones, desde las filas 3 y 6. Gana quien corone primero.', fuente: 'mini-partida' },
    ],
    dominio: '7 de 8 posiciones nuevas con las tres formas de salir representadas.',
  },
  {
    ...base,
    id: 'jaque-mate',
    titulo: 'El jaque mate',
    objetivo: 'Decide si una posición es jaque mate o todavía hay salida.',
    prerequisitos: ['jaque'],
    ensena: [{ id: 'mate', termino: 'jaque mate', patron: 'mates?', definicion: 'Jaque del que no se puede salir. Termina la partida y gana quien lo da.' }],
    explicacion: [
      'Si el rey está en jaque y no existe ninguna jugada legal, es jaque mate: la partida termina.',
      'Para comprobarlo, revisa en orden: ¿puede moverse el rey?, ¿se puede capturar la pieza que ataca?, ¿se puede interponer algo?',
      'El rey nunca se captura. La partida acaba antes.',
    ],
    ejemplos: [
      { fen: 'R5k1/5ppp/8/8/8/8/8/K7 b - - 0 1', texto: 'Es mate: la torre domina la última fila y los peones propios encierran al rey.', afirma: [{ tipo: 'estado', es: 'mate' }] },
      { fen: 'R5k1/5pp1/7p/8/8/8/8/K7 b - - 0 1', texto: 'No es mate: con el peón en h6, el rey sale por h7.', afirma: [{ tipo: 'estado', es: 'jaque' }, { tipo: 'destinos', desde: 'g8', a: ['h7'] }] },
    ],
    errores: [
      { texto: 'Llamar mate a un jaque con salida.', clase: 'calculo-incompleto', repasar: 'jaque' },
      { texto: 'No ver que la pieza que da jaque se puede capturar.', clase: 'candidata-omitida', repasar: 'captura' },
    ],
    ejercicios: [
      { texto: 'Clasificar: jaque, jaque mate o ninguno. Si hay salida, mostrarla.', fuente: 'generador' },
      { texto: 'Comparar dos posiciones casi iguales y explicar por qué solo una es mate.', fuente: 'propio', porque: true },
    ],
    dominio: '8 de 9 posiciones nuevas, mitad mate y mitad jaque con una sola salida.',
  },
  {
    ...base,
    id: 'ahogado',
    titulo: 'El rey ahogado',
    objetivo: 'Distingue ahogado de jaque mate y evita ahogar cuando vas ganando.',
    prerequisitos: ['jaque-mate'],
    ensena: [
      { id: 'tablas', termino: 'tablas', patron: 'tablas', definicion: 'Empate.' },
      { id: 'ahogado', termino: 'ahogado', patron: 'ahog\\w*', definicion: 'Quien tiene el turno no está en jaque, pero no tiene jugadas legales. Es empate.' },
    ],
    explicacion: [
      'Si a un jugador le toca, no está en jaque y no tiene ninguna jugada legal, la partida es tablas. Eso es ahogado.',
      'La diferencia con el mate es el jaque: con jaque, pierde; sin jaque, empata.',
      'Antes de encerrar al rey rival, comprueba que le quede alguna jugada o que le estés dando jaque mate.',
    ],
    ejemplos: [
      { fen: 'k7/2Q5/8/8/8/8/8/K7 b - - 0 1', texto: 'El rey negro no está en jaque y no puede moverse. Las blancas tenían una dama de más y aun así son tablas.', afirma: [{ tipo: 'estado', es: 'ahogado' }] },
    ],
    errores: [
      { texto: 'Confundir ahogado con mate.', clase: 'regla', repasar: 'jaque-mate' },
      { texto: 'Quitarle al rey su última casilla sin dar jaque.', clase: 'calculo-incompleto' },
    ],
    ejercicios: [
      { texto: 'Clasificar: mate, ahogado o la partida sigue.', fuente: 'generador' },
      { texto: 'Elegir entre dos jugadas de dama la que no ahoga.', fuente: 'generador' },
    ],
    dominio: '7 de 8 posiciones nuevas con los tres casos mezclados.',
  },
  {
    ...base,
    id: 'enroque',
    titulo: 'El enroque',
    objetivo: 'Enroca hacia ambos lados y explica cuándo no se permite.',
    prerequisitos: ['jaque', 'posicion-inicial'],
    ensena: [{ id: 'enroque', termino: 'enroque', patron: 'enroques?|enroca\\w*', definicion: 'Jugada especial que mueve el rey dos casillas hacia una torre y pasa la torre al otro lado.' }],
    explicacion: [
      'El rey se mueve dos casillas hacia una torre y esa torre salta al otro lado del rey. Es una sola jugada.',
      'Condiciones: ni el rey ni esa torre se han movido, y no hay piezas entre ellos.',
      'El rey no puede estar en jaque, pasar por una casilla atacada ni terminar en una.',
      'Sirve para llevar al rey a una orilla más protegida y acercar la torre al centro.',
    ],
    ejemplos: [
      { fen: '4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1', texto: 'Las blancas pueden enrocar hacia ambos lados.', afirma: [{ tipo: 'legal', jugadas: ['e1g1', 'e1c1'] }] },
      { fen: '4k3/8/b7/8/8/8/8/R3K2R w KQ - 0 1', texto: 'El alfil de a6 ataca f1, por donde pasaría el rey. Hacia ese lado no se puede; hacia el otro sí.', afirma: [{ tipo: 'ilegal', jugadas: ['e1g1'] }, { tipo: 'legal', jugadas: ['e1c1'] }] },
    ],
    errores: [
      { texto: 'Enrocar para salir de un jaque.', clase: 'regla', repasar: 'jaque' },
      { texto: 'Creer que tampoco se puede si solo la torre está atacada.', clase: 'regla' },
      { texto: 'Enrocar después de haber movido el rey y regresado.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Enrocar cuando se pueda.', fuente: 'generador' },
      { texto: 'Elegir la razón por la que un enroque no se permite.', fuente: 'generador' },
    ],
    dominio: '7 de 8 posiciones nuevas, cada condición al menos una vez.',
  },
  {
    ...base,
    id: 'al-paso',
    titulo: 'La captura al paso',
    objetivo: 'Reconoce el único momento en que se puede capturar al paso.',
    prerequisitos: ['jaque', 'posicion-inicial'],
    ensena: [{ id: 'al-paso', termino: 'captura al paso', patron: 'al paso', definicion: 'Capturar un peón que acaba de avanzar dos casillas como si hubiera avanzado una.' }],
    explicacion: [
      'Si un peón rival avanza dos casillas y queda justo al lado de tu peón, puedes capturarlo como si hubiera avanzado solo una.',
      'Tu peón cae en la casilla que el otro saltó, no donde quedó.',
      'Solo se permite en la jugada inmediata siguiente. Después se pierde el derecho.',
    ],
    ejemplos: [
      { fen: '7k/8/8/3pP3/8/8/8/K7 w - d6 0 1', texto: 'El peón negro acaba de jugar de d7 a d5. El de e5 puede capturarlo al paso y termina en d6.', afirma: [{ tipo: 'legal', jugadas: ['e5d6'] }] },
      { fen: '7k/8/8/3pP3/8/8/8/K7 w - - 0 1', texto: 'Mismas piezas, pero el avance no fue en la jugada anterior: ya no se puede.', afirma: [{ tipo: 'ilegal', jugadas: ['e5d6'] }] },
    ],
    errores: [
      { texto: 'Intentarlo una jugada tarde.', clase: 'regla' },
      { texto: 'Hacerlo cuando el peón avanzó una sola casilla.', clase: 'regla', repasar: 'peon' },
      { texto: 'Intentarlo con otra pieza que no es peón.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Ver la última jugada del rival y decidir si se puede capturar al paso.', fuente: 'generador' },
      { texto: 'Hacer la captura y señalar qué peón sale del tablero.', fuente: 'generador' },
    ],
    dominio: '6 de 7 posiciones nuevas, la mitad con captura no permitida.',
  },
  {
    ...base,
    id: 'otras-tablas',
    titulo: 'Otras formas de empatar',
    objetivo: 'Reconoce tablas por repetición, por material insuficiente, por 50 jugadas y por acuerdo.',
    prerequisitos: ['ahogado', 'posicion-inicial'],
    ensena: [
      { id: 'repeticion', termino: 'repetición', patron: 'repetición|repetic\\w*', definicion: 'La misma posición aparece tres veces con el mismo turno y los mismos derechos.' },
      { id: 'insuficiente', termino: 'material insuficiente', patron: 'material insuficiente', definicion: 'A los bandos no les quedan piezas para dar mate.' },
      { id: 'cincuenta', termino: 'regla de las 50 jugadas', patron: '50 jugadas', definicion: 'Empate si pasan 50 jugadas de cada bando sin capturas ni avances de peón.' },
    ],
    explicacion: [
      'Repetición: la misma posición aparece tres veces, con el mismo turno. Quien la reclama obtiene tablas.',
      'Material insuficiente: por ejemplo, rey contra rey, o rey y caballo contra rey. Nadie puede dar mate.',
      'Regla de las 50 jugadas: 50 jugadas de cada bando sin capturar ni mover peones.',
      'Acuerdo: un jugador ofrece tablas y el otro acepta.',
      'En esta aplicación las tres primeras se detectan solas y la partida termina.',
    ],
    ejemplos: [
      { fen: '7k/8/8/8/8/8/8/KN6 w - - 0 1', texto: 'Rey y caballo contra rey: tablas por material insuficiente.', afirma: [{ tipo: 'estado', es: 'insuficiente' }] },
      { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', texto: 'Los caballos salen y regresan dos veces: la posición inicial aparece por tercera vez.', afirma: [{ tipo: 'linea', jugadas: ['g1f3', 'g8f6', 'f3g1', 'f6g8', 'g1f3', 'g8f6', 'f3g1', 'f6g8'], repeticiones: 3 }] },
    ],
    errores: [
      { texto: 'Repetir jugadas sin querer cuando vas ganando.', clase: 'mala-evaluacion' },
      { texto: 'Creer que dos veces ya es empate.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Clasificar el final de una partida: mate, ahogado, repetición, material insuficiente o sigue.', fuente: 'generador' },
      { texto: 'Evitar una repetición cuando vas ganando.', fuente: 'propio' },
    ],
    dominio: '6 de 7 casos nuevos.',
  },
  {
    ...base,
    id: 'notacion',
    titulo: 'Leer y anotar jugadas',
    objetivo: 'Reproduce en el tablero una jugada escrita y escribe una jugada vista.',
    prerequisitos: ['jaque-mate', 'coronacion', 'enroque', 'al-paso'],
    ensena: [{ id: 'notacion', termino: 'notación', patron: 'notación|notaciones', definicion: 'Forma corta de escribir jugadas: letra de la pieza y casilla de llegada.' }],
    explicacion: [
      'Cada pieza tiene una letra: R rey, D dama, T torre, A alfil, C caballo. El peón no lleva letra.',
      'Se escribe la letra y la casilla de llegada: Cf3. Con captura se añade x: Txd5.',
      'Signos: + es jaque, # es jaque mate, O-O y O-O-O son los enroques, e8=D es coronar dama.',
      'Si dos piezas iguales pueden llegar, se agrega la columna o la fila de salida: Tad1.',
      'En inglés cambian las letras: K, Q, R, B y N. Puedes elegir en los ajustes.',
    ],
    ejemplos: [
      { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', texto: 'El caballo de g1 va a f3: se escribe Cf3. El peón de e2 va a e4: se escribe e4.', afirma: [{ tipo: 'san', jugada: 'g1f3', es: 'Cf3' }, { tipo: 'san', jugada: 'e2e4', es: 'e4' }] },
      { fen: '8/7k/8/8/8/8/7K/R4R2 w - - 0 1', texto: 'Las dos torres llegan a d1. Para la de a1 se escribe Tad1.', afirma: [{ tipo: 'san', jugada: 'a1d1', es: 'Tad1' }] },
      { fen: '6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1', texto: 'La torre va a e8 y da mate: Te8#.', afirma: [{ tipo: 'san', jugada: 'e1e8', es: 'Te8#' }] },
    ],
    errores: [
      { texto: 'Buscar una letra para el peón.', clase: 'regla' },
      { texto: 'Leer la casilla de llegada como la de salida.', clase: 'regla' },
      { texto: 'Confundir R de rey en español con R de rook en inglés.', clase: 'regla' },
    ],
    ejercicios: [
      { texto: 'Hacer en el tablero la jugada escrita.', fuente: 'generador' },
      { texto: 'Elegir cómo se escribe la jugada mostrada.', fuente: 'generador' },
    ],
    dominio: '8 de 10 jugadas nuevas, con captura, jaque, enroque y coronación.',
  },
  {
    ...base,
    id: 'primera-partida',
    titulo: 'Una partida completa',
    objetivo: 'Juega una partida de principio a fin con jugadas legales y reconoce cómo terminó.',
    prerequisitos: ['otras-tablas', 'notacion'],
    ensena: [{ id: 'partida', termino: 'partida', patron: 'rendirse|abandonar', definicion: 'Una partida termina por mate, por tablas o porque alguien abandona.' }],
    explicacion: [
      'Gana quien da jaque mate. También se gana si el rival decide abandonar.',
      'En cada turno: mira qué hizo el rival, revisa si estás en jaque y luego elige.',
      'Todavía no se trata de jugar bien, sino de jugar completo.',
    ],
    ejemplos: [
      { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', texto: 'Una partida cortísima: 1. e4 e5 2. Dh5 Re7 3. Dxe5#. El rey negro se acercó al peligro.', afirma: [{ tipo: 'linea', jugadas: ['e2e4', 'e7e5', 'd1h5', 'e8e7', 'h5e5'], termina: 'mate' }] },
    ],
    errores: [
      { texto: 'No mirar la jugada del rival antes de mover.', clase: 'amenaza-no-vista' },
      { texto: 'Creer que ganas por tener más piezas al final.', clase: 'regla', repasar: 'jaque-mate' },
    ],
    ejercicios: [
      { texto: 'Dama contra peones: captura todos antes de que uno corone.', fuente: 'mini-partida' },
      { texto: 'Partida contra el nivel más bajo de Stockfish, con destinos legales visibles.', fuente: 'partida' },
      { texto: 'Decir cómo terminó una partida mostrada.', fuente: 'propio' },
    ],
    dominio: 'Una partida terminada, con cualquier resultado, y su final identificado correctamente.',
  },
];
