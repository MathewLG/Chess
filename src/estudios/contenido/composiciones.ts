import type { Estudio } from '../formato.ts';

const area = 'Composiciones' as const;
export default [
  {
    id: 'saavedra', area, titulo: 'La jugada de Saavedra', antes: 'finales-torre',
    resumen: 'La composición más famosa del ajedrez: ganar coronando lo que nadie corona.',
    capitulos: [
      {
        titulo: 'Bajar la escalera', fen: '8/8/1KP5/3r4/8/8/8/k7 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['En 1895 un periódico de Glasgow publicó esta posición diciendo que era empate. Fernando Saavedra, un sacerdote español que casi no publicó nada más, encontró que se gana.', 'Tu rey solo tiene que huir de los jaques sin permitir que la torre llegue a la columna c.'],
        linea: '{?El peón avanza. Después, cuidado con cada casilla del rey.} >c7 Td6+ >Rb5 {Ni a la columna c, porque la torre se pondría detrás del peón, ni a la a.} (Rc5 Td1 {La torre llega a c1 y detiene al peón.}) Td5+ >Rb4 Td4+ >Rb3 Td3+ >Rc2 {Ya no hay jaques y el peón va a coronar.} Td4 {El último recurso, y es brillante. Si coronas dama, la torre da jaque en c4, la tomas y las negras quedan ahogadas.} {?¿Qué pieza coronas?} >c8=T {Torre. Ya no hay ahogado y amenazas mate en a8.} (c8=D? Tc4+ Dxc4 {Ahogado: empate.}) Ta4 {La única defensa.} >Rb3 {Ataca la torre y amenaza mate en c1. No puede cuidar las dos cosas.}',
        cierre: ['Coronar otra pieza casi siempre es por esto: evitar el ahogado o dar un jaque de caballo.'],
      },
      {
        titulo: 'La escalera de Lasker', fen: '2K5/2P5/7R/k7/8/8/2r4p/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Emanuel Lasker usó este mecanismo hacia 1890. Tu peón no puede coronar porque la torre negra lo vigila, y tu torre tiene que cuidar el peón de h2.', 'La solución es empujar al rey negro hacia abajo, un escalón a la vez, hasta que quede en la misma fila que su torre y su peón.'],
        linea: '>Rb7 {Amenaza coronar.} Tb2+ >Ra7 Tc2 {La torre regresa a vigilar el peón.} >Th5+ {Primer escalón: el rey negro tiene que bajar.} Ra4 >Rb7 Tb2+ >Ra6 Tc2 >Th4+ Ra3 >Rb6 Tb2+ >Ra5 Tc2 {?El rey negro ya casi está en la fila de su torre.} >Th3+ {Último escalón.} Rb2 >Txh2 {La torre negra está clavada contra su rey: si se queda, la tomas; si te captura, deja de vigilar tu peón.} Txh2 >c8=D',
        cierre: ['Una idea sencilla repetida tres veces. Muchos finales difíciles se resuelven encontrando el mecanismo, no calculando veinte jugadas.'],
      },
    ],
  },
  {
    id: 'mates-de-composicion', area, titulo: 'Pequeñas joyas', antes: 'sacrificio',
    resumen: 'Tres posiciones cortas donde la primera jugada parece imposible.',
    capitulos: [
      {
        titulo: 'El problema de Morphy', fen: 'kbK5/pp6/1P6/8/8/8/8/R7 w - - 0 1', acaba: 'mate',
        texto: ['Se atribuye a Paul Morphy, que lo habría compuesto de niño. Das mate en dos jugadas.', 'El rey negro no puede moverse. Solo hay que abrir una puerta.'],
        linea: '{?No hay jaque que sirva.} >Ta6 {Regala la torre en la casilla más incómoda. Si el alfil se mueve, tomas en a7.} bxa6 >b7#',
      },
      {
        titulo: 'La coz de Lucena', fen: '5r1k/5Npp/8/8/8/1Q6/8/6K1 b - - 0 1', bando: 'white', acaba: 'mate',
        texto: ['Un mate que ya aparece en el libro de Lucena, de 1497. El caballo da mate solo porque las piezas negras ahogan a su propio rey.'],
        linea: 'Rg8 {Venía de un jaque.} >Ch6+ {Jaque doble: del caballo y de la dama.} Rh8 >Dg8+ {La dama se entrega para tapar la última salida.} Txg8 >Cf7#',
      },
      {
        titulo: 'Atraer al rey', fen: 'rn3r2/pbppq1p1/1p2pN2/8/3P2NP/6P1/PPP1BP1R/R3K1k1 w Q - 5 18', acaba: 'mate',
        texto: ['No es composición: pasó en Londres en 1912, en una partida amistosa entre Edward Lasker y George Thomas. El rey negro cruzó todo el tablero.', 'Es turno de las blancas y hay más de una manera de terminar. Encuentra la más elegante, o cualquiera que dé mate.'],
        linea: '>O-O-O# {Enrocar para dar mate.}',
        cierre: ['La partida completa está entre las comentadas.'],
      },
    ],
  },
] satisfies Estudio[];
