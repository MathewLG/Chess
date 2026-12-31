import type { Estudio } from '../formato.ts';

const area = 'Aperturas' as const;
export default [
  {
    id: 'gambito-de-dama', area, titulo: 'El gambito de dama', antes: 'primer-repertorio',
    resumen: 'Ofrecer un peón de la orilla para quedarse con el centro, y los planes que salen de ahí.',
    capitulos: [
      {
        titulo: 'Rehusado: presión sobre d5', vale: 'igual', acaba: 'igual',
        texto: ['No es un gambito de verdad: si el rival toma en c4, recuperas el peón cuando quieras. Lo que buscas es que d5 desaparezca.'],
        linea: 'd4 d5 >c4 {Ataca el centro con un peón lateral.} e6 >Cc3 {Suma un atacante a d5.} Cf6 >Ag5 {Clava al caballo que defiende d5.} Ae7 >e3 O-O >Cf3 Cbd7 >Tc1 {La torre se adelanta a la columna que se va a abrir.} c6 >Ad3 dxc4 >Axc4 Cd5 {Propone cambios para aliviar la posición.} >Axe7 Dxe7 >O-O',
        cierre: ['El blanco tiene más espacio; las negras, una posición firme con un alfil difícil en c8. El plan negro es liberarse con e5 o c5.'],
      },
      {
        titulo: 'Si toma el peón y quiere conservarlo', vale: 'igual', acaba: 'gana-blancas',
        texto: ['Querer guardar el peón de c4 cuesta caro. Esta es la prueba.'],
        linea: 'd4 d5 c4 dxc4 >e3 {Abre el camino del alfil hacia c4.} b5? {Defiende el peón con otro peón.} >a4 {Rompe la base.} c6 >axb5 cxb5 {?La diagonal larga quedó abierta. ¿Quién la usa?} >Df3 {Ataca la torre de a8 y no hay buena defensa.}',
      },
      {
        titulo: 'La trampa del elefante', bando: 'black', acaba: 'gana-negras',
        texto: ['Juegas con las negras. El blanco cree que tu caballo está clavado y que el peón de d5 es gratis.'],
        linea: 'd4 d5 c4 e6 Cc3 Cf6 Ag5 >Cbd7 cxd5 >exd5 Cxd5? {La clavada no existe si puedes dar jaque a cambio de la dama.} >Cxd5 Axd8 >Ab4+ {El único escape del rey es taparse con la dama.} Dd2 >Axd2+ Rxd2 >Rxd8 {Quedas con una pieza de más.}',
        cierre: ['Una clavada contra la dama no es absoluta: la pieza sí puede moverse. Pregunta siempre qué pasa si se mueve.'],
      },
    ],
  },
  {
    id: 'eslava', area, titulo: 'La defensa eslava', antes: 'primer-repertorio',
    resumen: 'Defender d5 con el peón de c para que el alfil no quede encerrado.',
    capitulos: [
      {
        titulo: 'Tomar en c4 en el momento justo', bando: 'black', vale: 'igual', acaba: 'igual',
        texto: ['El peón en c6 apoya a d5 y también a b5. Por eso aquí sí puedes tomar en c4 sin miedo.'],
        linea: 'd4 >d5 c4 >c6 Cf3 >Cf6 Cc3 >dxc4 {Amenaza defender el peón con b5.} a4 {El blanco lo impide y deja un hueco en b4.} >Af5 {El alfil sale antes de jugar e6.} e3 >e6 Axc4 >Ab4 {Usa el hueco.} O-O >O-O De2 >Cbd7 e4 >Ag6',
      },
      {
        titulo: 'La semieslava y el plan del blanco', vale: 'igual', acaba: 'igual',
        texto: ['Con e6 además de c6, el rival tiene un muro. Después tomará en c4 y avanzará en la izquierda.'],
        linea: 'd4 d5 c4 c6 Cf3 Cf6 Cc3 e6 >e3 Cbd7 >Ad3 dxc4 >Axc4 b5 {Gana tiempo con el alfil.} >Ad3 Ab7 >O-O a6 >e4 {Tu mayoría está en el centro; la suya, en el flanco de dama.} c5 >d5 {El golpe temático: abre el centro cuando el rey negro sigue ahí.}',
      },
    ],
  },
  {
    id: 'india-de-rey', area, titulo: 'La defensa india de rey', antes: 'estructuras-tipicas',
    resumen: 'Ceder el centro y después ir directo por el rey blanco.',
    capitulos: [
      {
        titulo: 'Cadenas opuestas', bando: 'black', acaba: 'igual',
        texto: ['Juegas con las negras. Cuando el centro se cierra, cada bando ataca del lado hacia donde apuntan sus peones. Los tuyos apuntan al rey blanco.'],
        linea: 'd4 >Cf6 c4 >g6 Cc3 >Ag7 e4 >d6 {Deja al blanco todo el centro, a propósito.} Cf3 >O-O Ae2 >e5 {Ahora lo golpeas.} O-O >Cc6 d5 {Cierra el centro.} >Ce7 {El caballo se va hacia el flanco de rey.} Ce1 >Cd7 {Despeja el camino del peón de f.} Cd3 >f5 {Empieza el ataque.} Ad2 Cf6 f3 >f4 {Gana espacio. Siguen g5, h5 y g4.}',
        cierre: ['El blanco responde con c5 por el otro lado. Es una carrera: los dos planes son buenos y gana quien los ejecuta con más precisión.'],
      },
      {
        titulo: 'La carrera desde el otro lado', acaba: 'mejor-blancas',
        fen: 'r1bq1rk1/ppp1n1bp/3p1np1/3Pp3/2P1Pp2/2NN1P2/PP1BB1PP/R2Q1RK1 w - - 0 13',
        texto: ['La misma posición, ahora con las blancas. Tu trabajo es abrir la columna c antes de que el ataque llegue.'],
        linea: '>c5 {La ruptura. No hay que prepararla demasiado: cada turno cuenta.} g5 >Tc1 {La torre toma la columna que se abrirá.} Cg6 >cxd6 cxd6 >Cb5 {Ataca d6 y amenaza entrar en c7.} Tf7 >Dc2 {Domina la columna.}',
      },
    ],
  },
  {
    id: 'nimzoindia', area, titulo: 'La defensa nimzoindia', antes: 'estructuras-tipicas',
    resumen: 'Dar un alfil para doblar los peones del rival y bloquearlos para siempre.',
    capitulos: [
      {
        titulo: 'Doblar y bloquear', bando: 'black', acaba: 'igual', vale: 'igual',
        texto: ['Aron Nimzowitsch enseñó que un peón doblado solo es débil si no puede avanzar. Primero lo doblas, después lo bloqueas.'],
        linea: 'd4 >Cf6 c4 >e6 Cc3 >Ab4 {Clava al caballo e impide e4.} a3 {El blanco pregunta de inmediato.} >Axc3+ bxc3 >c5 {Fija el peón de c4: ya no podrá avanzar.} e3 >Cc6 Ad3 >O-O Ce2 >b6 {Prepara atacar c4 con el alfil desde a6 y con el caballo desde a5.} O-O >Aa6 e4 >Ce8 {Evita la clavada y se prepara para frenar el ataque blanco con f5.}',
        cierre: ['El blanco tiene los dos alfiles y el centro. Tú tienes un blanco fijo: c4.'],
      },
      {
        titulo: 'El blanco evita los peones doblados', vale: 'igual', acaba: 'igual',
        texto: ['Con la dama en c2 recuperas con ella y conservas la estructura. El precio es tiempo.'],
        linea: 'd4 Cf6 c4 e6 Cc3 Ab4 >Dc2 {Prepara retomar con la dama y apoya e4.} O-O >a3 Axc3+ >Dxc3 b6 >Ag5 {La pareja de alfiles sale activa.} Ab7 >e3 d6 >f3 {Limita al alfil de b7 y prepara el centro.} Cbd7',
      },
    ],
  },
  {
    id: 'sistema-londres', area, titulo: 'El sistema de Londres', antes: 'primer-repertorio',
    resumen: 'Un esquema que se juega casi igual contra todo, y cómo no volverse predecible.',
    capitulos: [
      {
        titulo: 'La pirámide de peones', vale: 'igual', acaba: 'igual',
        texto: ['El alfil sale a f4 antes de jugar e3 y los peones quedan en c3, d4 y e3. Aprendes una posición en lugar de muchas.'],
        linea: '>d4 d5 >Af4 {Primero el alfil; después el peón de e.} Cf6 >e3 c5 >c3 Cc6 >Cd2 {El caballo va por d2 para que el otro pueda ir a e5.} e6 >Cgf3 Ad6 >Ag3 {Deja que cambie: abriría la columna h para tu torre.} O-O >Ad3 b6 >Ce5 {El puesto ideal. Desde aquí empieza el ataque.}',
        cierre: ['Plan típico: f4, dama a f3 y presión contra h7.'],
      },
      {
        titulo: 'La respuesta con la dama a b6', vale: 'igual', acaba: 'igual',
        texto: ['El punto débil del sistema es b2, porque el alfil ya no lo cuida. Los buenos rivales lo saben.'],
        linea: 'd4 d5 Af4 c5 >e3 Cc6 >Cf3 Cf6 >c3 Db6 {Ataca b2.} >Db3 {Propone el cambio en el mejor momento para ti.} c4 >Dc2 {La dama vuelve y el centro negro ya no puede presionar d4.} Af5 {Una sorpresa: si tomas, cae b2 y la torre.} >Dc1',
      },
    ],
  },
  {
    id: 'inglesa-reti', area, titulo: 'Inglesa y Réti', antes: 'estructuras-tipicas',
    resumen: 'Controlar el centro desde lejos con el alfil en g2.',
    capitulos: [
      {
        titulo: 'Una siciliana con un turno de más', vale: 'igual', acaba: 'igual',
        texto: ['Si las negras responden con e5, tienes una siciliana con los colores al revés y un turno de ventaja.'],
        linea: '>c4 e5 >Cc3 Cf6 >Cf3 Cc6 >g3 {El alfil va a la diagonal larga, donde presiona d5 y b7.} d5 >cxd5 Cxd5 >Ag2 Cb6 >O-O Ae7 >a3 {Prepara la expansión con b4, el plan del flanco de dama.} O-O >b4',
      },
      {
        titulo: 'Atacar el centro desde los lados', vale: 'igual', acaba: 'igual',
        texto: ['Richard Réti mostró hacia 1923 que no hace falta ocupar el centro con peones: basta con controlarlo y atacarlo.'],
        linea: '>Cf3 d5 >g3 Cf6 >Ag2 e6 >O-O Ae7 >c4 {Ataca d5 desde el costado.} O-O >b3 c5 >Ab2 {Los dos alfiles apuntan al centro desde las esquinas.} Cc6 >e3 b6 >Cc3',
        cierre: ['La partida de Réti contra Bogoljubov, comentada en otro estudio, es el ejemplo perfecto de estas ideas.'],
      },
    ],
  },
  {
    id: 'grunfeld-benoni', area, titulo: 'Grünfeld y Benoni', antes: 'estructuras-tipicas',
    resumen: 'Dos defensas activas: destruir un centro enorme o vivir con una mayoría lejana.',
    capitulos: [
      {
        titulo: 'Grünfeld: dejar que construya', bando: 'black', vale: 'igual', acaba: 'igual',
        texto: ['Ernst Grünfeld propuso regalarle al blanco un centro perfecto para después atacarlo con todas las piezas.'],
        linea: 'd4 >Cf6 c4 >g6 Cc3 >d5 cxd5 >Cxd5 e4 >Cxc3 bxc3 >Ag7 {El alfil ya apunta a d4.} Ac4 >c5 {Segundo ataque a d4.} Ce2 >Cc6 {Tercero.} Ae3 >O-O O-O Ag4 {Cuarto, obligando a debilitar algo.} f3 >Ca5 {Cambia de blanco: ahora el alfil de c4.}',
      },
      {
        titulo: 'Benoni: mayoría contra mayoría', bando: 'black', acaba: 'mejor-blancas',
        texto: ['Las negras quedan con mayoría en el flanco de dama; las blancas, en el centro. Hay juego para las dos partes, aunque Stockfish prefiere a las blancas.'],
        linea: 'd4 Cf6 c4 c5 {Ofrece cambiar el centro por actividad.} d5 e6 Cc3 >exd5 cxd5 >d6 e4 >g6 Cf3 >Ag7 Ae2 >O-O O-O >Te8 {Presiona e4, el peón que sostiene todo.} Cd2 >Ca6 {Va a c7 para apoyar b5.}',
        cierre: ['Tu avance es b5. El del blanco es e5. El que consigue el suyo primero suele quedar mejor.'],
      },
    ],
  },
] satisfies Estudio[];
