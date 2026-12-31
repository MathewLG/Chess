import type { Estudio } from '../formato.ts';

const area = 'Finales' as const;
export default [
  {
    id: 'lucena-philidor', area, titulo: 'Lucena y Philidor', antes: 'finales-torre',
    resumen: 'Las dos posiciones que deciden casi todos los finales de torre y peón: una gana y la otra empata.',
    capitulos: [
      {
        titulo: 'Construir el puente', fen: '1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Tu rey está encerrado delante de su peón. Si sale, la torre negra empieza a dar jaques y no hay dónde esconderse.', 'El método se llama puente: la torre sube a la cuarta fila para tapar el último jaque. Hay otros caminos en esta posición; este sirve siempre.'],
        linea: '>Td1+ {Primero se aleja al rey negro una columna más.} Re7 {?Prepara el escudo antes de salir.} >Td4 {La torre espera en la cuarta fila.} Ta1 >Rc7 Tc1+ >Rb6 Tb1+ >Rc6 {Amenaza coronar. Los jaques tienen que seguir.} Tc1+ >Rb5 Tb1+ >Tb4 {El puente. Ya no hay más jaques y el peón corona.}',
        cierre: ['Para llegar aquí basta con que tu rey esté delante del peón en la octava fila y el rey rival cortado. Esa es la meta de todo final de torre con un peón de más.'],
      },
      {
        titulo: 'Esperar en la sexta fila', fen: '4k3/R7/7r/3PK3/8/8/8/8 b - - 0 1', bando: 'black', vale: 'tablas', acaba: 'tablas',
        texto: ['Ahora defiendes tú con las negras. Tu rey está delante del peón, que es lo más importante.', 'Philidor explicó esta defensa en 1777: la torre se queda en la sexta fila, contando desde el lado del que ataca, y no deja pasar al rey.'],
        linea: '>Tg6 {Solo esperar. El rey blanco no puede avanzar por la sexta fila.} Tb7 >Th6 {Sigue esperando. Mientras el peón no avance, no hagas nada más.} d6 {Ahora sí. El peón avanzó y el rey blanco perdió su escondite.} {?Es el momento de cambiar de plan.} >Th1 {La torre se va lo más lejos posible, para dar jaques desde atrás.} Re6 {Amenaza mate en la última fila.} >Te1+ Rf6 >Tf1+ Re5 >Te1+ {No hay dónde esconderse: empate.}',
        cierre: ['Dos tiempos: esperar en la sexta fila y, en cuanto el peón la pise, bajar la torre al otro extremo.'],
      },
      {
        titulo: 'La defensa pasiva', fen: '6k1/1R6/6K1/6P1/8/8/8/r7 b - - 0 1', bando: 'black', vale: 'tablas', acaba: 'tablas',
        texto: ['A veces no llegas a tiempo a la posición de Philidor. Aquí el rey blanco ya está en la sexta fila y amenaza mate en la última.', 'Contra un peón de caballo o de torre, defenderse quieto en la última fila alcanza. Al que ataca le falta una columna para rodearte.'],
        linea: '>Ta8 {La torre se queda en casa.} Rh6 Tc8 {Solo esperar.} g6 Ta8 {Las blancas no tienen cómo rodear al rey: del otro lado se acaba el tablero.} Tg7+ >Rh8 {Al rincón. La torre blanca no puede dejar el peón sin caer en el ahogado o en el cambio.} Tb7 >Rg8',
        cierre: ['Con un peón más al centro esta defensa pierde, porque el que ataca llega con la torre por el otro lado. Úsala solo cerca de la orilla.'],
      },
    ],
  },
  {
    id: 'defensa-vancura', area, titulo: 'La defensa de Vancura', antes: 'finales-torre',
    resumen: 'Cómo se empata contra un peón de la orilla cuando la torre rival quedó delante de él.',
    capitulos: [
      {
        titulo: 'Atacar de lado', fen: 'R7/6k1/P4r2/8/8/2K5/8/8 w - - 0 1', bando: 'black', vale: 'tablas', acaba: 'tablas',
        texto: ['Josef Vancura encontró esta defensa, publicada en 1924. El peón blanco está en la orilla y su propia torre le estorba.', 'Tu torre ataca el peón de lado. Así la torre blanca no puede salir, y cuando el rey viene a ayudar recibe jaques.'],
        linea: 'Rb4 {El rey viene a proteger el peón para liberar a la torre.} >Te6 {Solo esperar en la misma fila. La torre no deja de mirar el peón.} Rb5 {Ahora el peón está protegido y la torre blanca amenaza salir.} >Te5+ {Por eso los jaques también van de lado.} Rc6 >Te6+ Rb7 >Te7+ {El rey no puede quedarse cerca.} Rb6 >Te6+ Rc5 >Tf6 {Y de vuelta a mirar el peón de lado. Es toda la defensa: empate.}',
        cierre: ['Tres condiciones: tu torre mira el peón de lado, tu rey se queda en g7 o h7 y nunca dejas que el peón llegue a la séptima fila con tu rey en otro lugar.'],
      },
      {
        titulo: 'Si tu torre se queda atrás', fen: 'R7/6k1/P7/8/1K6/8/8/r7 b - - 0 1', bando: 'white', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['La misma posición con la torre negra detrás del peón, que parece un lugar natural. Pero con el rey blanco tan cerca ya no alcanza.', 'Ahora juegas con las blancas y ganas.'],
        linea: 'Rf7 >Rb5 {El rey se acerca al peón y protege a la vez.} Tb1+ >Ra5 Ta1+ >Rb6 Tb1+ >Ra7 {Se esconde delante del peón. Ya no hay jaques.} Re7 >Tb8 {La torre por fin sale, y con ganancia de tiempo.} Tc1 >Rb7 Tb1+ >Ra8 {El peón avanza y corona.}',
        cierre: ['La diferencia entre ganar y empatar es solo desde dónde se ataca el peón.'],
      },
    ],
  },
  {
    id: 'torre-contra-peon', area, titulo: 'Torre contra peón', antes: 'finales-torre',
    resumen: 'Cortar al rey, acercarse a tiempo y evitar los ahogados del rincón.',
    capitulos: [
      {
        titulo: 'Cortar al rey en la quinta fila', fen: '7R/8/8/4k3/4p3/8/8/K7 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['La torre vale mucho más que un peón, pero si el rey negro acompaña a su peón puedes tener que entregarla.', 'Tu rey está cerca de la casilla de coronación: eso basta. Solo tiene que llegar a pararse delante del peón.'],
        linea: '>Rb2 {El rey camina directo a donde corona el peón.} e3 >Rc2 {Cada paso cuenta. El peón no puede llegar solo.} Re4 >Te8+ {Un jaque para que el rey negro elija mal lado.} Rf3 >Rd3 {Ya llegaste. El peón está rodeado.} Rf2 Tf8+',
      },
      {
        titulo: 'Coronar otra pieza para no perder', fen: '8/8/8/8/8/2k5/1p6/1K5R b - - 0 1', bando: 'white',
        texto: ['Un detalle que ha salvado muchas partidas: cuando el rey está encerrado, coronar dama puede no ser lo mejor. Mira primero todas las amenazas.'],
        linea: 'Rb3 {?El peón está bloqueado por tu rey. ¿Cómo se gana?} >Th3+ {El rey negro tiene que soltar a su peón.} Rb4 >Rxb2',
        vale: 'gana-blancas', acaba: 'gana-blancas',
      },
    ],
  },
] satisfies Estudio[];
