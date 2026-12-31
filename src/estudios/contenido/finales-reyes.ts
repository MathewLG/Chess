import type { Estudio } from '../formato.ts';

const area = 'Finales' as const;
export default [
  {
    id: 'casillas-clave', area, titulo: 'Casillas clave', antes: 'final-rey-peon',
    resumen: 'Las casillas a las que debe llegar tu rey para que el peón corone, sin contar cada jugada.',
    capitulos: [
      {
        titulo: 'Tres casillas que lo deciden', fen: '3k4/8/8/8/8/8/3P4/3K4 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Para un peón en d2, las casillas clave son c4, d4 y e4: dos filas por delante de él. Si tu rey pisa cualquiera de ellas, el peón corona sin importar de quién sea el turno.', 'Olvida el peón por ahora. Corre con el rey.'],
        linea: '{?¿Por dónde empieza el camino hacia c4, d4 o e4?} >Rc2 {También sirve ir por el otro lado. Lo único malo es mover el peón o perder tiempo.} Rc7 >Rd3 Rd7 {Los reyes van a quedar frente a frente.} >Rd4 {Ya estás en una casilla clave. El resto es técnica.} Re6 >Rc5 {El rey rodea por el lado que dejaron libre.} Rd7 >Rd5 {Otra vez frente a frente, y le toca al rival.} Re7 >Rc6 Re8 >Rd6 {Ahora sí el peón puede avanzar cuatro casillas sin que nadie lo moleste.} Rd8 d4',
        cierre: ['Mientras el peón no pase de la cuarta fila, las casillas clave están dos filas adelante. Desde la quinta fila, basta con una fila adelante.'],
      },
      {
        titulo: 'La oposición a distancia', fen: '4k3/8/8/8/4P3/8/8/4K3 w - - 0 1', bando: 'black', vale: 'tablas',
        texto: ['Defiendes con las negras. Tu tarea es que el rey blanco no pise d6, e6 ni f6, que son las casillas clave de un peón en e4.', 'Se consigue llegando frente a su rey justo cuando le toca mover a él.'],
        linea: 'Rf2 >Re7 Re3 {?El rey blanco se acerca. ¿Dónde lo esperas?} >Re6 {Deja una casilla para poder responder frente a frente.} Rf4 >Rf6 {Frente a frente y le toca a él: no puede pasar.} e5+ >Re6 Re4 >Re7 {Retrocede en línea recta, siempre delante del peón.} Rd5 >Rd7 e6+ >Re7 Re5 {?El momento más importante. Solo una casilla empata.} >Re8! {Derecho hacia atrás. Si te apartas a un lado, su rey entra.} Rd6 >Rd8 e7+ >Re8 Re6 {No tienes jugadas y no estás en jaque: ahogado, empate.}',
        cierre: ['Para defender: siempre delante del peón y, al retroceder, en línea recta.'],
      },
      {
        titulo: 'El peón de la orilla', fen: '8/2k5/8/K7/P7/8/8/8 w - - 0 1', bando: 'black', vale: 'tablas',
        texto: ['Con un peón de la orilla, el que ataca casi nunca gana si el rey rival llega cerca de la esquina.', 'Hasta puedes empatar sin entrar al rincón: basta con no dejar salir a su rey.'],
        linea: 'Ra6 {Quiere abrir paso al peón por b7.} >Rc6 {Desde aquí vigilas las dos salidas, b6 y b7.} a5 >Rc7 Ra7 >Rc8 {No lo dejes salir.} a6 >Rc7 Ra8 >Rc8 a7 >Rc7 {El rey blanco quedó encerrado por su propio peón: ahogado.}',
      },
    ],
  },
  {
    id: 'carreras-de-peones', area, titulo: 'Carreras de peones', antes: 'regla-cuadrado',
    resumen: 'Contar quién corona primero y mirar lo que pasa justo después.',
    capitulos: [
      {
        titulo: 'Coronar primero no es todo', fen: '8/7p/P7/8/8/8/k7/2K5 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Tu peón está a dos pasos de coronar y el rival a seis. Cuenta los turnos antes de mover: así se decide toda carrera.', 'Además de contar, mira qué casillas controlará la dama nueva.'],
        linea: '>a7 h5 >a8=D+ {Coronas con jaque: eso regala un turno entero.} Rb3 >Dd5+ Rc3 >Dxh5 {La carrera terminó antes de empezar.}',
      },
      {
        titulo: 'El rey corre dentro del cuadrado', fen: '8/8/8/2k5/7p/P7/1P5K/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Tienes dos peones unidos y el rival uno que está solo. Los peones que se protegen entre sí no necesitan al rey.'],
        linea: '>b4+ {Ahora el peón de b4 está protegido y el rey negro no puede tomar ninguno.} Rb5 >Rh3 {Tu rey tiene tiempo de recoger el otro peón.} Rc4 >Rxh4 Rb5 >Rg4 {Y regresa sin prisa. El rey negro no puede dejar de vigilar.} Rc4 Rf4',
        cierre: ['Dos peones unidos se cuidan solos. Si el rey rival captura el de atrás, el de adelante corona.'],
      },
      {
        titulo: 'Sacrificar para distraer', fen: '8/3k4/8/1p3P2/8/1P4K1/8/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Un peón lejano obliga al rey rival a quedarse. Mientras él lo vigila, tu rey se va al otro lado.'],
        linea: '>Rf4 Rd6 >Re4 {Protege y avanza.} Rc5 {El rey negro quiere atacar por ahí.} >f6 {El peón se lanza y el rey tiene que regresar.} Rd6 >Rd4 Re6 >Rc5 {El rey blanco entra por donde ya nadie cuida.} Rxf6 >Rxb5 Re5 >Rc5 {Tu rey queda delante de su peón. Es la posición ganada que ya conoces.}',
      },
      {
        titulo: 'Cuando la ruptura llega primero', fen: '8/5k2/8/pp1P2p1/4P1P1/8/PP3K2/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Tienes dos peones unidos en el centro. El rival quiere fabricar uno propio en la izquierda. Antes de avanzar, quítale esa esperanza.'],
        linea: '{?¿Cómo se frena la mayoría del rival?} >a4 {Obliga a decidir. Después sus peones quedan fijos y no pueden fabricar nada.} b4 {Si captura, los dos peones se quedan atorados uno detrás del otro.} >Re3 Re7 >Rd4 Rd6 >e5+ Rd7 >Rc5 {Los peones y el rey empujan juntos.}',
      },
    ],
  },
  {
    id: 'mates-de-alfiles', area, titulo: 'Mate con dos alfiles y con alfil y caballo', antes: 'finales-menores',
    resumen: 'Los dos mates básicos más difíciles: qué rincón sirve y cómo se cierra la red.',
    capitulos: [
      {
        titulo: 'Dos alfiles: el golpe final', fen: '5k2/8/5K2/8/4B3/2B5/8/8 w - - 0 1', vale: 'gana-blancas', acaba: 'mate',
        texto: ['Dos alfiles juntos forman una pared de diagonales que el rey no puede cruzar. Con tu rey ayudando, se le empuja a una esquina, la que sea.', 'Aquí ya está en la última fila. Falta quitarle las casillas una por una.'],
        linea: '>Ac6 {Quita e8 y d7. El rey solo puede ir hacia la esquina.} Rg8 >Rg6 Rf8 >Ab4+ {Lo empuja de vuelta.} Rg8 >Ad5+ Rh8 >Ac3# {Los dos alfiles cruzan sus diagonales en la esquina.}',
        cierre: ['En el centro la idea es la misma: alfiles uno al lado del otro y el rey de escudo. Cuenta las jugadas: tienes 50 sin captura ni avance de peón.'],
      },
      {
        titulo: 'Alfil y caballo: la esquina correcta', fen: '6k1/5N2/5K2/8/4B3/8/8/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Con alfil y caballo solo se da mate en las dos esquinas del color del alfil. Tu alfil va por casillas claras y el rey negro está junto a h8, que es oscura: hay que llevarlo hasta a8.', 'Primero se le cierra la esquina equivocada.'],
        linea: '>Af5 {Espera. Al rey negro solo le queda una casilla.} Rf8 >Ah7 {Le quita g8: ya no puede volver.} Re8 >Ce5 {El caballo empieza su recorrido. Va a pisar e5, d7 y b6: siempre delante del rey que huye.}',
        cierre: ['La maniobra completa del caballo dibuja una W. En el siguiente capítulo la terminas.'],
      },
      {
        titulo: 'La red hacia el otro rincón', fen: '4k3/7B/5K2/4N3/8/8/8/8 b - - 0 1', bando: 'white', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['El rey negro camina por la última fila hacia a8. El caballo, el alfil y tu rey se turnan para que no se escape al centro.'],
        linea: 'Rd8 >Re6 {El rey lo acompaña.} Rc7 {Intenta huir.} >Cd7 {El caballo cierra b6 y el rey ya no sale por ahí.} Rb7 {Quiere salir por a6.} >Ad3 {El alfil tapa a6 y b5. La red está completa.} Rc6 >Aa6 {Otra casilla menos.} Rc7 >Ab5 {El rey tiene que volver a la última fila.} Rd8',
      },
      {
        titulo: 'Cerrar la esquina', fen: '3k4/3N4/4K3/1B6/8/8/8/8 w - - 0 1', vale: 'gana-blancas', acaba: 'mate',
        texto: ['Último tramo. El rey negro ya no puede cruzar al centro y la esquina a8 es del color de tu alfil.'],
        linea: '>Cb6 {Controla c8 y prepara el salto.} Rc7 >Cd5+ Rd8 >Rd6 {Tu rey gana la última línea de frente.} Rc8 >Re7 {Rodea para empujar.} Rb7 >Rd7 Rb8 >Aa6 {Quita b7.} Ra7 >Ac8 {Un paso atrás del alfil para no ahogarlo.} Rb8 >Cb4 {El caballo se acerca con calma.} Ra7 >Rc7 {El rey protege la casilla del mate.} Ra8 >Ab7+ Ra7 >Cc6#',
        cierre: ['No tienes que memorizarlo hoy. Practícalo contra la computadora hasta lograrlo en menos de 50 jugadas.'],
      },
    ],
  },
  {
    id: 'alfiles-en-finales', area, titulo: 'Finales de alfiles', antes: 'finales-menores',
    resumen: 'El alfil malo, el rincón equivocado y por qué los alfiles de distinto color suelen empatar.',
    capitulos: [
      {
        titulo: 'Un alfil encerrado por sus peones', fen: '8/2k2b2/p1p1p1p1/P1PpPpPp/1P1K1P1P/3B4/8/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Todos los peones negros están en casillas claras, igual que su alfil. Ese alfil solo puede defender. Además, los peones no se mueven: todo está fijo.', 'Cuando el rival no puede moverse, un sacrificio abre la puerta.'],
        linea: '{?¿Dónde se puede romper?} >Axa6 {Entregas el alfil por dos peones. El peón de a5 queda libre y el alfil negro está lejos.} Ae8 >Rc3 {El rey rodea hacia la izquierda.} Ad7 >Rb3 Rb8 >Ae2 Ac8 >Ra4 Ra7 >b5 {La mayoría avanza y no hay cómo detenerla.}',
      },
      {
        titulo: 'El rincón equivocado', fen: '6k1/8/6K1/7P/8/3B4/8/8 w - - 0 1', bando: 'black', vale: 'tablas', acaba: 'tablas',
        texto: ['Con un alfil y un peón de más deberías perder. Pero si el peón va por la orilla y el alfil no controla la casilla donde corona, basta con quedarse en esa esquina.', 'El peón corona en h8, que es oscura, y el alfil va por las claras. Defiendes con las negras.'],
        linea: 'Ae4 {Cierra el paso hacia la izquierda.} >Rh8 h6 {?No tengas miedo del peón.} >Rg8 h7+ >Rh8 {El peón está a un paso y no puede darlo: tú ocupas la casilla y nadie te saca.} Ad5 {Si el rey blanco protege el peón, quedas ahogado. Si lo suelta, te lo comes.}',
        cierre: ['No salgas nunca de la esquina: g8 y h8, ida y vuelta. O no puede acercarse o te ahoga.'],
      },
      {
        titulo: 'El rincón correcto', fen: '7k/8/5K2/7P/3B4/8/8/8 w - - 0 1', vale: 'gana-blancas', acaba: 'mate',
        texto: ['La misma posición, pero ahora el alfil va por casillas oscuras y controla h8. Se gana sin esfuerzo.'],
        linea: '>Rg6 {Todavía no avances el peón: primero el rey.} Rg8 >Ac5 {Quita f8.} Rh8 >h6 Rg8 >h7+ Rh8 >Ad4#',
      },
      {
        titulo: 'Alfiles de distinto color', fen: '4k3/3b4/3P4/4P3/3K4/8/3B4/8 w - - 0 1', bando: 'black', vale: 'tablas', acaba: 'tablas',
        texto: ['Dos peones menos y aun así empatas. Tu alfil va por las casillas claras y el rival no puede disputarle ninguna, porque el suyo va por las oscuras.', 'Los peones avanzaron a casillas del color de su propio alfil. Ese fue el error: las casillas claras son todas tuyas.'],
        linea: 'Rd5 {El rey apoya a sus peones y prepara e6.} >Rf7 {Tu rey se quita de los jaques y sigue vigilando e6.} Ag5 >Ae6+ {El alfil tapa las casillas claras y echa al rey.} Rc6 >Re8 Ae7 >Af5 {El alfil no deja de controlar d7 y e6. Los peones no pueden dar un paso sin perderse.} Rd5 >Ac8 {Ida y vuelta por las diagonales claras.}',
        cierre: ['Con alfiles de distinto color, el que ataca necesita dos peones separados por varias columnas. Con dos juntos suele no alcanzar.'],
      },
      {
        titulo: 'Dos peones lejos entre sí', fen: '4k3/8/1P3P2/8/2BK4/8/3b4/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Ahora los peones están separados por tres columnas. El rey negro no puede cuidar los dos y su alfil tampoco.'],
        linea: '>Re5 {Amenaza ayudar al peón de f6.} Rd7 >f7 {El rey fue hacia un peón y el otro avanza.} Ab4 {Cuida la casilla donde quiere coronar el peón de f7.} >b7 {El alfil solo podría cuidar los dos peones desde d6, y ahí lo captura tu rey. Uno de los dos corona.}',
      },
    ],
  },
  {
    id: 'caballos-en-finales', area, titulo: 'Finales de caballos', antes: 'finales-menores',
    resumen: 'Se juegan casi como los finales de peones: el peón libre alejado manda y el rincón es peligroso.',
    capitulos: [
      {
        titulo: 'Un paso en falso contra el peón de la orilla', fen: 'k7/P7/1K6/8/8/4N3/8/8 w - - 0 1', bando: 'black', vale: 'tablas',
        texto: ['El rey negro bloquea al peón desde la esquina. Las blancas tienen un caballo de más y aun así no ganan: el rey no tiene jugadas y cualquier acercamiento lo ahoga.', 'Defiendes tú.'],
        linea: 'Rc7 >Rxa7',
        cierre: ['El caballo protegiendo al peón desde atrás gana; si llega demasiado tarde, empata. En la séptima fila de la orilla es donde peor trabaja.'],
      },
      {
        titulo: 'Caballo solo que da mate', fen: '8/8/8/8/3N4/p7/8/k1K5 w - - 0 1', vale: 'gana-blancas', acaba: 'mate',
        texto: ['Un caballo solo no puede dar mate, salvo cuando el rival tiene un peón que le quita el aire a su propio rey.'],
        linea: '{?Encierra al rey en la esquina.} >Rc2 {Ya no puede salir: solo le queda ir y venir.} Ra2 >Ce2 Ra1 >Cc1 {El caballo quita a2. Solo puede mover el peón.} a2 >Cb3#',
      },
      {
        titulo: 'El peón alejado con caballos', fen: '8/8/3kp1p1/p2p3p/P2P1N1P/1n1K2P1/5P2/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Mijaíl Botvinnik decía que los finales de caballos son finales de peones. Aquí lo que importa es fabricar un peón libre lejos del rey negro.', 'Para eso puede valer la pena entregar algo.'],
        linea: '{?¿Dónde puedes fabricar un peón libre?} >Cxg6 {Tomas el peón y abres camino en la derecha.} Rd7 >g4 {No esperes: el peón libre se fabrica ya.} hxg4 >h5 {El peón corre y el caballo negro está en el otro lado del tablero.}',
      },
    ],
  },
] satisfies Estudio[];
