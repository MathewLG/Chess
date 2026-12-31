import type { Estudio } from '../formato.ts';

const area = 'Finales' as const;
export default [
  {
    id: 'torre-y-peon-libre', area, titulo: 'Torre y peón libre', antes: 'finales-torre',
    resumen: 'La torre va detrás del peón, el rey corta el paso y un jaque a tiempo decide la coronación.',
    capitulos: [
      {
        titulo: 'La torre detrás del peón', fen: '8/5pkp/1r4p1/8/P7/6P1/5PKP/R7 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Tu torre está detrás del peón libre. Cada paso del peón le da más espacio a tu torre y le quita espacio a la del rival.', 'Por eso se dice que la torre va detrás del peón, del tuyo y del rival.'],
        linea: '>a5 {Empuja hasta que la torre negra tenga que bloquear.} Ta6 {Bloqueó, y ahora no puede hacer nada más.} >Rf3 {Entra la otra pieza: el rey.} Rf6 >Re4 Re6 >f4 {Tu rey y tus peones ganan espacio. El rival solo puede esperar.} Rd6 >Rd4 {Quien tenga que moverse, pierde terreno.}',
        cierre: ['Una pieza activa contra una que solo bloquea: esa diferencia vale tanto como otro peón.'],
      },
      {
        titulo: 'El jaque que desvía', fen: 'R7/P7/5k2/8/8/8/r7/6K1 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['El peón está a un paso, pero tu propia torre le tapa la casilla. Si el rey negro estuviera en g7 o h7, sería empate.', 'No está ahí.'],
        linea: '{?Solo hay una manera de ganar.} >Tf8+! {La torre sale con jaque, así que el rival no puede tomar el peón.} Re7 a8=D Txa8 Txa8',
        cierre: ['Por eso quien defiende este final deja su rey en g7 o h7. En cualquier otra casilla lo alcanza un jaque.'],
      },
      {
        titulo: 'Un segundo peón abre el refugio', fen: 'R7/P5k1/8/5P2/8/6K1/r7/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Ahora el rey negro sí está en g7. Con el peón de a7 solo no se gana. Pero tienes otro.'],
        linea: '{?Saca al rey de su refugio.} >f6+ {Si toma, su rey queda en la fila f.} Rxf6 >Tf8+ {El mismo jaque del capítulo anterior.} Rg7 a8=D',
      },
      {
        titulo: 'Cambiar para ganar', fen: '8/5pkp/6p1/8/P7/6P1/r4PKP/R7 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['La torre negra se metió delante de tu peón. Antes de defenderlo, mira qué queda si las torres desaparecen.'],
        linea: '>Txa2 {Captura sin más. Siempre revisa lo que está sin defensa antes de planear.} Rf6 >a5',
      },
    ],
  },
  {
    id: 'cortar-al-rey', area, titulo: 'Cortar al rey con la torre', antes: 'finales-torre',
    resumen: 'Una torre que encierra al rey rival a varias columnas de distancia vale una victoria.',
    capitulos: [
      {
        titulo: 'Dos columnas de distancia', fen: '3r4/8/6k1/8/2KP4/8/8/5R2 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['El rey negro quiere llegar delante de tu peón y no puede: tu torre controla toda la columna f. Así ganas el tiempo que necesitas para construir la posición de Lucena.'],
        linea: '>Rc5 {El rey acompaña al peón, siempre a su lado.} Tc8+ >Rb5 {Se acerca a la torre que da jaques.} Td8 >Td1 {Cuando el corte ya cumplió, la torre protege.} Rf7 >Rc6 Re7 >Te1+ {Vuelve a cortar, ahora con jaque. El rey negro se aleja todavía más.} Rf7 >d5 {Ya no se puede detener.}',
      },
      {
        titulo: 'Defender de frente', fen: '3r4/8/4k3/8/3P4/2K5/8/4R3 b - - 0 1', bando: 'black', vale: 'tablas', acaba: 'tablas',
        texto: ['Cuando el peón todavía no pasa de la cuarta fila, hay una defensa que salva: la torre lo espera de frente, desde la última fila, y da jaques.', 'Tu rey está cerca. Defiendes con las negras.'],
        linea: '>Rd5 {El rey se pone delante del peón.} Td1 >Tc8+ {Los jaques de frente alejan al rey blanco.} Rd3 >Ta8 {Amenaza dar jaque de lado. Las blancas no avanzan.} Te1 >Ta3+',
        cierre: ['De frente contra peones poco avanzados; Philidor contra peones a mitad de camino; pasivo solo en la orilla.'],
      },
      {
        titulo: 'El lado corto', fen: '4k3/R7/4K3/4P3/8/8/8/4r3 b - - 0 1', bando: 'black', vale: 'tablas', acaba: 'tablas',
        texto: ['Perdiste la posición de Philidor y el rey blanco ya está delante de su peón. Todavía hay salvación, pero hay que elegir bien hacia dónde va tu rey.', 'El peón divide el tablero en un lado corto, con tres columnas, y uno largo, con cuatro. Tu rey va al corto para que tu torre tenga espacio en el largo.'],
        linea: '{?¿Hacia dónde va el rey?} >Rf8 {Al lado corto.} Ta8+ >Rg7 Te8 {Protege el peón para liberar a su rey.} >Ta1 {La torre se va lejos, para dar jaques desde el lado largo.} Td8 >Te1 {Y de vuelta a molestar al peón.} Rd6 >Rf7',
        cierre: ['Rey al lado corto, torre al lado largo: la torre necesita al menos tres columnas de distancia para que sus jaques funcionen.'],
      },
    ],
  },
  {
    id: 'torre-contra-pieza', area, titulo: 'Torre contra alfil y contra caballo', antes: 'finales-menores',
    resumen: 'Dónde se salva el que tiene la pieza menor y dónde pierde.',
    capitulos: [
      {
        titulo: 'Contra el alfil: el rincón seguro', fen: '7k/8/5K2/8/8/3b4/8/4R3 b - - 0 1', bando: 'black', vale: 'tablas', acaba: 'tablas',
        texto: ['Sin peones, torre contra alfil es empate si el que defiende va a la esquina correcta: la de color contrario al de su alfil.', 'Tu alfil va por casillas claras, así que h8, que es oscura, es la buena.'],
        linea: '>Ac4 {El alfil controla g8, para taparse ahí.} Th1+ >Rg8 {Junto a la esquina, con el alfil cuidando las casillas de al lado.} Tg1+ >Rh7 {Vuelve al borde. No hay jaque que lo saque de aquí.} Tg7+ >Rh8 {Si la torre se queda, el rey está ahogado o la captura. Es empate.}',
      },
      {
        titulo: 'Contra el alfil: el rincón malo', fen: '7k/8/6K1/8/3R4/8/3b4/8 b - - 0 1', bando: 'white', vale: 'gana-blancas', acaba: 'mate',
        texto: ['Ahora el alfil va por casillas oscuras, el mismo color de la esquina h8. No hay ahogado que lo salve.'],
        linea: 'Aa5 {Vigila d8.} >Tc4 {Amenaza c8 y ya no hay con qué tapar las dos entradas.} Ad8 >Tc8 {El alfil queda clavado en la última fila.} Rg8 >Txd8#',
      },
      {
        titulo: 'Contra el caballo: no lo dejes solo', fen: '6kn/8/5K2/8/8/8/8/R7 w - - 0 1', vale: 'gana-blancas', acaba: 'mate',
        texto: ['El caballo se defiende bien junto a su rey en el centro de la orilla. En la esquina, no: ahí casi no tiene saltos.'],
        linea: '>Ta4 {Una jugada de espera. Cualquier movimiento negro empeora las cosas.} Rh7 >Tg4 {Encierra al rey. El caballo no puede salir sin perderse.} Cf7 >Rxf7 Rh6 >Rf6 Rh7 >Th4+ Rg8 >Th5 {Otra espera.} Rf8 >Th8#',
      },
    ],
  },
  {
    id: 'dama-contra-peon', area, titulo: 'Dama contra peón', antes: 'mate-dama',
    resumen: 'Cómo detener un peón a punto de coronar y las dos columnas donde no se puede.',
    capitulos: [
      {
        titulo: 'La escalera de jaques', fen: '8/8/1K6/8/8/8/3pk3/7Q w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['El peón está a un paso de coronar y tu rey está lejos. La dama sola no puede ganar, pero puede obligar al rey negro a taparle el camino a su peón.', 'Cada vez que eso pasa, tu rey gana un turno para acercarse.'],
        linea: '>De4+ Rf2 >Dd3 {Ataca el peón desde atrás.} Re1 >De3+ {El rey tiene que ponerse delante del peón o soltarlo.} Rd1 {Se tapó solo.} {?Este es el turno que buscabas.} >Rc5 {El rey se acerca un paso. Se repite hasta que llega.} Rc2 >De2 Rc1 >Dc4+ Rb2 >Dd3 Rc1 >Dc3+ Rd1 >Rd4 {Otro paso más.}',
        cierre: ['Con el peón en las columnas b, d, e o g se gana siempre así.'],
      },
      {
        titulo: 'El peón de la orilla se salva', fen: '8/8/8/8/8/8/pk6/3Q3K w - - 0 1', bando: 'black', vale: 'tablas', acaba: 'tablas',
        texto: ['Con el peón en la orilla, el rey se mete en la esquina y queda ahogado. La dama no tiene tiempo de acercar a su rey.', 'Defiendes con las negras.'],
        linea: 'Dd2+ >Rb1 Db4+ >Rc2 Da3 >Rb1 Db3+ >Ra1 {En la esquina. Si las blancas esperan un turno, no tienes jugadas y es empate.} Dc3+ >Rb1',
      },
      {
        titulo: 'Con el rey cerca sí se gana', fen: '8/8/8/8/1K6/8/pk6/7Q w - - 0 1', vale: 'gana-blancas', acaba: 'mate',
        texto: ['El mismo peón, pero tu rey está a dos pasos. Ahora puedes dejar que corone: cuando lo haga, ya será mate.'],
        linea: '>Dh2+ Rb1 >Rb3 {Deja coronar.} a1=D {Tiene una dama y le toca a ti.} >Dc2#',
        cierre: ['Antes de dar jaques sin plan, mide a qué distancia está tu rey. Eso decide el resultado.'],
      },
    ],
  },
  {
    id: 'dama-contra-torre', area, titulo: 'Dama contra torre', antes: 'mate-dama',
    resumen: 'La posición de Philidor: pasar el turno para que la torre tenga que alejarse de su rey.',
    capitulos: [
      {
        titulo: 'Que le toque al rival', fen: '1k6/1r6/2K5/Q7/8/8/8/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Si le tocara al rival, su torre tendría que alejarse del rey y se perdería. Pero te toca a ti.', 'Con tres jaques en triángulo la dama regresa a la misma casilla y el turno ya cambió.'],
        linea: '{?Vuelve a esta misma posición con el turno del rival.} >De5+ Ra7 >Da1+ Rb8 >Da5 {La misma posición, y ahora mueve él. Toda jugada pierde algo.}',
      },
      {
        titulo: 'Cazar la torre', fen: '1k6/1r6/2K5/Q7/8/8/8/8 b - - 0 1', bando: 'white', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['La torre se va lejos. Dale jaques hasta que uno ataque al mismo tiempo al rey y a la torre.'],
        linea: 'Tb1 >Dd8+ {El primer jaque decide hacia dónde corre el rey.} Ra7 >Dd4+ Ra8 >Dh8+ Ra7 >Dh7+ {Jaque y torre a la vez.} Rb8 >Dxb1+',
        cierre: ['Contra una torre alejada, busca el jaque desde una casilla que también la mire en línea recta o en diagonal.'],
      },
    ],
  },
  {
    id: 'finales-de-damas', area, titulo: 'Finales de damas', antes: 'convertir',
    resumen: 'El peón más avanzado vale más que el número de peones, y el jaque continuo salva.',
    capitulos: [
      {
        titulo: 'La dama en el centro', fen: '6k1/5p1p/6p1/1P6/3Q4/6P1/q4P1P/6K1 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Tienes un peón libre y la dama en el centro. Desde ahí protege al rey de los jaques y ayuda al peón.'],
        linea: '>Dd8+ Rg7 >Dd4+ {Primero comprueba que tienes el jaque continuo a la mano. Eso te da tranquilidad.} Rg8 >b6 {El peón avanza protegido por la dama.} Db1+ >Rg2 Db5 >Dd8+ Rg7 >Dd4+ Rg8 {La dama cuida al peón y a su rey desde la misma casilla. Cuando el rival se quede sin jaques, el peón avanza.}',
      },
      {
        titulo: 'Coronar tapándose', fen: '7K/6P1/8/8/3Q4/8/7k/4q3 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Tu peón está a un paso y el rey negro anda lejos. El peligro son los jaques: busca un jaque tuyo que cambie las damas.'],
        linea: '>Df4+ {El rey no puede quedarse en la misma línea que su dama.} Rg2 >g8=D+ {Ya tienes dos.} Rh1 >Dh7+',
      },
    ],
  },
  {
    id: 'fortalezas', area, titulo: 'Fortalezas', antes: 'defensa-dificil',
    resumen: 'Posiciones donde el que tiene menos no pierde, porque el rival no puede entrar.',
    capitulos: [
      {
        titulo: 'Torre y peón contra dama', fen: '1k6/1p6/2r5/3K4/8/8/8/5Q2 b - - 0 1', bando: 'black', vale: 'tablas', acaba: 'tablas',
        texto: ['La dama vale casi el doble que la torre. Pero aquí la torre va y viene entre c6 y a6, siempre protegida por el peón, y el rey se queda pegado a él.', 'Mientras mantengas ese muro, las blancas no pueden acercarse.'],
        linea: '>Ra7 {Espera. No hagas nada activo.} Da1+ >Ta6 {La torre se tapa protegida.} Dd4+ >Rb8 {El rey nunca se aleja del peón.} De5+ >Ra7 De3+ >Rb8 {Puedes hacer esto hasta que se cansen.}',
        cierre: ['En posiciones perdidas, antes de rendirte busca un muro: piezas que se protegen entre sí y casillas por donde nadie puede entrar.'],
      },
      {
        titulo: 'El peón que no corona', fen: '6k1/6P1/6K1/8/8/8/8/2b3B1 b - - 0 1', bando: 'black', vale: 'tablas', acaba: 'tablas',
        texto: ['Alfiles de distinto color y un peón a un paso de coronar. Tu alfil controla g7 y tu rey ocupa g8: nada más hace falta.'],
        linea: '>Ab2 {Apunta al peón y no lo suelta.} Ac5 >Ac3 {Ida y vuelta por la misma diagonal.} Rf5 >Axg7',
      },
    ],
  },
] satisfies Estudio[];
