import type { Estudio } from '../formato.ts';

const area = 'Aperturas' as const;
export default [
  {
    id: 'siciliana', area, titulo: 'La defensa siciliana', antes: 'primer-repertorio',
    resumen: 'Pelear desde el primer movimiento con una estructura distinta: el peón c por el peón d.',
    capitulos: [
      {
        titulo: 'El cambio que define todo', bando: 'black', vale: 'igual', acaba: 'igual',
        texto: ['Es la respuesta más jugada contra el peón de rey. Cambias un peón de la orilla por uno del centro. A cambio, el blanco se desarrolla más rápido.'],
        linea: 'e4 >c5 {Controla d4 sin copiar al blanco.} Cf3 >d6 d4 >cxd4 {Este es el trato: tu peón de c por su peón de d. Ahora tienes dos peones centrales y él solo uno.} Cxd4 >Cf6 {Ataca e4 y obliga al caballo a salir a c3, donde le tapa el camino al peón de c.} Cc3 a6 {La variante Najdorf. Quita b5 a las piezas blancas y prepara b5 propio.} Ae2 >e5 {Echa al caballo y gana espacio. Deja un hueco en d5, y sabes que tendrás que vigilarlo.} Cb3 >Ae7 O-O >O-O',
        cierre: ['Tu columna es la c, medio abierta. Tu avance soñado es d5. El blanco va a buscar el ataque en el flanco de rey.'],
      },
      {
        titulo: 'El dragón y el ataque yugoslavo', vale: 'igual', acaba: 'mejor-blancas',
        texto: ['En el dragón el alfil negro sale a g7. El blanco enroca largo y lanza los peones de la derecha. Los dos atacan al rey contrario y gana el que llega primero.'],
        linea: 'e4 c5 Cf3 d6 d4 cxd4 Cxd4 Cf6 Cc3 g6 >Ae3 Ag7 >f3 {Protege e4 y evita que un caballo llegue a g4.} O-O >Dd2 {Apunta a h6 para cambiar al alfil que defiende al rey negro.} Cc6 >Ac4 {Vigila f7 y frena d5.} Ad7 >O-O-O {Los reyes quedan en lados opuestos. Ahora cada turno cuenta.} Ce5 >Ab3 Tc8 >h4 {El plan completo: h5, abrir la columna h, cambiar los alfiles con h6.}',
        cierre: ['Con enroques opuestos no se pierde tiempo defendiendo lo que no es urgente. Compara: ¿cuántas jugadas le faltan a él y cuántas a ti?'],
      },
      {
        titulo: 'El sacrificio en c3', bando: 'black', fen: '2rq1rk1/pp1bppb1/3p1np1/4n2p/3NP2P/1BN1BP2/PPPQ2P1/2KR3R b - - 0 1', acaba: 'igual',
        texto: ['Un recurso que toda persona que juegue la siciliana debe conocer: entregar la torre por el caballo de c3 para romper el enroque largo.', 'No siempre gana, pero cambia quién ataca.'],
        linea: '{?El caballo de tu lado está bien colocado para saltar. ¿A dónde?} >Cc4 {Ataca la dama y el alfil.} Axc4 >Txc4 {La torre toma la columna y mira a c3.} Rb1 >b5 {Los peones también atacan.}',
      },
    ],
  },
  {
    id: 'francesa', area, titulo: 'La defensa francesa', antes: 'primer-repertorio',
    resumen: 'Una cadena de peones, un alfil encerrado y dos lugares donde golpear.',
    capitulos: [
      {
        titulo: 'Atacar la base de la cadena', bando: 'black', vale: 'igual', acaba: 'igual',
        texto: ['Los peones blancos de d4 y e5 forman una cadena. La base es d4: si cae, lo demás se afloja.'],
        linea: 'e4 >e6 d4 >d5 e5 >c5 {Contra la base, de inmediato.} c3 >Cc6 {Otro atacante para d4.} Cf3 >Db6 {Y otro más. También mira a b2.} Ae2 >cxd4 cxd4 >Cge7 {Este caballo va a f5 para atacar d4 por cuarta vez.} Cc3 >Cf5 Ca4 >Da5+',
        cierre: ['Tu problema es el alfil de c8, encerrado por el peón de e6. Busca cambiarlo o sacarlo por d7 y b5.'],
      },
      {
        titulo: 'El segundo golpe: f6', bando: 'black', acaba: 'igual', vale: 'igual',
        texto: ['Cuando ya presionaste la base, puedes golpear la punta de la cadena con el peón de f.'],
        linea: 'e4 e6 d4 d5 Cd2 {La variante Tarrasch: el caballo no tapa al peón de c.} >Cf6 e5 >Cfd7 Ad3 >c5 c3 >Cc6 Ce2 >cxd4 cxd4 >f6 {Golpea la punta. Si toma, tu caballo y tu alfil respiran.} exf6 >Cxf6 {El peón de e6 queda atrasado, pero todas tus piezas juegan.} O-O >Ad6',
      },
      {
        titulo: 'La trampa del regalo griego', vale: 'mejor-blancas', acaba: 'gana-blancas',
        fen: 'rnbq1rk1/pp1nbppp/4p3/2ppP3/3P3P/2NB1N2/PPP2PP1/R1BQK2R w KQ - 0 1',
        texto: ['En la francesa el caballo negro se va de f6 y nadie cuida h7. Con el peón ya en h4, el sacrificio clásico funciona.'],
        linea: '{?Tu alfil mira a h7. ¿Vale la pena?} >Axh7+ {El regalo griego. Se conoce desde el siglo XVII.} Rxh7 >Cg5+ {Si el alfil toma el caballo, la columna h se abre con jaque.} Rg8 (Axg5 hxg5+ Rg8 Dh5 {Y no hay cómo tapar la columna h.}) >Dh5 {Amenaza mate en h7.} Axg5 >hxg5',
        cierre: ['Lista para revisar: alfil en d3, caballo que llega a g5, dama que llega a h5 y ningún defensor que alcance f6 o f5.'],
      },
    ],
  },
  {
    id: 'caro-kann', area, titulo: 'La defensa Caro-Kann', antes: 'primer-repertorio',
    resumen: 'La solidez de la francesa sin encerrar al alfil.',
    capitulos: [
      {
        titulo: 'El alfil sale primero', bando: 'black', vale: 'igual', acaba: 'igual',
        texto: ['Con el peón en c6 también apoyas d5, pero el alfil de c8 conserva su diagonal. Sácalo antes de jugar e6.'],
        linea: 'e4 >c6 d4 >d5 Cc3 >dxe4 Cxe4 >Af5 {La idea de toda la defensa.} Cg3 >Ag6 h4 {Amenaza atrapar al alfil.} >h6 {Le abre una casilla de escape.} Cf3 >Cd7 {Cuida e5 antes de que llegue el caballo blanco.} h5 >Ah7 Ad3 >Axd3 Dxd3 >e6 {Ahora sí. Tu posición no tiene debilidades.}',
      },
      {
        titulo: 'El avance', bando: 'black', vale: 'igual', acaba: 'igual',
        texto: ['El blanco gana espacio. Tu respuesta es la misma que en la francesa, pero con el alfil afuera.'],
        linea: 'e4 c6 d4 d5 e5 >Af5 Cf3 >e6 Ae2 {Tranquilo y molesto.} >c5 {Contra la base de la cadena. Gastas un turno de más con este peón y vale la pena.} Ae3 >cxd4 Cxd4 >Ce7 {Va a c6 o a g6.}',
      },
      {
        titulo: 'Un mate que se repite', vale: 'igual', acaba: 'mate',
        texto: ['Un descuido en la quinta jugada termina la partida. Ha pasado incluso entre maestros.'],
        linea: 'e4 c6 d4 d5 Cc3 dxe4 Cxe4 Cd7 >De2 {Parece torpe, porque tapa al alfil. Pero clava algo que todavía no se ve.} Cgf6? {Natural y perdedor.} >Cd6# {El peón de e7 está clavado contra el rey por la dama y no puede tomar.}',
        cierre: ['Antes de cada jugada natural, revisa los jaques del rival. Todos.'],
      },
    ],
  },
  {
    id: 'escandinava-alekhine', area, titulo: 'Escandinava y Alekhine', antes: 'primer-repertorio',
    resumen: 'Dos defensas poco comunes: cómo sacar provecho del tiempo que regalan.',
    capitulos: [
      {
        titulo: 'La dama sale temprano', vale: 'igual', acaba: 'mejor-blancas',
        texto: ['En la escandinava las negras cambian en el centro de inmediato y su dama sale en la segunda jugada. Tú ganas tiempo atacándola.'],
        linea: 'e4 d5 >exd5 Dxd5 >Cc3 {Desarrollas y echas a la dama con la misma jugada.} Da5 >d4 Cf6 >Cf3 c6 {Prepara una retirada para la dama.} >Ac4 Af5 >Ad2 {Amenaza una descubierta contra la dama.} e6 >De2',
      },
      {
        titulo: 'Provocar los peones', vale: 'igual', acaba: 'mejor-blancas',
        texto: ['En la defensa Alekhine el caballo negro invita a tus peones a avanzar, para atacarlos después. Acepta el espacio, pero no de más.'],
        linea: 'e4 Cf6 >e5 Cd5 >d4 d6 >Cf3 {La manera tranquila: con dos peones avanzados basta.} Ag4 >Ae2 e6 >O-O Ae7 >c4 Cb6 >Cc3 O-O >Ae3 {Más espacio y todas las piezas desarrolladas.}',
      },
    ],
  },
  {
    id: 'pirc-moderna', area, titulo: 'Pirc y moderna', antes: 'primer-repertorio',
    resumen: 'El rival te deja todo el centro. Cómo usarlo antes de que lo ataque.',
    capitulos: [
      {
        titulo: 'Centro y ataque simple', vale: 'mejor-blancas', acaba: 'mejor-blancas',
        fen: 'rnbqkb1r/ppp1pp1p/3p1np1/8/3PP3/2N5/PPP2PPP/R1BQKBNR w KQkq - 0 4',
        texto: ['Las negras preparan el fianchetto, que es sacar el alfil a g7, y esperan para golpear tu centro. Tienes tiempo de organizar un ataque directo.'],
        linea: '>Ae3 {Prepara poner la dama detrás.} Ag7 >Dd2 {La batería: dama y alfil hacia h6.} c6 >f3 {Protege e4 y le niega g4 al caballo.} b5 >Cge2 Cbd7 >Ah6 {Cambia al defensor del rey.} Axh6 >Dxh6',
        cierre: ['Así empezó la famosa partida entre Kaspárov y Topálov de 1999, que está entre las comentadas.'],
      },
    ],
  },
] satisfies Estudio[];
