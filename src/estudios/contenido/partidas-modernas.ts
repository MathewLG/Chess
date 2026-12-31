import type { Estudio } from '../formato.ts';

const area = 'Partidas comentadas' as const;
export default [
  {
    id: 'partida-lasker-capablanca', area, titulo: 'Un caballo en e6', antes: 'casillas-debiles',
    resumen: 'Lasker, San Petersburgo 1914: ganar sin damas, a base de espacio y una casilla.',
    partida: { blancas: 'Emanuel Lasker', negras: 'José Raúl Capablanca', lugar: 'San Petersburgo, 1914' },
    capitulos: [{
      titulo: 'La asfixia', acaba: 'gana-blancas',
      texto: ['Capablanca iba primero y le bastaba un empate. Lasker eligió una variante que cambia las damas en la sexta jugada. Todos pensaron que quería tablas.', 'El tema es una sola casilla: e6.'],
      linea: 'e4 e5 Cf3 Cc6 Ab5 a6 >Axc6 dxc6 >d4 exd4 >Dxd4 Dxd4 >Cxd4 {Las blancas tienen cuatro peones contra tres en el flanco de rey. Las negras, la pareja de alfiles.} Ad6 >Cc3 Ce7 >O-O O-O >f4 {Pone a trabajar la mayoría.} Te8 >Cb3 f6 {Quiere impedir e5, pero debilita e6.} f5 {Se discutió mucho. Deja débil el peón de e4 y a cambio fija el hueco de e6 para un caballo.} b6 >Af4 {Cambia al alfil que cuida las casillas oscuras.} Ab7 {Capablanca reconoció después que debía cambiar en f4 él mismo.} >Axd6 {Las negras quedan con un peón débil en d6.} cxd6 >Cd4 {Rumbo a e6.} Tad8 {?El caballo ya tiene a dónde ir.} >Ce6 {De aquí no lo saca nadie. Un caballo así vale tanto como una torre.} Td7 >Tad1 Cc8 >Tf2 b5 >Tfd2 {Presiona d6.} Tde7 >b4 {Fija los peones y quita c5 al caballo negro.} Rf7 >a3 Aa8 >Rf2 Ta7 >g4 {El plan final: abrir una columna en el flanco de rey, donde hay más espacio.} h6 >Td3 a5 >h4 axb4 >axb4 Tae7 >Rf3 Tg8 >Rf4 g6 >Tg3 g5+ >Rf3 Cb6 >hxg5 hxg5 >Th3 {La torre toma la única columna abierta.} Td7 >Rg3 {Se aparta de los jaques del alfil antes de seguir.} Re8 >Tdh1 Ab7 {?Todo está listo. ¿Qué pieza falta?} >e5 {Entrega un peón para que el otro caballo llegue a e4.} dxe5 >Ce4 Cd5 >C6c5 Ac8 >Cxd7 Axd7 >Th7 Tf8 >Ta1 {La segunda torre entra por el otro lado.} Rd8 >Ta8+ Ac8 >Cc5',
      cierre: ['Lasker ganó también el torneo. La lección: una casilla fuerte decide partidas aunque no haya damas ni ataque.'],
    }],
  },
  {
    id: 'partida-bogoljubov-alekhine', area, titulo: 'Tres damas', antes: 'transformar',
    resumen: 'Alekhine con negras, Hastings 1922: ganar en los dos lados del tablero.',
    partida: { blancas: 'Yefim Bogoljubov', negras: 'Alexander Alekhine', lugar: 'Hastings, 1922' },
    capitulos: [{
      titulo: 'De un flanco al otro', bando: 'black', acaba: 'gana-negras',
      texto: ['Alekhine empieza apretando en el flanco de rey, cambia al de dama y vuelve. Su rival nunca alcanza a mover las piezas a tiempo.'],
      linea: 'd4 >f5 {La defensa holandesa: pelea por e4 desde el inicio.} c4 >Cf6 g3 >e6 Ag2 >Ab4+ Ad2 >Axd2+ Cxd2 >Cc6 Cgf3 >O-O O-O >d6 {Prepara e5.} Db3 Rh8 Dc3? {Permite el avance central.} >e5 e3 >a5 {Impide b4.} b3 >De8 {La dama se dirige al rey.} a3 >Dh5 h4 {Debilita su propio enroque para frenar un ataque.} Cg4 {Se instala junto al rey.} Cg5 >Ad7 f3 >Cf6 f4 >e4 {El centro se cierra y el alfil de g2 queda encerrado.} Tfd1 >h6 Ch3 >d5 {Con el centro asegurado, cambia de flanco.} Cf1 >Ce7 a4 >Cc6 {El caballo va a b4.} Td2 >Cb4 Ah1 >De8 {La dama regresa: ahora ataca a4.} Tg2 >dxc4 bxc4 >Axa4 Cf2 >Ad7 Cd2 >b5 {Abre líneas y quiere d5 para sus caballos.} Cd1 >Cd3 {El caballo entra. Las blancas buscan complicar entregando torres.} Txa5 {?La torre de a8 está atacada. Mira más lejos.} >b4 {Un golpe célebre: ataca a la dama y deja que tomen la torre.} Txa8 >bxc3 {Deja la dama y crea un peón imparable.} Txe8 {?La torre blanca acaba de tomar tu dama. ¿Qué haces?} >c2! {El peón corona y no hay quien lo detenga.} Txf8+ >Rh7 Cf2 >c1=D+ {Una dama nueva.} Cf1 >Ce1 {Amenaza mate en f3.} Th2 >Dxc4 Tb8 >Ab5 Txb5 >Dxb5 g4 >Cf3+ Axf3 >exf3 gxf5 >De2 {Las blancas casi no tienen jugadas.} d5 Rg8 h5 >Rh7 e4 Cxe4 Cxe4 >Dxe4 d6 >cxd6 f6 >gxf6 Td2 >De2 {Entrega la dama para obtener la tercera.} Txe2 >fxe2 Rf2 >exf1=D+ {La tercera dama.} Rxf1 >Rg7 {Quedó un final de peones ganado. Bogoljubov se rindió poco después.}',
      cierre: ['Cuando un lado no puede con todo, ataca el otro. El que tiene más espacio cambia de flanco más rápido.'],
    }],
  },
  {
    id: 'partida-reti-bogoljubov', area, titulo: 'La apertura del futuro', antes: 'estructuras-tipicas',
    resumen: 'Réti, Nueva York 1924: controlar el centro desde lejos y terminar con una jugada silenciosa.',
    partida: { blancas: 'Richard Réti', negras: 'Yefim Bogoljubov', lugar: 'Nueva York, 1924' },
    capitulos: [{
      titulo: 'Alfiles en las esquinas', acaba: 'gana-blancas',
      texto: ['Premio de belleza del torneo. Réti no ocupa el centro al principio. Lo rodea y lo abre cuando sus piezas están mejor colocadas.'],
      linea: '>Cf3 d5 >c4 e6 >g3 Cf6 >Ag2 Ad6 >O-O O-O >b3 Te8 >Ab2 Cbd7 >d4 {Ahora sí ocupa el centro.} c6 >Cbd2 Ce4 >Cxe4 dxe4 >Ce5 {Un puesto central imposible de ignorar.} f5 >f3 {Socava el peón de e4.} exf3 >Axf3 Dc7 >Cxd7 Axd7 {?Tus alfiles están listos. ¿Cómo abres la posición?} >e4 {La ruptura que convierte la ventaja.} e5 >c5 Af8 >Dc2 {Ataca f5 y e4 a la vez: no se puede defender todo.} exd4? {Complica la defensa. Hacía falta g6.} >exf5 Tad8 Ah5 {Hacia el rey, con ganancia de tiempo.} Te5 >Axd4 Txf5 Txf5 Axf5 >Dxf5 Txd4 >Tf1 {Las negras no pueden cubrir f8 y f7 a la vez.} Td8 >Af7+ Rh8 {?La última jugada es silenciosa.} >Ae8! {Corta a la torre y amenaza mate en f8. Bogoljubov se rindió.}',
      cierre: ['El final es una interferencia: tu pieza se pone en medio de dos defensores para que dejen de verse.'],
    }],
  },
  {
    id: 'partida-capablanca-tartakower', area, titulo: 'El rey que camina', antes: 'rey-activo',
    resumen: 'Capablanca, Nueva York 1924: entregar dos peones para llevar el rey a f6.',
    partida: { blancas: 'José Raúl Capablanca', negras: 'Savielly Tartakower', lugar: 'Nueva York, 1924' },
    capitulos: [{
      titulo: 'Actividad antes que material', acaba: 'gana-blancas',
      texto: ['El final de torres más citado en los libros. Capablanca cuenta tiempos en lugar de peones.'],
      linea: 'd4 e6 Cf3 f5 c4 Cf6 Ag5 Ae7 Cc3 O-O e3 b6 >Ad3 Ab7 >O-O De8 >De2 Ce4 >Axe7 Cxc3 >bxc3 Dxe7 >a4 {Prepara debilitar los peones negros con a5.} Axf3 >Dxf3 Cc6 >Tfb1 {Frena la liberación con e5 y c5.} Tae8 >Dh3 Tf6 >f4 {Fija el peón de e6.} Ca5 >Df3 d6 >Te1 Dd7 >e4 {Abre el juego para sus torres.} fxe4 >Dxe4 g6 >g3 Rf8 >Rg2 Tf7 >h4 {Va a crear una entrada por la columna h.} d5 >cxd5 exd5 >Dxe8+ {Cambia todo hacia un final donde su torre será más activa.} Dxe8 >Txe8+ Rxe8 >h5 Tf6 >hxg6 hxg6 >Th1 {La única columna abierta.} Rf8 >Th7 {La torre en la séptima encierra al rey.} Tc6 >g4 Cc4 {Amenaza jaque y los peones del flanco de dama.} >g5 {No los defiende. Va por lo suyo.} Ce3+ >Rf3 Cf5 {?El caballo es la mejor pieza negra.} >Axf5 gxf5 {?Dos peones blancos están por caer. ¿Los defiendes?} >Rg3! {El rey avanza y deja que tome con jaque.} Txc3+ >Rh4 Tf3 >g6! {Otro peón entregado. El rey llega a g5 y luego a f6.} Txf4+ >Rg5 Te4 >Rf6 {El peón negro de f5 protege al rey blanco de los jaques: por eso no lo toma.} Rg8 >Tg7+ Rh8 >Txc7 {Ahora caen todos los peones negros.} Te8 >Rxf5 Te4 >Rf6 Tf4+ >Re5 Tg4 >g7+ Rg8 >Txa7 Tg1 >Rxd5 Tc1 >Rd6 Tc2 >d5 Tc1 >Tc7 Ta1 >Rc6 Txa4 >d6',
      cierre: ['En los finales de torre, la actividad vale más que un peón, y a veces más que dos. Un rey en la sexta fila junto a su peón pasado es la mejor pieza del tablero.'],
    }],
  },
  {
    id: 'partida-nimzowitsch-capablanca', area, titulo: 'Las torres en la segunda fila', antes: 'columnas-abiertas',
    resumen: 'Capablanca con negras, Nueva York 1927: convertir una columna abierta en un rey ahogado.',
    partida: { blancas: 'Aron Nimzowitsch', negras: 'José Raúl Capablanca', lugar: 'Nueva York, 1927' },
    capitulos: [{
      titulo: 'De la columna a la segunda fila', bando: 'black', acaba: 'gana-negras',
      texto: ['Ninguna combinación espectacular: solo jugadas correctas en orden. Observa cómo cada una quita una casilla al rival.'],
      linea: 'c4 Cf6 Cf3 e6 d4 >d5 e3 >Ae7 Cbd2 >O-O Ad3 >c5 dxc5 >Ca6 {Recupera el peón con el caballo, que llega a una buena casilla.} O-O >Cxc5 Ae2 >b6 cxd5 >Cxd5 Cb3 >Ab7 {El alfil domina la diagonal larga.} Cxc5 >Axc5 Da4 >Df6 {Ataca b2 y frena el desarrollo del alfil de c1.} Aa6 >Axa6 Dxa6 >Cb4 De2 >Tfd8 {Primera torre a una columna abierta.} a3 >Cd3 Ce1 >Cxe1 Txe1 >Tac8 {La segunda.} Tb1 >De5 {Provoca una debilidad con g3 antes de seguir.} g3 >Dd5 b4 >Af8 Ab2 >Da2 {Entra detrás de las líneas blancas.} Ta1 >Db3 Ad4 >Tc2 {La torre en la segunda fila.} Da6? {Se aleja de la defensa. Había que volver a d1.} {?¿Cómo abres el camino de la otra torre?} >e5! {Entrega un peón para despejar la columna d.} Axe5 >Tdd2 {Las dos torres en la segunda fila: f2 y h2 están perdidos.} Db7 >Txf2 g4 >De6 {Ataca g4 y e5.} Ag3 >Txh2 Df3 >Thg2+ Dxg2 >Txg2+ Rxg2 >Dxg4 {Dama y peones contra dos torres descoordinadas.} Tad1 >h5 Td4 >Dg5 Rh2 >a5 Te2 >axb4 axb4 >Ae7 Te4 >Af6 Tf2 >Dd5 Te8+ >Rh7',
      cierre: ['Receta: ocupa la columna abierta, entra en la segunda fila y lleva a la otra torre a su lado.'],
    }],
  },
  {
    id: 'partida-alekhine-nimzowitsch', area, titulo: 'El cañón de Alekhine', antes: 'columnas-abiertas',
    resumen: 'Alekhine, San Remo 1930: tres piezas pesadas en una columna y un rival sin jugadas.',
    partida: { blancas: 'Alexander Alekhine', negras: 'Aron Nimzowitsch', lugar: 'San Remo, 1930' },
    capitulos: [{
      titulo: 'Dos torres y la dama detrás', acaba: 'gana-blancas',
      texto: ['La formación con las dos torres delante y la dama atrás se llama desde entonces el cañón de Alekhine.'],
      linea: 'e4 e6 d4 d5 Cc3 Ab4 >e5 c5 Ad2 Ce7 Cb5 Axd2+ >Dxd2 O-O >c3 b6 >f4 Aa6 >Cf3 Dd7 >a4 {Apoya el caballo y gana espacio.} Cbc6 >b4 cxd4 >cxd4 Ab7 >Cd6 {Una casilla fuerte dentro del campo negro.} f5 a5 Cc8 >Cxb7 Dxb7 >a6 {El peón llega hasta aquí para apoyar un alfil en b5.} Df7 >Ab5 {Clava la vista en el caballo de c6. Todo va a girar alrededor de él.} C8e7 >O-O h6 >Tfc1 Tfc8 >Tc2 {Primera torre.} De8 >Tac1 {Segunda.} Tab8 >De3 Tc7 >Tc3 {Deja espacio detrás para la dama.} Dd7 >T1c2 Rf8 {?Falta una pieza en la columna.} >Dc1 {El cañón está completo.} Tbc8 >Aa4 {Amenaza b5, y el caballo clavado se pierde.} b5 >Axb5 Re8 >Aa4 Rd8 {Todas las piezas negras están ocupadas en defender c6.} {?El rival no tiene jugadas útiles. ¿Hay prisa?} >h4 {Ninguna. Una jugada de espera, y las negras tienen que soltar algo.} De8 >b5 {El caballo se pierde. Nimzowitsch se rindió.}',
      cierre: ['Es un zugzwang casi completo en medio juego: el rival pierde porque está obligado a mover.'],
    }],
  },
  {
    id: 'partida-botvinnik-capablanca', area, titulo: 'El peón que se compró con dos piezas', antes: 'calculo-maestro',
    resumen: 'Botvinnik, torneo AVRO 1938: desviar al bloqueador para que un peón llegue.',
    partida: { blancas: 'Mijaíl Botvinnik', negras: 'José Raúl Capablanca', lugar: 'Ámsterdam, 1938' },
    capitulos: [{
      titulo: 'Desviar al que bloquea', acaba: 'gana-blancas',
      texto: ['Las negras ganan un peón en el flanco de dama. Las blancas avanzan en el centro. La pregunta es qué vale más.'],
      linea: 'd4 Cf6 c4 e6 Cc3 Ab4 e3 d5 >a3 Axc3+ >bxc3 c5 >cxd5 exd5 >Ad3 O-O >Ce2 {Este caballo irá a g3 para apoyar e4.} b6 >O-O Aa6 >Axa6 Cxa6 >Ab2 Dd7 >a4 Tfe8 >Dd3 c4 {Cierra el flanco de dama. Libera al blanco de preocupaciones en el centro.} >Dc2 Cb8 >Tae1 {Todo apunta a e4.} Cc6 >Cg3 Ca5? {Va por el peón de a4 y se aleja del rey.} >f3 {Prepara e4 sin apuro.} Cb3 >e4 {El centro empieza a rodar.} Dxa4 >e5 Cd7 >Df2 g6 >f4 f5 >exf6 Cxf6 >f5 {Más líneas abiertas.} Txe1 >Txe1 Te8 >Te6 {Obliga a cambiar, y el peón pasa a e6.} Txe6 >fxe6 Rg7 >Df4 De8 >De5 De7 {La dama bloquea el peón. Es la única pieza que lo sostiene todo.} {?¿Cómo quitas a la dama de e7?} >Aa3 {La desvía con un alfil.} Dxa3 >Ch5+! {Y ahora el caballo. Si no toma, se pierde igual.} gxh5 >Dg5+ Rf8 >Dxf6+ Rg8 >e7 {Dos piezas menos y el peón está a una casilla.} Dc1+ {Quedan los jaques. El rey blanco tiene que encontrar dónde esconderse.} >Rf2 Dc2+ >Rg3 Dd3+ >Rh4 De4+ >Rxh5 De2+ >Rh4 De4+ >g4 {Se acabaron los jaques útiles.} De1+ >Rh5',
      cierre: ['El bloqueador es una pieza sobrecargada. Cuando un peón está a dos pasos de coronar, calcula hasta los sacrificios más caros.'],
    }],
  },
  {
    id: 'partida-averbakh-kotov', area, titulo: 'Un rey en campo ajeno', antes: 'calculo-maestro',
    resumen: 'Kotov con negras, Zúrich 1953: entregar la dama y cazar al rey con paciencia.',
    partida: { blancas: 'Yuri Averbaj', negras: 'Alexander Kotov', lugar: 'Zúrich, 1953' },
    capitulos: [{
      titulo: 'Dama por un peón', bando: 'black', acaba: 'gana-negras',
      texto: ['Lo raro no es el sacrificio: es que después no hay mate inmediato. Kotov confía en que el rey blanco no podrá volver a casa.'],
      linea: 'd4 Cf6 c4 d6 Cf3 Cbd7 Cc3 >e5 e4 >Ae7 Ae2 >O-O O-O >c6 Dc2 >Te8 Td1 >Af8 Tb1 >a5 d5 >Cc5 Ae3 >Dc7 h3 >Ad7 Tbc1 >g6 Cd2 >Tab8 Cb3 >Cxb3 Dxb3 >c5 {El centro se cierra. Ahora se juega en los flancos.} Rh2 >Rh8 Dc2 >Cg8 Ag4 >Ch6 Axd7 >Dxd7 Dd2 >Cg8 g4 >f5 {Abre líneas hacia el rey.} f3 >Ae7 Tg1 >Tf8 Tcf1 Tf7 gxf5 >gxf5 Tg2? {Permite cerrar el centro definitivamente.} >f4 {El alfil de e3 tiene que retirarse y el rey queda sin defensores.} Af2 >Tf6 Ce2 {Permite un golpe espectacular.} {?El rey blanco tiene un solo peón delante.} >Dxh3+! {La dama entera por un peón.} Rxh3 >Th6+ Rg4 >Cf6+ Rf5 {El rey está entre las piezas negras y no hay regreso. Falta cerrar la red.} >Cd7 {Quita e5 y amenaza traer la otra torre.} Tg5 >Tf8+ Rg4 >Cf6+ Rf5 >Cg8+ {Repite para ganar tiempo en el reloj, sin soltar nada.} Rg4 >Cf6+ Rf5 Cxd5+ Rg4 >Cf6+ Rf5 >Cg8+ Rg4 >Cf6+ Rf5 >Cg8+ Rg4 >Axg5 {Por fin elimina a la defensora.} Rxg5 >Tf7 {Tranquila y decisiva: amenaza mate con las torres.} Ah4 >Tg6+ Rh5 >Tfg7 Ag5 >Txg5+ Rh4 >Cf6 Cg3 >Txg3 Dxd6 >T3g6 Db8+ >Tg8',
      cierre: ['Para entregar la dama no hace falta ver el mate. Hace falta ver que el rey no puede volver y que tus piezas llegan antes que las suyas.'],
    }],
  },
  {
    id: 'partida-geller-euwe', area, titulo: 'Atraer y contraatacar', antes: 'defensa-dificil',
    resumen: 'Euwe con negras, Zúrich 1953: dejar que el ataque avance y golpear por detrás.',
    partida: { blancas: 'Efim Geller', negras: 'Max Euwe', lugar: 'Zúrich, 1953' },
    capitulos: [{
      titulo: 'Una torre para desviar a la dama', bando: 'black', acaba: 'gana-negras',
      texto: ['Las blancas atacan con todo por el flanco de rey. Las negras contestan en el de dama. Parece que el ataque blanco llega antes.'],
      linea: 'd4 Cf6 c4 e6 Cc3 >Ab4 e3 >c5 a3 >Axc3+ bxc3 >b6 Ad3 >Ab7 f3 >Cc6 Ce2 >O-O O-O >Ca5 {El blanco de siempre en la nimzoindia: c4.} e4 >Ce8 Cg3 >cxd4 cxd4 >Tc8 f4 >Cxc4 {Un peón, y además un caballo muy activo.} f5 >f6 {Frena el avance.} Tf4 >b5 {Le da a la dama negra una salida por b6.} Th4 >Db6 e5 Cxe5 {Audaz: abre la diagonal del alfil. Había una defensa más tranquila con h6.} fxe6 >Cxd3 Dxd3 >Dxe6 Dxh7+ >Rf7 {El rey sale y resulta que está bastante seguro.} Ah6 {Impresionante: si toma el alfil, la dama da jaques decisivos.} Th8 {Entrega la torre para llevar a la dama blanca a una esquina lejana.} Dxh8 {?Tu rey está rodeado, pero la dama blanca quedó lejos. ¿Cómo lo aprovechas?} >Tc2! {La otra torre entra. Amenaza mate en g2 y la dama blanca está fuera del juego.} Tc1? {El error final. Con d5 todavía había defensa.} >Txg2+ Rf1 >Db3 {Las blancas no pueden detener el mate.} Re1 >Df3',
      cierre: ['El tema es alejar a la pieza más fuerte del rival. Una dama en h8 no defiende a un rey en g1.'],
    }],
  },
  {
    id: 'partida-byrne-fischer', area, titulo: 'La partida del siglo', antes: 'calculo-maestro',
    resumen: 'Fischer a los 13 años, Nueva York 1956: dejar la dama para ganar con el resto.',
    partida: { blancas: 'Donald Byrne', negras: 'Robert Fischer', lugar: 'Nueva York, 1956' },
    capitulos: [{
      titulo: 'Un alfil en lugar de la dama', bando: 'black', acaba: 'mate',
      texto: ['Hans Kmoch la bautizó así en una revista poco después. Juegas en el lugar de un niño de 13 años contra uno de los mejores maestros de Estados Unidos.'],
      linea: 'Cf3 Cf6 c4 >g6 Cc3 >Ag7 d4 >O-O Af4 >d5 Db3 >dxc4 Dxc4 >c6 e4 >Cbd7 Td1 >Cb6 Dc5 >Ag4 Ag5 {Mueve dos veces la misma pieza y deja al rey en el centro.} {?Hay una casilla en la orilla que lo cambia todo.} >Ca4! {Si el caballo de c3 toma, [Cxe4] recupera con ventaja.} Da3 >Cxc3 bxc3 >Cxe4 {El centro desaparece y el rey blanco sigue ahí.} Axe7 >Db6 Ac4 >Cxc3 {No teme al ataque: calcula más lejos.} Ac5 >Tfe8+ Rf1 {La dama negra está atacada, y el caballo también.} {?La jugada que hizo famosa la partida.} >Ae6! {Deja la dama. Si toman el alfil de e6, hay mate ahogado a la vista.} Axb6 {Acepta. Ahora empieza el molino.} >Axc4+ Rg1 >Ce2+ Rf1 >Cxd4+ {Cada jaque a la descubierta gana algo más.} Rg1 >Ce2+ Rf1 >Cc3+ Rg1 >axb6 {Ya hay material de sobra por la dama.} Db4 >Ta4 {Defiende y ataca.} Dxb6 >Cxd1 h3 >Txa2 Rh2 >Cxf2 Te1 >Txe1 Dd8+ >Af8 Cxe1 >Ad5 {Torre, dos alfiles y un caballo coordinados contra una dama sola.} Cf3 >Ce4 Db8 >b5 h4 >h5 Ce5 >Rg7 Rg1 >Ac5+ Rf1 >Cg3+ Re1 >Ab4+ Rd1 >Ab3+ Rc1 >Ce2+ Rb1 >Cc3+ Rc1 >Tc2#',
      cierre: ['Las piezas que trabajan juntas valen más que una dama que trabaja sola. Fischer no buscó material: buscó que todas sus piezas dieran jaque.'],
    }],
  },
  {
    id: 'partida-polugaevsky-nezhmetdinov', area, titulo: 'El rey en d4', antes: 'calculo-maestro',
    resumen: 'Nezhmetdinov con negras, Sochi 1958: sacrificar la dama por la iniciativa.',
    partida: { blancas: 'Lev Polugaevski', negras: 'Rashid Nezhmetdinov', lugar: 'Sochi, 1958' },
    capitulos: [{
      titulo: 'Jugadas tranquilas en medio del fuego', bando: 'black', acaba: 'gana-negras',
      texto: ['Nezhmetdinov decía que esta fue la mejor partida de su vida. Tiene errores de los dos lados, y aun así muestra algo difícil: atacar sin dar jaque en cada turno.'],
      linea: 'd4 >Cf6 c4 >d6 e4 {Se adelanta sin defender el peón.} e5 Cc3 >exd4 Dxd4 >Cc6 Dd2 >g6 b3 >Ag7 Ab2 >O-O Ad3 >Cg4 Cge2 Dh4 {Provoca una debilidad en el enroque.} Cg3 Cge5 O-O f5 f3 >Ah6 {Echa a la dama de su puesto.} Dd1 f4 Cge2 >g5 {Los peones van por el rey.} Cd5 >g4 g3 fxg3 hxg3 >Dh3 f4 >Ae6 Ac2? {Había que mover la dama a c2.} Tf7 Rf2 {El rey sale antes de que se cierre la puerta.} >Dh2+ Re3 >Axd5 cxd5 >Cb4 {Quita al rey la casilla d3.} Th1 {La dama negra está encerrada y parece el fin.} {?No la salves. ¿Qué abres?} >Txf4! {La dama a cambio de abrir todas las líneas hacia el rey. Las demás jugadas son mucho peores.} Txh2 {No hay nada mejor.} >Tf3+ {La torre no se puede tomar: el caballo da mate o recupera todo.} Rd4 Ag7 {Una jugada silenciosa con una dama de menos. Es la más admirada de la partida. Stockfish prefiere dar jaque en c5 enseguida.} a4? {Pierde. Con el caballo a g1 el rey tendría una casilla y las blancas resistían.} >c5+ dxc6 >bxc6 Ad3 >Cexd3+ Rc4 >d5+ exd5 >cxd5+ Rb5 >Tb8+ Ra5 >Cc6+',
      cierre: ['El motor corrige varias de estas jugadas. En una partida real, el que tiene la iniciativa obliga al otro a resolver un problema nuevo en cada turno.'],
    }],
  },
  {
    id: 'partida-botvinnik-tal', area, titulo: 'Un caballo para despertar a todos', antes: 'compensacion',
    resumen: 'Tal con negras, campeonato del mundo 1960: entregar una pieza por actividad.',
    partida: { blancas: 'Mijaíl Botvinnik', negras: 'Mijaíl Tal', lugar: 'Moscú, 1960' },
    capitulos: [{
      titulo: 'El caballo en f4', bando: 'black', acaba: 'gana-negras',
      texto: ['Sexta partida del campeonato. El público hizo tanto ruido que tuvieron que mover la mesa a un cuarto cerrado.', 'Los análisis demostraron que el sacrificio no era del todo correcto. Botvinnik no encontró la refutación con el reloj corriendo.'],
      linea: 'c4 Cf6 Cf3 >g6 g3 >Ag7 Ag2 >O-O d4 >d6 Cc3 >Cbd7 O-O >e5 e4 >c6 h3 >Db6 d5 >cxd5 cxd5 >Cc5 Ce1 >Ad7 Cd3 >Cxd3 Dxd3 >Tfc8 {Las torres toman la columna abierta.} Tb1 Ch5 Ae3 >Db4 De2 >Tc4 Tfc1 >Tac8 Rh2 >f5 {Abre el segundo frente.} exf5 >Axf5 Ta1 {?Tal quería más actividad para el alfil de g7. ¿Qué entregó?} Cf4 {El caballo por un peón. Abre la diagonal larga.} gxf4 >exf4 Ad2? {El error. Con a3 las blancas se defendían.} >Dxb2 Tab1 >f3 {Golpe tras golpe: ataca la dama y abre el alfil.} Txb2? {Había que tomar el peón con el alfil.} >fxe2 Tb3 >Td4 {Amenaza bajar a d1, y el peón está a punto de coronar.} Ae1 >Ae5+ Rg1 Af4 Cxe2 >Txc1 Cxd4 >Txe1+ Af1 >Ae4 {Dos alfiles y torre contra un ejército clavado.} Ce2 >Ae5 f4 >Af6 Txb7 >Axd5 Tc7 >Axa2 Txa7 >Ac4 {Clava y gana material. El resto es técnica.} Ta8+ >Rf7 Ta7+ Re6 Ta3 >d5 Rf2 >Ah4+ Rg2 >Rd6 Cg3 >Axg3 Axc4 >dxc4 Rxg3 >Rd5 Ta7 >c3 Tc7 >Rd4',
      cierre: ['Compensación es lo que recibes a cambio del material: actividad, tiempo, un rey expuesto. No es lo mismo que ventaja, y hay que usarla antes de que se evapore.'],
    }],
  },
  {
    id: 'partida-tal-larsen', area, titulo: 'Un caballo en d5', antes: 'compensacion',
    resumen: 'Tal, Bled 1965: decidir con intuición lo que no se puede calcular entero.',
    partida: { blancas: 'Mijaíl Tal', negras: 'Bent Larsen', lugar: 'Bled, 1965' },
    capitulos: [{
      titulo: 'Abrir la columna del rey', acaba: 'gana-blancas',
      texto: ['Décima y última partida del duelo de candidatos, con el marcador empatado. Tal pensó casi una hora en el sacrificio. No lo calculó todo: juzgó que sus piezas estarían mejor.'],
      linea: 'e4 c5 Cf3 Cc6 d4 cxd4 Cxd4 e6 >Cc3 d6 >Ae3 Cf6 >f4 Ae7 >Df3 O-O >O-O-O Dc7 >Cdb5 Db8 >g4 a6 >Cd4 Cxd4 >Axd4 b5 >g5 Cd7 >Ad3 b4 {?El caballo está atacado. Tal no lo retiró. ¿A dónde fue?} Cd5 {Entrega el caballo para abrir la columna e y las diagonales.} exd5 >exd5 {La amenaza es capturar en h7 y dar mate.} f5 {Con g6 la defensa era más dura.} Tde1 Tf7? {Larsen se equivoca. El alfil a d8 era mejor.} >h4 Ab7 Axf5 {Otra pieza.} Txf5 >Txe7 Ce5 {Devuelve material para respirar.} >De4 Df8 >fxe5 Tf4 >De3 Tf3 >De2 Dxe7 >Dxf3 dxe5 >Te1 {El material está igualado, y tu alfil y tu peón de d5 dominan.} Td8 >Txe5 Dd6 >Df4 {Aprovecha que la primera fila negra está débil.} Tf8 >De4 b3 >axb3 Tf1+ >Rd2 Db4+ >c3 Dd6 >Ac5 {Desvía a la dama.} Dxc5 >Te8+ Tf8 >De6+ Rh8 >Df7',
      cierre: ['Cuando no se puede calcular todo, pregunta: ¿cuántas de mis piezas participan?, ¿cuántas suyas?, ¿puedo parar si algo sale mal?'],
    }],
  },
  {
    id: 'partida-petrosian-spassky', area, titulo: 'La calidad y la dama', antes: 'evaluar-completo',
    resumen: 'Petrosián, campeonato del mundo 1966: entregar una torre por un alfil y terminar con un golpe simple.',
    partida: { blancas: 'Tigrán Petrosián', negras: 'Borís Spaski', lugar: 'Moscú, 1966' },
    capitulos: [{
      titulo: 'Casillas claras', acaba: 'gana-blancas',
      texto: ['Se llama calidad a la diferencia entre una torre y una pieza menor, es decir, un caballo o un alfil. Petrosián la entregaba con más gusto que nadie.'],
      linea: 'Cf3 Cf6 g3 g6 c4 Ag7 Ag2 O-O O-O Cc6 >Cc3 d6 >d4 a6 >d5 Ca5 >Cd2 c5 >Dc2 e5 >b3 {El caballo negro queda lejos del juego en a5.} Cg4 >e4 f5 >exf5 gxf5 >Cd1 b5 >f3 e4 >Ab2 exf3 >Axf3 Axb2 >Dxb2 Ce5 >Ae2 {Prepara un salto del caballo a e3 y luego a f5.} f4 gxf4 {Invita a las negras a ganar la calidad.} Ah3 {Acepta la invitación.} {?¿Mueves la torre?} >Ce3! {No. Deja la torre y se queda con todas las casillas claras.} Axf1 >Txf1 Cg6 >Ag4 {Un alfil sin rival de su color.} Cxf4 Txf4 {La segunda calidad. Stockfish prefiere llevar antes el caballo a e4, pero las dos jugadas ganan.} Txf4 >Ae6+ Tf7 >Ce4 {Los dos caballos y el alfil rodean al rey.} Dh4 >Cxd6 Dg5+ >Rh1 Ta7 >Axf7+ Txf7 {?Un golpe pequeño para terminar.} >Dh8+! {Si el rey toma, el caballo en f7 da jaque y recupera la dama con una pieza de más.}',
      cierre: ['Una torre necesita columnas abiertas para valer cinco. Sin ellas, un alfil dueño de un color puede valer más.'],
    }],
  },
  {
    id: 'partida-fischer-spassky', area, titulo: 'La sexta partida de Reikiavik', antes: 'crear-plan',
    resumen: 'Fischer, campeonato del mundo 1972: jugar lo contrario de siempre y ganar sin una sola duda.',
    partida: { blancas: 'Robert Fischer', negras: 'Borís Spaski', lugar: 'Reikiavik, 1972' },
    capitulos: [{
      titulo: 'Peones colgantes', acaba: 'gana-blancas',
      texto: ['Fischer casi siempre abría con el peón de rey. Aquí eligió el gambito de dama. Cuentan que Spaski aplaudió al final junto con el público.', 'Los peones negros de c5 y d5, juntos y sin vecinos, se llaman peones colgantes. Pueden ser fuertes o un blanco fácil.'],
      linea: 'c4 e6 Cf3 d5 d4 Cf6 >Cc3 Ae7 >Ag5 O-O >e3 h6 >Ah4 b6 >cxd5 {Fija la estructura.} Cxd5 >Axe7 Dxe7 >Cxd5 exd5 >Tc1 Ae6 >Da4 c5 >Da3 {Clava el peón de c5 contra la dama.} Tc8 >Ab5 {Provoca a6 para debilitar la sexta fila.} a6 >dxc5 bxc5 {Aquí están los peones colgantes.} >O-O Ta7 >Ae2 Cd7 >Cd4 {Ofrece cambiar al alfil bueno de las negras.} Df8 >Cxe6 fxe6 {?El centro negro parece firme.} >e4 {Lo golpea de frente.} d4 {Cierra, y deja al alfil blanco dueño de la diagonal hacia e6.} >f4 De7 >e5 {El caballo negro se queda sin casillas.} Tb8 >Ac4 {Contra e6.} Rh8 >Dh3 Cf8 >b3 {Asegura todo antes de abrir la posición.} a5 >f5 {La ruptura decisiva.} exf5 >Txf5 Ch7 >Tcf1 Dd8 >Dg3 Te7 >h4 {Le quita g5 al caballo.} Tbb7 >e6 Tbc7 >De5 {La dama en el centro. Las negras solo pueden esperar.} De8 >a4 {Fischer también espera: muestra que no hay defensa.} Dd8 >T1f2 De8 >T2f3 Dd8 >Ad3 {La diagonal hacia h7.} De8 >De4 Cf6 >Txf6 {Rompe el enroque.} gxf6 >Txf6 Rg8 >Ac4 Rh8 >Df4',
      cierre: ['Plan completo: provocar una debilidad, cambiar la mejor pieza rival, fijar los peones, abrir la columna f y entrar.'],
    }],
  },
  {
    id: 'partida-karpov-kasparov', area, titulo: 'El pulpo', antes: 'casillas-debiles',
    resumen: 'Kaspárov con negras, campeonato del mundo 1985: un caballo en d3 que paraliza a seis piezas.',
    partida: { blancas: 'Anatoli Kárpov', negras: 'Garri Kaspárov', lugar: 'Moscú, 1985' },
    capitulos: [{
      titulo: 'Un caballo en la sexta fila', bando: 'black', acaba: 'gana-negras',
      texto: ['Partida 16. Kaspárov entrega un peón en la apertura. Años después se encontró cómo refutarlo, pero ese día nadie lo vio.', 'Un caballo clavado en el campo rival se conoce como pulpo: tiene ocho tentáculos.'],
      linea: 'e4 c5 Cf3 e6 d4 cxd4 Cxd4 Cc6 Cb5 d6 c4 >Cf6 C1c3 >a6 Ca3 d5 {El gambito.} cxd5 >exd5 exd5 >Cb4 Ae2 >Ac5 {Desarrolla en lugar de recuperar el peón.} O-O >O-O Af3 >Af5 {Controla d3, la casilla de la partida.} Ag5 >Te8 Dd2 {Permite la siguiente jugada.} >b5 {Encierra a los caballos blancos en la orilla.} Tad1 >Cd3 {El pulpo. Separa a las torres del resto del ejército.} Cab1 >h6 Ah4 >b4 Ca4 >Ad6 {Le quita casillas al caballo de a4, que ya no podrá volver.} Ag3 >Tc8 b3 >g5 {Quita también f4. Cada jugada cierra una puerta.} Axd6 >Dxd6 g3 Cd7 {Prepara reforzar al caballo desde e5.} Ag2 >Df6 a3 >a5 axb4 >axb4 Da2 >Ag6 d6 >g4 {Impide que un peón eche al caballo.} Dd2 >Rg7 f3 >Dxd6 fxg4 >Dd4+ {La posición blanca se derrumba.} Rh1 >Cf6 Tf4 >Ce4 Dxd3 >Cf2+ Txf2 >Axd3 {El caballo cayó, y con él la dama blanca.} Tfd2 >De3 Txd3 >Tc1 Cb2 >Df2 Cd2 >Txd1+ Cxd1 >Te1+',
      cierre: ['Mide un caballo por lo que impide. Este no capturó nada durante veinte jugadas y ganó la partida.'],
    }],
  },
  {
    id: 'partida-short-timman', area, titulo: 'El rey también ataca', antes: 'rey-activo',
    resumen: 'Short, Tilburg 1991: con damas y torres en el tablero, el rey camina hasta g5.',
    partida: { blancas: 'Nigel Short', negras: 'Jan Timman', lugar: 'Tilburg, 1991' },
    capitulos: [{
      titulo: 'Dominio total', acaba: 'gana-blancas',
      texto: ['En el medio juego el rey se esconde. Hay una excepción: cuando el rival no tiene cómo molestarlo.'],
      linea: 'e4 Cf6 >e5 Cd5 >d4 d6 >Cf3 g6 >Ac4 Cb6 >Ab3 Ag7 >De2 Cc6 >O-O O-O >h3 {Evita la clavada en g4.} a5 >a4 dxe5 >dxe5 Cd4 >Cxd4 Dxd4 >Te1 e6 >Cd2 Cd5 >Cf3 Dc5 >De4 Db4 >Ac4 Cb6 >b3 {No teme los peones doblados.} Cxc4 >bxc4 Te8 >Td1 {La única columna abierta es suya.} Dc5 Dh4 {La dama se acerca al rey.} b6 >Ae3 Dc6 >Ah6 {Cambia al defensor.} Ah8 >Td8 {La torre invade.} Ab7 >Tad1 Ag7 >T8d7 Tf8 >Axg7 Rxg7 >T1d4 Tae8 Df6+ Rg8 {Las negras no tienen ninguna jugada activa. Pero, ¿cómo se remata? Hace falta otra pieza cerca de g7.} h4 h5 >Rh2 {El comienzo de una idea increíble.} Tc8? >Rg3 {El rey viene en persona.} Tce8 >Rf4 {Destino: h6, para dar mate en g7.} Ac8 {?Sigue caminando.} >Rg5! {No se puede evitar que llegue a h6. Timman se rindió.}',
      cierre: ['Cuando el rival está paralizado, busca tu peor pieza y llévala al ataque. Aquí la peor pieza era el rey.'],
    }],
  },
  {
    id: 'partida-kasparov-topalov', area, titulo: 'La inmortal de Kaspárov', antes: 'calculo-maestro',
    resumen: 'Kaspárov, Wijk aan Zee 1999: una torre entregada quince jugadas antes del final.',
    partida: { blancas: 'Garri Kaspárov', negras: 'Veselin Topálov', lugar: 'Wijk aan Zee, 1999' },
    capitulos: [{
      titulo: 'Cazar al rey hasta la primera fila', acaba: 'gana-blancas',
      texto: ['El rey negro viaja de b8 a e1. Kaspárov dijo que vio la posición final cuando sacrificó la torre. Es, quizá, el mejor ejemplo moderno de cálculo largo.'],
      linea: 'e4 d6 >d4 Cf6 >Cc3 g6 >Ae3 Ag7 >Dd2 c6 >f3 b5 >Cge2 Cbd7 >Ah6 Axh6 >Dxh6 Ab7 >a3 e5 >O-O-O De7 >Rb1 {Aseguró a su rey antes de empezar.} a6 >Cc1 O-O-O >Cb3 exd4 >Txd4 c5 >Td1 Cb6 >g3 Rb8 >Ca5 {Un caballo molesto junto al rey.} Aa8 >Ah3 d5 >Df4+ Ra7 >The1 {Todas las piezas blancas están listas.} d4 >Cd5 Cbxd5 >exd5 Dd6 {?Con las damas enfrentadas, muchos pensaron que venía un cambio.} >Txd4! {La primera torre.} cxd4? {Aceptar la torre es el error. Acercar el rey a b6, aunque parezca raro, mantenía el equilibrio.} >Te7+! {La segunda. No se puede tomar: la dama entra con mate.} Rb6 >Dxd4+ Rxa5 >b4+ Ra4 {El rey negro ya cruzó medio tablero.} >Dc3 {Amenaza mate.} Dxd5 >Ta7 Ab7 >Txb7 Dc4 {?Tu dama y tu torre están en el aire.} >Dxf6 {Toma el caballo y sigue amenazando.} Rxa3? {El paso que faltaba. Había defensa con la torre a d1.} >Dxa6+ Rxb4 >c3+! {Quita la última casilla.} Rxc3 >Da1+ Rd2 >Db2+ Rd1 {El rey está en la primera fila blanca.} {?No hay mate de dama. Pero hay una jugada de alfil.} >Af1! {Amenaza mate y ataca a la dama. El alfil no se puede tomar.} Td2 >Td7! {Clava y desvía. Todo cuelga y nada se puede capturar.} Txd7 >Axc4 bxc4 >Dxh8 {Dama contra torre y peones: ganado.} Td3 >Da8 c3 >Da4+ Re1 >f4 f5 >Rc1 Td2 >Da7',
      cierre: ['Cálculo largo no es ver todas las ramas. Es ver una rama forzada donde el rival tiene una o dos respuestas cada vez, y llegar hasta el fondo.'],
    }],
  },
] satisfies Estudio[];
