import type { Estudio } from '../formato.ts';

const area = 'Aperturas' as const;
export default [
  {
    id: 'italiana', area, titulo: 'La apertura italiana', antes: 'primer-repertorio',
    resumen: 'El alfil a c4, el centro preparado con calma y dos planes según lo que haga el rival.',
    capitulos: [
      {
        titulo: 'El plan tranquilo', vale: 'igual', acaba: 'igual',
        texto: ['Es una de las aperturas más antiguas y hoy la juegan los mejores del mundo. La idea es apuntar a f7, enrocar pronto y preparar el avance [d4] sin prisa.'],
        linea: 'e4 e5 >Cf3 {Desarrolla y ataca el peón de e5.} Cc6 >Ac4 {El alfil mira a f7, la casilla que solo defiende el rey.} Ac5 >c3 {Prepara d4. El peón también le deja una casilla de retirada al alfil.} Cf6 >d3 {Modesto y sólido. Primero se termina el desarrollo.} d6 >O-O O-O >Te1 {La torre apoya al peón de e4, para que el caballo quede libre de cuidarlo.} a6 {Prepara una retirada para el alfil.} >a4 {Gana espacio y frena b5.} Aa7 >h3 {Impide que un alfil clave a tu caballo.} h6 >Cbd2 {Este caballo tiene un viaje por delante: f1 y luego g3 o e3, apuntando a f5.} Te8 >Cf1',
        cierre: ['Tus dos planes: avanzar d4 cuando esté bien preparado, o llevar el caballo a g3 y buscar f5.', 'Si no sabes qué hacer, revisa cuál pieza todavía no juega.'],
      },
      {
        titulo: 'Abrir el centro con d4', vale: 'igual', acaba: 'igual',
        texto: ['La versión antigua abre el juego enseguida. Hay que conocerla porque es donde más partidas se ganan y se pierden rápido.'],
        linea: 'e4 e5 Cf3 Cc6 Ac4 Ac5 c3 Cf6 >d4 {Ocupa el centro con ganancia de tiempo: ataca al alfil.} exd4 >cxd4 Ab4+ {El jaque evita que te adueñes del centro.} >Ad2 {Lo más seguro. Desarrolla y ofrece el cambio.} Axd2+ >Cbxd2 d5 {La respuesta correcta: romper el centro antes de que avance.} >exd5 Cxd5 {Quedas con un peón aislado en d4. A cambio, tus piezas salen rápido.} >O-O O-O >Te1',
        cierre: ['Contra un centro de dos peones, el remedio casi siempre es romperlo con el peón de la dama.'],
      },
      {
        titulo: 'La clavada que no clava', vale: 'igual', acaba: 'mejor-blancas',
        texto: ['El rival clava tu caballo contra la dama y se siente seguro. Pero si al moverlo das mate, la clavada no vale nada. Se conoce como mate de Légal, por un jugador francés del siglo XVIII.'],
        linea: 'e4 e5 Cf3 Cc6 Ac4 d6 Cc3 Ag4 h3 Ah5? {Mantiene la clavada. Debía cambiar en f3.} {?El caballo de f3 está clavado contra la dama. ¿De verdad?} >Cxe5! {La dama queda en el aire a propósito.} Cxe5 (Axd1 Axf7+ Re7 Cd5# {Si toma la dama, tres piezas menores dan mate.}) >Dxh5 {La dama toma el alfil, que se quedó sin defensa.} Cxc4 >Db5+ {Jaque y ataque al caballo.} c6 >Dxc4 {Un peón de más y mejor desarrollo.}',
        cierre: ['Antes de creer en una clavada, calcula qué pasa si la pieza se mueve de todos modos.'],
      },
    ],
  },
  {
    id: 'dos-caballos', area, titulo: 'La defensa de los dos caballos', antes: 'primer-repertorio',
    resumen: 'Qué hacer cuando el caballo salta a g5 y todo apunta a f7.',
    capitulos: [
      {
        titulo: 'Entregar un peón por actividad', bando: 'black', vale: 'igual', acaba: 'igual',
        texto: ['Juegas con las negras. El blanco ataca f7 con dos piezas en la cuarta jugada. Parece grave y no lo es, si respondes en el centro.'],
        linea: 'e4 e5 Cf3 Cc6 Ac4 >Cf6 {Desarrolla y ataca e4, en lugar de copiar al rival.} Cg5 {Dos piezas contra f7.} >d5 {La única manera buena de tapar al alfil.} exd5 {?Tomar con el caballo es natural y peligroso. ¿Qué hay en su lugar?} >Ca5 {Ataca al alfil. Entregas un peón y ganas tiempo con cada jugada.} Ab5+ >c6 dxc6 >bxc6 Ae2 {El alfil tiene que retroceder.} >h6 {Y también el caballo.} Cf3 >e4 Ce5 >Ad6 {Todas tus piezas salen atacando algo. Eso vale el peón.}',
        cierre: ['Una inversión típica: un peón a cambio de que el rival mueva sus piezas dos y tres veces.'],
      },
      {
        titulo: 'Lo que pasa si tomas en d5', bando: 'white', vale: 'igual', acaba: 'mejor-blancas',
        texto: ['Ahora con las blancas. El sacrificio se conoce como hígado frito desde el siglo XIX. El rey negro sale a pasear al centro.'],
        linea: 'e4 e5 Cf3 Cc6 Ac4 Cf6 Cg5 d5 exd5 Cxd5? {Natural, y le da al blanco un ataque muy fuerte.} >d4 {Abre el centro antes de sacrificar. También se puede entrar con [Cxf7] enseguida.} exd4 >O-O Ae7 {?El rey negro está a una jugada de enrocar. ¿Se puede impedir?} >Cxf7 {Ahora o nunca.} Rxf7 >Df3+ {Jaque y ataque al caballo de d5.} Re6 {El rey tiene que defenderlo en persona.} >Te1+',
      },
    ],
  },
  {
    id: 'espanola', area, titulo: 'La apertura española', antes: 'primer-repertorio',
    resumen: 'La más estudiada de todas: presionar e5 desde lejos y maniobrar durante veinte jugadas.',
    capitulos: [
      {
        titulo: 'Por qué el alfil va a b5', vale: 'igual', acaba: 'igual',
        texto: ['El alfil ataca al caballo que defiende e5. No gana el peón todavía, pero obliga al rival a pensar en esa amenaza en cada jugada.'],
        linea: 'e4 e5 Cf3 Cc6 >Ab5 a6 {Pregunta qué quiere el alfil.} (Cf6 {La defensa berlinesa, muy sólida.} O-O Cxe4 d4 Cd6 Axc6 dxc6 dxe5 Cf5 Dxd8+ Rxd8 {Sin damas desde la octava jugada. Es difícil ganarle a esta posición.}) >Aa4 {Mantiene la presión.} Cf6 >O-O Ae7 >Te1 {Ahora sí hay amenaza: tomar en c6 y después en e5.} b5 >Ab3 d6 >c3 {Prepara d4 y le abre una casilla al alfil.} O-O >h3 {Evita la clavada en g4 antes de avanzar d4.} Ca5 >Ac2 {El alfil se conserva: será importante contra el rey.} c5 >d4 {El centro completo.} Dc7',
        cierre: ['Los dos bandos tienen todas las piezas y nadie ha cambiado nada. Por eso esta apertura enseña a maniobrar.'],
      },
      {
        titulo: 'La trampa del peón de e5', vale: 'igual', acaba: 'mejor-negras', bando: 'black',
        texto: ['Tomar el peón de e5 demasiado pronto no gana nada. Juegas con las negras y lo compruebas.'],
        linea: 'e4 e5 Cf3 Cc6 Ab5 a6 Axc6 dxc6 {Retoma hacia el lado que abre a tus alfiles y a tu dama.} Cxe5 {Parece un peón gratis.} >Dd4 {Doble ataque: al caballo y al peón de e4.} Cf3 >Dxe4+ De2 >Dxe2+ Rxe2 {Recuperaste el peón y tienes la pareja de alfiles.}',
      },
      {
        titulo: 'El contraataque de Marshall', bando: 'black', vale: 'igual', acaba: 'igual',
        texto: ['Frank Marshall lo jugó contra Capablanca en 1918. Entregas un peón y las piezas negras apuntan todas al rey.'],
        linea: 'e4 e5 Cf3 Cc6 Ab5 a6 Aa4 Cf6 O-O Ae7 Te1 b5 Ab3 >O-O {Enrocar antes que d6 deja abierta la sorpresa.} c3 >d5 {El sacrificio.} exd5 >Cxd5 Cxe5 >Cxe5 Txe5 >c6 {Defiende el caballo y no se apura.} d4 >Ad6 {Ataca la torre y mira a h2.} Te1 >Dh4 {Obliga a debilitar el enroque.} g3 >Dh3 {Quedan casillas claras abiertas y tu alfil de c8 va para allá.}',
        cierre: ['Capablanca lo refutó sobre el tablero aquel día, pero con más de cien años de análisis se considera correcto. La partida está entre las comentadas.'],
      },
    ],
  },
  {
    id: 'escocesa', area, titulo: 'La apertura escocesa', antes: 'primer-repertorio',
    resumen: 'Abrir el centro en la tercera jugada y jugar sin teoría interminable.',
    capitulos: [
      {
        titulo: 'Centro abierto desde el inicio', vale: 'igual', acaba: 'igual',
        texto: ['En lugar de presionar e5, lo eliminas. Las posiciones se abren pronto y cada desarrollo cuenta.'],
        linea: 'e4 e5 Cf3 Cc6 >d4 exd4 >Cxd4 Cf6 >Cxc6 {Cambia para poder avanzar e5.} bxc6 >e5 {Echa al caballo.} De7 {Ataca el peón antes de mover el caballo.} >De2 Cd5 >c4 Aa6 {Clava el peón de c4 contra la dama.} >b3 {Protege. Las dos partes tienen piezas incómodas y mucho por resolver.}',
      },
      {
        titulo: 'El alfil a c5', vale: 'igual', acaba: 'igual',
        texto: ['La otra defensa natural: atacar enseguida el caballo de d4.'],
        linea: 'e4 e5 Cf3 Cc6 d4 exd4 Cxd4 Ac5 >Ae3 {Defiende y pone una pequeña trampa al alfil negro.} Df6 {Suma otro atacante.} >c3 {Todo queda protegido por un peón.} Cge7 >Ac4 {Desarrolla mirando a f7. Ahora toca enrocar.} Ce5 >Ae2 O-O >O-O',
      },
    ],
  },
  {
    id: 'gambito-de-rey', area, titulo: 'El gambito de rey', antes: 'castigar',
    resumen: 'La apertura romántica: entregar un peón para abrir la columna f, y cómo se le responde.',
    capitulos: [
      {
        titulo: 'Aceptarlo y defenderse bien', bando: 'black', vale: 'mejor-negras', acaba: 'igual',
        fen: 'rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR b KQkq - 0 2',
        texto: ['Durante el siglo XIX se consideraba cobarde no aceptar el peón. Hoy se acepta porque es bueno, si después devuelves el material en el momento justo.'],
        linea: '>exf4 Cf3 >d5 {No te aferres al peón. Abre tus líneas.} exd5 >Cf6 {No retomes con la dama: perderías tiempo.} Ac4 >Cxd5 O-O >Ae7 {Vas a enrocar en la jugada siguiente. Ya no hay ataque.} Axd5 >Dxd5 Cc3 >Dd8',
        cierre: ['Contra un gambito, muchas veces lo mejor es tomar el peón y devolverlo a cambio de un desarrollo completo.'],
      },
      {
        titulo: 'Un rey sin peón de f', bando: 'black', vale: 'igual', acaba: 'mejor-negras',
        texto: ['La columna f que abre el blanco también es una puerta hacia su propio rey.'],
        linea: 'e4 e5 f4 >exf4 g3? {Quiere recuperar el peón deprisa.} >fxg3 hxg3 >d5 {Abre la diagonal del alfil y el centro a la vez.} exd5 >Dxd5 {La dama ataca la torre de h1 y no hay caballo que la eche de inmediato.} Df3 >De5+ De2 >Dxe2+ Axe2 >Ad6',
      },
    ],
  },
  {
    id: 'petrov', area, titulo: 'La defensa Petrov', antes: 'primer-repertorio',
    resumen: 'Responder a un ataque con otro ataque, y la trampa que hay que conocer.',
    capitulos: [
      {
        titulo: 'La simetría que no se debe copiar', vale: 'igual', acaba: 'gana-blancas',
        texto: ['Las negras atacan e4 en lugar de defender e5. El orden de las capturas importa mucho.'],
        linea: 'e4 e5 Cf3 Cf6 >Cxe5 Cxe4 {Copiar es arriesgado. Lo correcto era echar primero al caballo con d6.} >De2 {Ataca al caballo. Si se va, hay descubierta.} Cf6? {El error. Había que aceptar perder un peón con la dama a e7.} {?La dama y el rey están en la misma columna.} >Cc6+ {Jaque a la descubierta: el caballo ataca a la dama mientras la tuya da jaque.} De7 >Cxe7',
      },
      {
        titulo: 'El orden correcto', bando: 'black', vale: 'igual', acaba: 'igual',
        texto: ['Juegas con las negras. Bien jugada, es una de las defensas más sólidas contra el peón de rey.'],
        linea: 'e4 e5 Cf3 >Cf6 Cxe5 >d6 {Primero se va el caballo.} Cf3 >Cxe4 {Ahora sí.} d4 >d5 {El caballo queda bien plantado en e4.} Ad3 >Cc6 O-O >Ae7 c4 >Cb4 {Cambia el alfil más peligroso o lo hace retroceder.} Ae2 >O-O',
      },
    ],
  },
] satisfies Estudio[];
