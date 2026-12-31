import type { Estudio } from '../formato.ts';

const ataque = 'Ataque y cálculo' as const;
const estrategia = 'Estrategia' as const;
export default [
  {
    id: 'regalo-griego', area: ataque, titulo: 'El regalo griego', antes: 'ataque-rey',
    resumen: 'Alfil por peón en h7: cuándo gana, cuándo no, y cómo saberlo sin adivinar.',
    capitulos: [
      {
        titulo: 'Cuando funciona', vale: 'igual', acaba: 'gana-blancas',
        texto: ['La pregunta de siempre: ¿tengo caballo a g5 con jaque, dama a h5 y ningún defensor que llegue a h7?'],
        linea: 'e4 e6 d4 d5 Cc3 Cf6 >e5 {Echa al único defensor de h7.} Cfd7 >Cf3 Ae7 h4 {Un peón que apoya g5. Todavía no se ve para qué.} c5 >Ad3 O-O? {Enroca justo hacia el ataque.} >Axh7+! Rxh7 >Cg5+ Rg8 (Axg5 hxg5+ Rg8 Dh5) >Dh5! Axg5 >hxg5 f5 {Le da aire al rey.} {?Ciérrale la puerta.} >g6 {El mate en h8 solo se puede retrasar.}',
      },
      {
        titulo: 'Cuando no funciona', vale: 'igual', acaba: 'mejor-negras',
        texto: ['La misma idea con una pieza distinta. Entregar el alfil aquí es un error. Busca qué casilla quedó libre junto al rey negro.'],
        linea: 'd4 d5 >Cf3 Cf6 >e3 e6 >Ad3 c5 >c3 Cc6 >Cbd2 Ad6 >O-O O-O >dxc5 {Prepara e4.} Axc5 >e4 Dc7 >De2 Td8 >e5 Cd7 {Todo se parece al ejemplo anterior: el caballo se fue de f6. Pero la torre negra también se fue de f8, y esa casilla quedó libre.} Axh7+? {La tentación.} Rxh7 Cg5+ Rg8 {Si la dama va a h5, el caballo negro vuelve a f8 y cuida h7. No hay mate y las blancas dieron un alfil por un peón.} ',
        cierre: ['Antes de sacrificar, juega en tu cabeza las tres respuestas: el rey a g8, el rey a g6 y el rey a h6. Las tres tienen que ganar.'],
      },
    ],
  },
  {
    id: 'enroques-opuestos', area: ataque, titulo: 'Enroques opuestos', antes: 'ataque-rey',
    resumen: 'Cuando los reyes están en lados distintos, los peones son la caballería.',
    capitulos: [
      {
        titulo: 'Golpear en el centro primero', bando: 'black', fen: 'r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R b - - 2 9', acaba: 'igual',
        texto: ['El blanco enrocó largo y va a lanzar sus peones de la derecha. Un principio antiguo dice que a un ataque por el flanco se le responde en el centro. Compruébalo.'],
        linea: '{?El blanco gastó turnos en su ataque y el centro está sin cerrar.} >d5 {Entrega un peón por un momento.} exd5 >Cxd5 Cxc6 >bxc6 {Se abre la columna b, que apunta al rey blanco.} Ad4 {Cambia al alfil más peligroso.} >Axd4 Dxd4 >Db6 {Ofrece damas. Con el rey blanco expuesto, al blanco le conviene aceptar.}',
        cierre: ['Regla de la carrera: primero lo forzado, luego lo que amenaza, y solo al final lo que prepara.'],
      },
    ],
  },
  {
    id: 'ataque-a-f7', area: ataque, titulo: 'El golpe en f7', antes: 'castigar',
    resumen: 'La casilla más débil del enroque sin hacer y cómo se aprovecha con cuatro piezas.',
    capitulos: [
      {
        titulo: 'Alfil, caballo y dama', bando: 'white', vale: 'igual', acaba: 'mejor-blancas',
        texto: ['Las negras se confían en la defensa de los dos caballos. Cuatro piezas blancas se suman contra un solo punto.'],
        linea: 'e4 e5 Cf3 Cc6 Ac4 Cf6 Cg5 Cxe4? {Ignora la amenaza y cuenta con un truco: si el caballo toma en f7, la dama negra da problemas desde h4.} {?¿Con qué pieza tomas en f7, o cuál quitas primero?} >Axf7+ {Con el alfil. El rey pierde el enroque.} Re7 >d3 {Echa al caballo sin apuro.} Cf6 >Ab3 {Un peón de más y el rey negro en el centro.}',
      },
    ],
  },
  {
    id: 'bateria-y-primera-fila', area: ataque, titulo: 'Baterías y casillas débiles', antes: 'combinacion',
    resumen: 'Poner dos piezas en la misma línea y hacer que la de atrás decida.',
    capitulos: [
      {
        titulo: 'La batería hacia h7', fen: 'r4rk1/ppq2ppp/2nbpn2/8/3P4/P1NQB3/1PB2PPP/3RR1K1 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Dama delante y alfil detrás apuntan a h7. Un solo caballo lo defiende. Posición preparada para practicar la idea.'],
        linea: '{?Un solo defensor sostiene h7.} >Ag5! {Va por el defensor. Se amenaza tomar en f6 y luego en h7.} Axh2+ {Las negras buscan contrajuego.} >Rf1 {Mejor que a h1: la columna h no quedará expuesta.} Tfd8 >Axf6 gxf6 >Dxh7+ Rf8 >d5 {Abre la última línea. Atacar es sumar piezas, no solo dar jaques.}',
      },
    ],
  },
  {
    id: 'torres-septima', area: estrategia, titulo: 'Dos torres en la séptima', antes: 'columnas-abiertas',
    resumen: 'Por qué dos torres en la fila de los peones rivales suelen valer una partida.',
    capitulos: [
      {
        titulo: 'Entrar juntas', fen: '5rk1/R4ppp/8/8/8/7P/5PP1/1R4K1 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Una torre en la séptima ataca peones y encierra al rey. Con dos, los peones empiezan a caer solos.'],
        linea: '{?Falta tu otra torre.} >Tbb7 {Las dos juntas.} g6 >h4 {Fija los peones y prepara h5.} Rg7 >Rh2 h6 >h5 {Rompe la cadena que protege a f7.} gxh5 >Rg3 {El rey se suma.} Rg6 >f4 Td8 >Txf7',
        cierre: ['Orden: torres a la séptima, peones que quitan apoyo, rey al final.'],
      },
    ],
  },
  {
    id: 'mayoria-lejana', area: estrategia, titulo: 'La mayoría de peones', antes: 'crear-plan',
    resumen: 'Cómo convertir más peones de un lado en un peón libre, y por qué lejos es mejor.',
    capitulos: [
      {
        titulo: 'El candidato va primero', fen: '6k1/5ppp/8/8/8/8/PPP2PPP/6K1 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Tres peones contra ninguno en el flanco de dama. El rey negro tiene que ir hasta allá, y en ese momento abandona a sus peones.'],
        linea: '{?El rey negro está lejos. ¿Quién corre?} >a4 h5 >a5 {El rey no alcanza: cuenta las casillas.} Rh7 >a6 g6 >a7',
        cierre: ['Un peón libre lejano gana de dos formas: corona, o distrae al rey mientras el tuyo se come el otro lado.'],
      },
      {
        titulo: 'La mayoría del flanco de rey', fen: '6k1/p4pp1/1p2n2p/8/1P6/P3B1P1/5P1P/6K1 w - - 0 1', acaba: 'mejor-blancas',
        texto: ['Alfil contra caballo con peones en los dos lados: el alfil llega de un flanco al otro en un turno. Primero se acerca el rey.'],
        linea: '>Rf1 {Al centro, sin adelantar peones todavía.} Rf8 >Re2 Re7 >Rd3 h5 >Rc4 {El rey ocupa las casillas que el alfil no cubre: las claras.} Rd6 >f3 {Le quita al caballo la entrada por g4.} g6 >h4 Rd7 >a4',
      },
    ],
  },
  {
    id: 'alfil-malo', area: estrategia, titulo: 'El alfil malo', antes: 'alfil-o-caballo',
    resumen: 'Un alfil encerrado por sus propios peones, y cómo enfrentarlo con un caballo.',
    capitulos: [
      {
        titulo: 'No basta con verlo', fen: '4k3/pp1b1p1p/4p1p1/3pP3/1P1N1P2/P7/6PP/4K3 w - - 0 1', acaba: 'igual', vale: 'igual',
        texto: ['Los peones negros están en casillas claras, igual que su alfil. Tu caballo está perfecto en d4. Se siente ganado, pero Stockfish dice que las negras aguantan.', 'La lección es doble: cómo mejorar y por qué una sola debilidad muchas veces no alcanza.'],
        linea: '{?¿Qué pieza tuya todavía no participa?} >Rd2 {El rey va a las casillas oscuras del centro.} Aa4 {El alfil sale de su cadena. Afuera ya no es tan malo.} >g4 {Gana espacio y prepara abrir otro frente.} a6 >Cf3 h6 >Cd4 {El caballo obligó a debilitar un peón y volvió a casa.} Rd7 >h4 {La segunda debilidad se busca en el otro lado.}',
        cierre: ['El principio de las dos debilidades: el rival puede defender una. Para ganar, casi siempre hay que crearle otra lejos de la primera.'],
      },
    ],
  },
  {
    id: 'liberarse-con-cambios', area: estrategia, titulo: 'Liberar una posición apretada', antes: 'cambios-estrategicos',
    resumen: 'El método de Capablanca: dos cambios y una ruptura para resolver un mal alfil.',
    capitulos: [
      {
        titulo: 'Cambiar, cambiar y romper', bando: 'black', vale: 'igual', acaba: 'igual',
        texto: ['En el gambito de dama tu alfil de c8 está encerrado y te falta espacio. Capablanca resolvía el problema siempre igual.'],
        linea: 'd4 d5 c4 >e6 Cc3 >Cf6 Ag5 >Ae7 e3 >O-O Cf3 >Cbd7 Tc1 >c6 Ad3 >dxc4 {Espera a que el alfil se mueva para que gaste otro turno.} Axc4 >Cd5 {Ofrece dos cambios.} Axe7 >Dxe7 O-O >Cxc3 Txc3 >e5 {La ruptura: el alfil de c8 vuelve a tener diagonal.}',
        cierre: ['Orden que te llevas: cambia piezas cuando te falte espacio y rompe en el centro cuando ya no puedan castigarte.'],
      },
    ],
  },
  {
    id: 'sacrificio-de-calidad', area: estrategia, titulo: 'La torre por el caballo', antes: 'compensacion',
    resumen: 'El sacrificio en c3 de la siciliana: medir lo que se gana cuando se entrega material.',
    capitulos: [
      {
        titulo: 'Abrir el enroque largo', bando: 'black', fen: '2r2rk1/pp1bppbp/3p1np1/q7/3NP3/2N1BP2/PPPQ2PP/2KR3R b - - 0 1', acaba: 'mejor-negras',
        texto: ['Un caballo en c3 sostiene todo el enroque blanco. Hay varias maneras de quitarlo. Dos se pueden probar aquí: primero la más fuerte.'],
        linea: '{?Tu peón de b puede ganar un turno.} >b5 {Amenaza b4 y echar al caballo.} a3 {?El caballo sigue ahí. Suma piezas a la columna c.} >Tc4 {Prepara doblar torres y deja abierta la idea de entregar una en c3.} Ccxb5 >Da6 {Un peón a cambio de columnas abiertas contra el rey.} Cc3 >Tfc8',
        cierre: ['Antes de entregar la calidad, cuenta tres cosas: peones que recibes, piezas rivales que quedan sin juego y qué tan expuesto queda su rey.'],
      },
    ],
  },
] satisfies Estudio[];
