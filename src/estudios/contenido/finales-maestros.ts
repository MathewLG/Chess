import type { Estudio } from '../formato.ts';

const area = 'Finales' as const;
export default [
  {
    id: 'torre-alfil-contra-torre', area, titulo: 'Torre y alfil contra torre', antes: 'finales-torre',
    resumen: 'Sin peones, un final que se juega durante horas: cómo se gana y cómo se defiende.',
    capitulos: [
      {
        titulo: 'La posición de Philidor', fen: '3k4/4r3/3K4/3B4/8/8/8/5R2 w - - 0 1', vale: 'gana-blancas', acaba: 'mate',
        texto: ['Philidor explicó esta victoria en 1749. Los reyes están frente a frente y el alfil tapa los jaques en la columna de tu rey.', 'La idea se repite: amenazas mate de un lado, la torre negra llega a taparlo, y entonces amenazas del otro. Cada vez, la torre negra tiene una casilla menos.'],
        linea: '>Tf8+ Te8 >Tf7 {Amenaza mate del otro lado. La torre negra tiene que salir.} Te2 >Th7 {Un turno de espera. La torre negra tiene que irse a una fila peor.} Te1 Tb7 {Ahora amenaza mate en b8.} Tc1 {Lo mejor: puede tapar en c8.} {?El alfil puede quitarle esa columna con ganancia de tiempo.} >Ab3 {Ahora la torre no puede dar jaque desde la columna d.} Tc3 {La mejor defensa: ataca al alfil.} >Ae6 Td3+ >Ad5 Tc3 {Ya está en la tercera fila, justo donde le estorba el alfil.} >Td7+ Rc8 >Th7 {Amenaza mate en h8.} Rb8 >Tb7+ Rc8 >Tb4 {Amenaza jaque de alfil en e6.} Rd8 {?La torre negra defiende sola. ¿Cómo la desconectas?} >Ac4 {Le tapa la columna c. El mate en b8 ya no se puede impedir.} Rc8 >Ae6+ Rd8 >Tb8+ Tc8 >Txc8#',
        cierre: ['No hace falta memorizar cada jugada. Recuerda el método: amenaza de un lado, espera, amenaza del otro, y usa el alfil para cortar a la torre.'],
      },
      {
        titulo: 'La defensa de Cochrane', fen: '4k3/R7/8/4K3/4B3/8/8/4r3 b - - 0 1', vale: 'tablas', acaba: 'tablas',
        texto: ['Ahora defiendes. Tu torre clava al alfil contra su propio rey desde atrás. Mientras dure la clavada, el blanco no avanza.', 'John Cochrane la usó en el siglo XIX. Cuando el rey blanco sale de la columna por un lado, tu rey se va por el otro.'],
        linea: '>Te2 {Esperar en la columna. La clavada sigue.} Rf5 {El rey blanco sale hacia la derecha.} {?¿Hacia dónde va el tuyo?} >Rd8 {Al lado contrario. Si fueras al mismo lado, te quedarías encerrado.} Th7 >Te3 {La torre sigue atacando al alfil.} Tb7 >Te2 Re5 {Regresa a la columna.} >Re8 {Y el tuyo también, enfrente. Se repite la misma posición: empate.}',
        cierre: ['Con 50 jugadas de cada bando sin captura ni avance de peón, cualquiera puede reclamar tablas. Esa es la meta del que defiende.'],
      },
    ],
  },
  {
    id: 'rey-delante-del-peon', area, titulo: 'El rey atorado en el rincón', antes: 'finales-torre',
    resumen: 'Torre y peón de la orilla, con tu rey delante: una columna de distancia decide si se gana.',
    capitulos: [
      {
        titulo: 'Con el rey negro lejos', fen: 'K7/P3k3/8/8/8/8/1r6/7R w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Tu rey tapa a tu propio peón y la torre negra no lo deja salir. Primero hay que echar a esa torre de su columna.', 'Después tu rey sale y busca un lugar sin jaques. Es más difícil de lo que parece.'],
        linea: '>Th8 {Va a b8 para abrirle la puerta al rey.} Rd6 >Tb8 Ta2 >Rb7 Tb2+ >Rc8 {Hacia el centro, no de regreso.} Tc2+ >Rd8 Th2 {Amenaza mate en h8.} {?Gana un turno con un jaque.} >Tb6+ Rc5 {Ataca a la torre.} >Tc6+ {Si el rey la captura, el peón corona con jaque.} Rb5 >Tc8 Th8+ >Rc7 Th7+ >Rb8 {Ya no hay jaques. El peón corona.}',
      },
      {
        titulo: 'Con el rey negro cerca', fen: 'K7/P2k4/8/8/8/8/1r6/7R w - - 0 1', bando: 'black', vale: 'tablas', acaba: 'tablas',
        texto: ['La misma posición con tu rey una columna más cerca. Ahora defiendes con negras y no se puede ganar.', 'Tu rey se queda entre c7 y c8. Así el blanco nunca logra salir.'],
        linea: 'Th8 {Quiere ir a b8.} >Rc7 {Lo encierra. Si la torre va a b8, le quitas la salida.} Th7+ >Rc8 {Sin alejarte.} Th8+ >Rc7 {Nada cambia: empate.}',
        cierre: ['Una sola columna separa ganar de empatar. Por eso en los finales se cuenta, no se adivina.'],
      },
    ],
  },
  {
    id: 'peones-unidos-contra-torre', area, titulo: 'Dos peones unidos contra una torre', antes: 'finales-torre',
    resumen: 'En la sexta fila le ganan a una torre sola. Un paso más atrás, pierden.',
    capitulos: [
      {
        titulo: 'En la sexta fila', fen: '8/8/PP6/8/1r6/8/6k1/2K5 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Dos peones lado a lado, a dos pasos de coronar, y ningún rey cerca. La torre vale más, pero solo puede atender a uno.'],
        linea: '{?La torre ataca un peón. No lo defiendas.} >b7 {Amenaza coronar.} Rf3 >a7 {El otro lo acompaña. Capturar uno deja pasar al otro.} Txb7 {?Mira la línea entre la casilla de coronación y el rey negro.} >a8=D {La dama clava a la torre contra su rey.} Re3 >Dxb7',
        cierre: ['Con los dos en la sexta fila y el rival sin rey cerca, avanza. Aplica también al revés: no dejes que tus rivales lleguen ahí.'],
      },
      {
        titulo: 'Un paso antes', fen: '7r/8/8/PP6/8/5k2/8/2K5 b - - 0 1', vale: 'gana-negras', acaba: 'gana-negras',
        texto: ['Los mismos peones, una fila más atrás. Ahora tienes la torre y ganas.'],
        linea: '{?Llega a tiempo para atacarlos desde un lado.} >Th5 {Ataca los dos peones por la fila.} b6 >Txa5 b7 >Tb5 {Detrás del peón. Ya no corona.} Rc2 >Txb7',
        cierre: ['Antes de sacrificar una torre por peones, cuenta en qué fila van a quedar.'],
      },
    ],
  },
  {
    id: 'cuatro-contra-tres', area, titulo: 'Cuatro peones contra tres', antes: 'finales-torre',
    resumen: 'Torres y todos los peones en el mismo lado: con un peón menos se puede empatar.',
    capitulos: [{
      titulo: 'El peón de h5', fen: '8/5pkp/6p1/8/8/1r2P1P1/R4P1P/6K1 b - - 0 1', vale: 'igual', acaba: 'igual',
      texto: ['Tienes un peón menos, pero todos están en el mismo lado del tablero. Tu rey ya está ahí y no hay un segundo lugar que atender.', 'La regla del que defiende es doble: cambia peones siempre que puedas y evita cambiar las torres.'],
      linea: '{?Un avance de peón frena todo el plan del blanco.} >h5 {Ahora el blanco no puede ganar espacio con g4 sin cambiar un peón.} Rg2 >Tb5 {La torre se queda activa y vigila la quinta fila.} h3 >Tc5 {Solo esperar. No hay nada que arreglar.} Ta7 {Mira f7.} >Tb5 g4 {El único avance.} >hxg4 {Un peón menos de cada lado.} hxg4 >g5 {Fija los peones blancos. Con tan pocos peones, el blanco no logra crear uno libre que avance.}',
      cierre: ['Con peones en los dos lados del tablero, el mismo peón de más suele ganar. La diferencia es la distancia que tiene que recorrer el rey que defiende.'],
    }],
  },
  {
    id: 'alfiles-de-centurini', area, titulo: 'Alfil y peón contra alfil', antes: 'finales-menores',
    resumen: 'Un peón a un paso de coronar y dos alfiles del mismo color: ganar un turno lo decide todo.',
    capitulos: [{
      titulo: 'Centurini', fen: '2KB4/1P6/2k5/8/8/8/7b/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
      texto: ['Luigi Centurini estudió este final en el siglo XIX. El alfil negro cuida la casilla donde corona tu peón y no la suelta.', 'Tu alfil quiere llegar a b8 para echarlo. El rey negro lo impide yendo a a6. Hay que llegar ahí cuando el rey negro esté mal parado.'],
      linea: '>Ah4 {Va hacia a7.} Rb5 {El rey corre a cuidar a7.} >Af2 Ra6 {Llegó a tiempo. Ahora hay que hacerle perder un turno.} >Ac5 {El alfil negro tiene que elegir otra casilla de su diagonal.} Ag3 >Ae7 {Amenaza ir a d8 y c7.} Rb6 >Ad8+ Rc6 {Regresó a donde empezó, pero el alfil negro está en g3.} {?Aquí está el turno que faltaba.} >Ah4 {Ataca al alfil: tiene que moverse, y el rey negro ya no llega a a6.} Ah2 >Af2 Rb5 >Aa7 Rc6 >Ab8 {Lo echa de la diagonal. El peón corona.}',
      cierre: ['El que defiende tenía la posición correcta. Lo que perdió fue un turno. En finales así, piensa en qué turno le conviene a quién.'],
    }],
  },
] satisfies Estudio[];
