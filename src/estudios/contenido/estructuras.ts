import type { Estudio } from '../formato.ts';

const area = 'Estructuras de peones' as const;
export default [
  {
    id: 'peon-aislado', area, titulo: 'El peón aislado de dama', antes: 'estructuras-tipicas',
    resumen: 'Un peón sin vecinos en d4: cómo atacar con él y cómo atacarlo.',
    capitulos: [
      {
        titulo: 'Con el peón: romper en d5', vale: 'igual', acaba: 'gana-blancas',
        texto: ['Tu peón de d4 no tiene quien lo defienda, pero te da espacio, columnas abiertas y la casilla e5. Mientras haya muchas piezas, juega a tu favor.', 'Tu golpe principal es avanzarlo. Se cambia por otro peón y todas tus piezas despiertan a la vez.'],
        linea: 'd4 d5 c4 dxc4 Cf3 Cf6 e3 e6 >Axc4 c5 >O-O a6 >Ab3 {Se retira antes de que lo ataquen y mira a d5.} cxd4 >exd4 {Aquí nace el peón aislado.} Cc6 >Cc3 Ae7 >Te1 {La torre va a la columna que da a e6.} O-O Ag5 b5 {Natural, pero deja tiempo para la ruptura.} {?Tus piezas están listas. ¿Cuál es el golpe?} >d5 exd5 >Cxd5 Cxd5 >Dxd5 {La dama domina desde el centro. Las negras tienen que cambiar damas con cuidado.} Ab7? {Parece bueno y pierde una pieza.} >Axe7 Cxe7 {La torre de e1 sostiene todo.} {?La dama está atacada por el alfil. ¿A dónde va?} >Dxb7',
        cierre: ['Señales de que d5 funciona: tu torre en e1, tu alfil en b3 y el rey rival sin tiempo de colocar un bloqueador en d5.'],
      },
      {
        titulo: 'Contra el peón: bloquear y cambiar', acaba: 'igual',
        fen: 'r1bqr1k1/pp2bpp1/2n2n1p/3p4/3N4/2N1B1P1/PP2PPBP/R2Q1RK1 w - - 0 12',
        texto: ['Ahora el peón aislado es de tu rival. La receta tiene tres pasos: bloquearlo con un caballo, cambiar piezas menores y al final atacarlo con torres y dama.'],
        linea: '>Tc1 {Ocupa la columna abierta sin apuro.} Af8 {?El caballo de d4 ya bloquea. ¿Qué cambio te conviene?} >Cxc6 {Cambias una pieza que defendía. El peón deja de estar aislado, pero ahora hay dos blancos en columnas abiertas.} bxc6 >Ad4 {El alfil ocupa la casilla de bloqueo. La posición sigue pareja: tienes algo claro que atacar, no una ventaja ganada.}',
        cierre: ['Cada pieza que se cambia acerca el final, y en el final un peón aislado es solo una debilidad.'],
      },
    ],
  },
  {
    id: 'peones-colgantes', area, titulo: 'Los peones colgantes', antes: 'estructuras-tipicas',
    resumen: 'Dos peones juntos en c5 y d5 sin nadie a los lados: fuerza o blanco, según quién mande.',
    capitulos: [
      {
        titulo: 'Provocar un avance', fen: '2r2rk1/3nqppp/p3b3/2pp4/8/P3PN2/1P2BPPP/2RQ1RK1 w - - 0 1', acaba: 'mejor-blancas',
        texto: ['Los dos peones controlan c4, d4, b4 y e4: mucho espacio. Pero si uno avanza, el otro pierde a su compañero y aparece una casilla para tus piezas.'],
        linea: '{?Antes de la estrategia, revisa lo que está sin defensa.} >Axa6 {Un peón. Las negras recuperan actividad, pero no todo.} Tb8 >b3 {Cuida b2 y además controla c4.} Tb6 >Ad3 Tfb8 >Ac2 {El alfil defiende b3 y vigila de lejos.} g6 >h3 {Le da una salida al rey. Sin apuro: la presión sobre los peones colgantes no se va.}',
        cierre: ['Contra peones colgantes: torres en c1 y d1, y la dama donde pueda atacarlos. Espera a que uno avance.', 'Con peones colgantes: busca d4 o c4 en el momento en que abra líneas hacia el rey rival.'],
      },
    ],
  },
  {
    id: 'ataque-de-minoria', area, titulo: 'El ataque de minoría', antes: 'estructuras-tipicas',
    resumen: 'Dos peones atacan a tres para dejarles una debilidad que no se puede curar.',
    capitulos: [
      {
        titulo: 'Preparar b5', vale: 'igual', acaba: 'mejor-blancas',
        texto: ['Sale del gambito de dama cuando cambias en d5. Las negras tienen tres peones en el flanco de dama y tú dos. Atacar con menos suena absurdo, y es el plan correcto.'],
        linea: 'd4 d5 c4 e6 Cc3 Cf6 >cxd5 exd5 >Ag5 Ae7 >e3 O-O >Ad3 Cbd7 >Dc2 Te8 >Cf3 Cf8 >O-O c6 {La estructura ya está definida.} {?Quieres jugar b4 y b5. ¿Qué torre ayuda?} >Tab1 {La torre se pone detrás del peón que va a avanzar.} Cg6 >b4 Ad6 >b5 {El peón llega. Si toman en b5, d5 queda aislado. Si esperan, tú tomas en c6.}',
        cierre: ['Las negras no se quedan mirando: su juego está en el flanco de rey y en la casilla e4.'],
      },
      {
        titulo: 'La debilidad en c6', fen: '2r1r1k1/5pp1/2p2q1p/3p4/3P4/2N1P3/2Q2PPP/1R3RK1 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Así se ve el éxito del plan: el peón de c6 está atrasado y ningún otro peón lo puede defender. Esta posición es un ejemplo preparado, con ventaja grande para enseñar la idea.'],
        linea: '{?Tu caballo está a dos saltos de la mejor casilla del tablero.} >Ca4 {Rumbo a c5, donde ningún peón lo puede echar.} Ta8 >Cc5 h5 >Cd7 {Desde c5 el caballo entra donde quiere.} De6 >Ce5 {Otro puesto. Ahora c6 está atacado por el caballo y por la dama.} c5 >Dxc5',
      },
    ],
  },
  {
    id: 'cadena-de-peones', area, titulo: 'La cadena de peones', antes: 'rupturas',
    resumen: 'Dónde atacar una cadena, y por qué los dos jugadores miran a lados distintos.',
    capitulos: [
      {
        titulo: 'Cerrar el flanco y jugar en el otro', vale: 'igual', acaba: 'igual',
        texto: ['En la francesa tus peones apuntan hacia el flanco de rey. Ese es tu lado. Las negras juegan contra la base, d4.'],
        linea: 'e4 e6 >d4 d5 >e5 c5 >c3 {Sostiene la base con otro peón.} Cc6 >Cf3 Db6 >a3 {Prepara b4 para quitarle fuerza al ataque contra d4.} c4 {Las negras impiden b4 y a cambio sueltan la presión sobre d4.} >Cbd2 Ca5 {Vigila b3.} >g3 {El alfil saldrá por h3, detrás de los peones.} Ad7 >h4 {Gana espacio donde te toca jugar.} O-O-O',
        cierre: ['Cuando un avance libera la tensión, pregunta quién quedó más tranquilo. Aquí, c4 le quitó a las blancas la preocupación por d4.'],
      },
    ],
  },
  {
    id: 'maroczy-erizo', area, titulo: 'Espacio contra paciencia', antes: 'estructuras-tipicas',
    resumen: 'La atadura de Maróczy y el erizo: apretar sin precipitarse y esperar sin ahogarse.',
    capitulos: [
      {
        titulo: 'La atadura', vale: 'igual', acaba: 'mejor-blancas',
        texto: ['Con peones en c4 y e4 controlas d5 y le quitas al rival su avance liberador. Lleva el nombre del maestro húngaro Géza Maróczy.'],
        linea: 'e4 c5 >Cf3 Cc6 >d4 cxd4 >Cxd4 g6 >c4 {La atadura. Ningún peón negro podrá avanzar a d5 con comodidad.} Ag7 >Ae3 Cf6 >Cc3 O-O >Ae2 d6 >O-O Ad7 >Dd2 Cxd4 {Las negras cambian piezas porque les falta espacio.} >Axd4 Ac6 >f3 {Asegura e4 para siempre.} a5 >b3 Cd7 >Ae3 {Evita el cambio de alfiles: el que tiene más espacio conserva piezas.} Cc5 >Tab1 {Prepara a3 y b4 para echar al caballo.}',
        cierre: ['Más espacio: evita cambios. Menos espacio: búscalos.'],
      },
      {
        titulo: 'El erizo', bando: 'black', vale: 'igual', acaba: 'igual',
        texto: ['Tus peones en a6, b6, d6 y e6 forman púas: nadie puede acercarse sin pincharse. Esperas el momento de b5 o d5.'],
        linea: 'c4 >c5 Cf3 >Cf6 g3 >b6 Ag2 >Ab7 O-O >e6 Cc3 >Ae7 d4 >cxd4 Dxd4 >d6 Td1 >a6 {Quita b5 al caballo.} b3 >Cbd7 e4 >Dc7 Ae3 >O-O Ce1 >Tac8 {La torre se enfrenta al peón de c4.} Tac1 Db8 {La dama se esconde y apunta desde lejos. Es una maniobra típica.} f3 >Tfd8',
        cierre: ['Tu posición parece pasiva y no lo es: el día que juegues d5, todas tus piezas quedarán bien puestas.'],
      },
    ],
  },
  {
    id: 'hueco-en-d5', area, titulo: 'El hueco de d5', antes: 'casillas-debiles',
    resumen: 'En muchas sicilianas las negras dejan una casilla sin peones que la cuiden. Cómo ocuparla para siempre.',
    capitulos: [
      {
        titulo: 'Cambiar a los que cuidan la casilla', vale: 'igual', acaba: 'igual',
        texto: ['Las negras avanzan e5 y dejan d5 sin defensa de peones. Aún la cuidan el caballo de f6 y el alfil de e6. Elimínalos y tu caballo será el dueño.'],
        linea: 'e4 c5 >Cf3 d6 >d4 cxd4 >Cxd4 Cf6 >Cc3 a6 >Ae2 e5 {Gana espacio y crea el hueco.} >Cb3 Ae7 >Ag5 {Quiere quitar al caballo que cuida d5.} Ae6 >Axf6 Axf6 >Dd3 {Apoya la llegada del caballo.} Cc6 >Cd5 {Ocupada. Las negras tienen la pareja de alfiles como compensación, así que la posición está equilibrada.}',
      },
      {
        titulo: 'La casilla ya es tuya', fen: 'r2q1rk1/1p2bppp/p1npbn2/4p3/4P3/1NN1BP2/PPPQB1PP/R4RK1 w - - 0 1', acaba: 'mejor-blancas',
        texto: ['Una versión mejor para ti: tienes tus alfiles y el rival todavía no logra d5.'],
        linea: '{?No esperes a que el rival avance d5.} >Cd5 {Si alguien toma, tu peón retoma y gana espacio con ataque al caballo de c6.} a5 >Ab6 {Gana tiempo con la dama antes de cambiar.} Dc8 >Cxe7+ Cxe7 >Dxd6 {El peón que quedó atrasado cae.}',
      },
    ],
  },
] satisfies Estudio[];
