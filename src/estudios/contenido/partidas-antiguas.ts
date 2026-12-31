import type { Estudio } from '../formato.ts';

const area = 'Partidas comentadas' as const;
export default [
  {
    id: 'partida-opera', area, titulo: 'La partida de la ópera', antes: 'desarrollo',
    resumen: 'Morphy, París 1858: por qué se desarrollan las piezas antes de hacer cualquier otra cosa.',
    partida: { blancas: 'Paul Morphy', negras: 'Duque de Brunswick y conde Isouard', lugar: 'París, 1858' },
    capitulos: [{
      titulo: 'Diecisiete jugadas', acaba: 'mate',
      texto: ['Paul Morphy jugó esta partida en un palco durante una función de ópera, contra dos aficionados que consultaban entre ellos. Es la primera partida que casi todos los maestros enseñan.', 'Cuenta cuántas veces mueve Morphy la misma pieza y cuántas la mueven sus rivales.'],
      linea: 'e4 e5 Cf3 d6 >d4 {Abre el centro cuando ya tiene más piezas listas.} Ag4 {Una clavada que no aguanta.} >dxe5 Axf3 {Obligado: si retoma en e5, el caballo captura gratis.} >Dxf3 dxe5 >Ac4 {Ataca f7 y sigue desarrollando.} Cf6 >Db3 {Ataque doble: f7 y b7.} De7 >Cc3 {Podía ganar un peón en b7, pero cambiaría las damas. Prefiere sumar otra pieza. Las dos ideas son buenas.} c6 >Ag5 {Todas las piezas blancas juegan. Las negras tienen a la dama tapando a su propio alfil.} b5 {Quiere echar al alfil.} {?El rey negro sigue en el centro. ¿Retiras el alfil o golpeas?} >Cxb5 cxb5 >Axb5+ Cbd7 >O-O-O {Enroca y pone una torre en la columna del caballo clavado. Dos cosas en un turno.} Td8 {?Hay más atacantes que defensores en d7. ¿Cómo sigues?} >Txd7 Txd7 >Td1 {La última pieza entra al juego. El rey negro no puede moverse y nada suyo se ha desarrollado.} De6 >Axd7+ Cxd7 {?Un final que vale la pena encontrar.} >Db8+! {Entrega la dama para desviar al caballo.} Cxb8 >Td8#',
      cierre: ['Al final, las negras tenían más piezas. Pero su alfil de rey y su torre de rey nunca se movieron de casa.', 'Regla que te llevas: con más piezas desarrolladas, abre líneas. Con menos, mantenlas cerradas.'],
    }],
  },
  {
    id: 'partida-inmortal', area, titulo: 'La inmortal', antes: 'sacrificio',
    resumen: 'Anderssen, Londres 1851: dos torres, un alfil y la dama a cambio de un mate.',
    partida: { blancas: 'Adolf Anderssen', negras: 'Lionel Kieseritzky', lugar: 'Londres, 1851' },
    capitulos: [{
      titulo: 'Atacar con todo', acaba: 'mate',
      texto: ['Fue una partida amistosa, jugada en un descanso durante el primer gran torneo internacional. Hoy sabemos que tiene errores de los dos lados. Eso no le quita lo que enseña: cuánto vale que tus piezas estén cerca del rey.'],
      linea: 'e4 e5 f4 {El gambito de rey, la moda de la época.} exf4 Ac4 Dh4+ Rf1 b5 {Otro peón entregado, para desviar al alfil.} Axb5 Cf6 Cf3 {Gana tiempo con la dama.} Dh6 d3 Ch5 Ch4 Dg5 Cf5 c6 g4 Cf6 >Tg1 {Entrega el alfil y a cambio encierra a la dama negra.} cxb5 >h4 {La persigue.} Dg6 >h5 Dg5 >Df3 {Amenaza capturar en f4 y atrapar a la dama.} Cg8 {El caballo vuelve a casa para darle espacio a su dama. Mira el lado negro: no hay ninguna pieza desarrollada además de ella.} >Axf4 Df6 >Cc3 Ac5 {?Las negras amenazan muchas cosas. Encuentra algo más rápido.} >Cd5 {Con más de una jugada fuerte a la mano, Anderssen va por el rey. La más exacta era [d4].} Dxb2 Ad6 {Deja las dos torres. Es espectacular, aunque hay jugadas más seguras.} Axg1 e5 {Corta a la dama negra: ya no puede volver a defender g7.} Dxa1+ Re2 Ca6 {Defiende c7. No alcanza.} {?Tres piezas contra un rey solo. Hay mate en tres.} >Cxg7+ Rd8 >Df6+! {Entrega lo último que le queda.} Cxf6 >Ae7#',
      cierre: ['Las blancas dieron el mate con tres piezas menores. Las negras tenían dama, dos torres y dos alfiles, casi todos sin jugar.', 'Un jugador moderno habría defendido mejor. Pero la idea sigue intacta: lo que cuenta es cuántas piezas participan.'],
    }],
  },
  {
    id: 'partida-siempreviva', area, titulo: 'La siempreviva', antes: 'sacrificio',
    resumen: 'Anderssen, Berlín 1852: un jaque a la descubierta que decide todo, visto desde lejos.',
    partida: { blancas: 'Adolf Anderssen', negras: 'Jean Dufresne', lugar: 'Berlín, 1852' },
    capitulos: [{
      titulo: 'El rey se quedó en el centro', acaba: 'mate',
      texto: ['Wilhelm Steinitz la llamó una siempreviva en la corona de laurel de Anderssen. Fíjate en el rey negro: pudo enrocar varias veces.'],
      linea: 'e4 e5 Cf3 Cc6 Ac4 Ac5 b4 {El gambito Evans: un peón para ganar tiempo y ocupar el centro.} Axb4 c3 Aa5 d4 exd4 O-O d3 Db3 Df6 e5 Dg6 Te1 {La torre se pone enfrente del rey negro.} Cge7 Aa3 {Impide el enroque si el caballo se mueve.} b5? {Entrega un peón para desarrollarse. Hacía falta enrocar.} >Dxb5 Tb8 >Da4 Ab6 >Cbd2 {Todas las piezas al juego.} Ab7 >Ce4 {Mira f6 y d6.} Df5 >Axd3 {Prepara una descubierta contra la dama.} Dh5 >Cf6+ {Abre la columna e a costa de una pieza. Había otras maneras de seguir ganando.} gxf6 exf6 Tg8 {Ahora las negras también apuntan al rey.} Tad1 {Permite la captura en f3. Es una trampa muy profunda.} Dxf3? {La torre de g8 amenaza mate. Parece que las negras ganan.} {?Tu rey está en peligro. Tienes que golpear en cada jugada.} >Txe7+! Cxe7? {Había que mover el rey a d8.} {?Mate en cuatro.} >Dxd7+! {La dama atrae al rey a la columna de la torre.} Rxd7 >Af5+ {Jaque doble: el alfil y la torre. Solo el rey puede moverse.} Re8 >Ad7+ Rf8 >Axe7#',
      cierre: ['En un jaque doble no sirve tapar ni capturar: el rey tiene que moverse. Por eso es el golpe más fuerte del ajedrez.'],
    }],
  },
  {
    id: 'partida-paulsen-morphy', area, titulo: 'Una dama por un alfil', antes: 'combinacion',
    resumen: 'Morphy con negras, Nueva York 1857: bloquear, y después entregar la dama.',
    partida: { blancas: 'Louis Paulsen', negras: 'Paul Morphy', lugar: 'Nueva York, 1857' },
    capitulos: [{
      titulo: 'El bloqueo en d3', bando: 'black', acaba: 'gana-negras',
      texto: ['Final del primer congreso americano. Juegas con las negras, en el lugar de Morphy.', 'Pon atención al peón blanco de d2: en toda la partida no se mueve hasta que ya es tarde.'],
      linea: 'e4 >e5 Cf3 >Cc6 Cc3 >Cf6 Ab5 >Ac5 O-O >O-O Cxe5 >Te8 {Entrega un peón por desarrollo. La torre mira a e4.} Cxc6 {Cambia la pieza que estaba bien colocada.} >dxc6 Ac4 b5 Ae2 >Cxe4 Cxe4 >Txe4 Af3 >Te6 c3 {Quiere jugar d4 y terminar su desarrollo.} {?¿Cómo se lo impides?} >Dd3 {La dama bloquea el peón. Detrás de él se quedan atorados el alfil y la torre de dama.} b4 >Ab6 a4 >bxa4 Dxa4 >Ad7 Ta2? {Debilita la primera fila.} >Tae8 {Todas las piezas negras están en juego.} Da6 {Pide cambiar damas. Paulsen parece a salvo.} {?Mira al rey blanco y a las torres.} >Dxf3! {La dama entera por un alfil. El enroque blanco se abre.} gxf3 >Tg6+ Rh1 >Ah3 {Amenaza mate en g2.} Td1 >Ag2+ Rg1 >Axf3+ {El alfil se retira con jaque a la descubierta.} Rf1 Ag2+ {Morphy repite por comodidad. Había un mate más rápido con la torre en g2.} Rg1 Ah3+ Rh1 >Axf2 {Vuelve a amenazar mate.} Df1 {Tiene que devolver la dama.} >Axf1 Txf1 >Te2 {Las negras quedan con más material y todas sus piezas activas.} Ta1 >Th6 d4 >Ae3 {Amenaza capturar en h2. Paulsen se rindió.}',
      cierre: ['Primero se bloquea, después se ataca. La combinación funcionó porque el alfil y la torre blancos nunca salieron.'],
    }],
  },
  {
    id: 'partida-steinitz-bardeleben', area, titulo: 'La torre intocable', antes: 'combinacion',
    resumen: 'Steinitz, Hastings 1895: una torre que ataca y que nadie puede capturar.',
    partida: { blancas: 'Wilhelm Steinitz', negras: 'Curt von Bardeleben', lugar: 'Hastings, 1895' },
    capitulos: [{
      titulo: 'Abrir la columna del rey', acaba: 'gana-blancas',
      texto: ['Steinitz tenía 59 años y ya había perdido el campeonato del mundo. Esta partida ganó el premio de belleza del torneo.'],
      linea: 'e4 e5 Cf3 Cc6 Ac4 Ac5 c3 Cf6 d4 exd4 cxd4 Ab4+ Cc3 d5 >exd5 Cxd5 >O-O {Los dos peones centrales desaparecieron y el rey negro sigue en casa.} Ae6 >Ag5 Ae7 >Axd5 {Una serie de cambios para que la columna e quede abierta.} Axd5 >Cxd5 Dxd5 >Axe7 Cxe7 >Te1 {El caballo está clavado contra el rey. Las negras no pueden enrocar.} f6 >De2 {Suma presión.} Dd7 Tac1 c6? {Deja pasar un golpe.} {?Tu caballo necesita la casilla d4. ¿Cómo se la dejas libre?} >d5! {Entrega el peón para despejar.} cxd5 >Cd4 Rf7 >Ce6 {El caballo en el centro del campo negro corta a las torres.} Thc8 >Dg4 {Dos amenazas: mate en g7 y la dama negra.} g6 >Cg5+ {Descubre a la torre y ataca a la dama.} Re8 {?La jugada que hizo famosa a esta partida.} >Txe7+! {La torre no se puede tomar: con el rey se pierde la dama; con la dama, cae la torre de c8 y es mate.} Rf8 >Tf7+! {Todas las piezas blancas están atacadas y no importa.} Rg8 >Tg7+! {Sigue sin poder tomarse.} Rh8 >Txh7+ {Bardeleben se levantó y se fue de la sala. Steinitz mostró el final al público: [Rg8] y mate en diez.}',
      cierre: ['Una pieza protegida por amenazas mayores es intocable. Antes de capturar un regalo, pregúntate qué deja de cuidar la pieza que captura.'],
    }],
  },
  {
    id: 'partida-lasker-bauer', area, titulo: 'El doble sacrificio de alfiles', antes: 'ataque-rey',
    resumen: 'Lasker, Ámsterdam 1889: la primera vez que se vio el patrón que hoy conoce todo atacante.',
    partida: { blancas: 'Emanuel Lasker', negras: 'Johann Bauer', lugar: 'Ámsterdam, 1889' },
    capitulos: [{
      titulo: 'Dos alfiles por un rey', acaba: 'gana-blancas',
      texto: ['Lasker tenía 20 años. Cinco después sería campeón del mundo, y lo fue durante 27.', 'Sus dos alfiles apuntan al enroque negro desde el otro lado del tablero. Ninguna pieza negra los disputa.'],
      linea: 'f4 d5 e3 Cf6 b3 e6 >Ab2 Ae7 >Ad3 b6 >Cf3 Ab7 >Cc3 Cbd7 >O-O O-O >Ce2 {El caballo se muda al flanco de rey.} c5 >Cg3 Dc7 >Ce5 Cxe5 >Axe5 Dc6 >De2 a6? {Una jugada de flanco cuando el peligro está en el otro lado.} {?El caballo de f6 es el único defensor. ¿Cómo lo quitas?} >Ch5! Cxh5 {Si no toma, cae el caballo y se abre el enroque.} >Axh7+! {El primer alfil.} Rxh7 >Dxh5+ Rg8 {?Con uno no alcanza. ¿Y con dos?} >Axg7! {El segundo. El rey se queda sin un solo peón.} Rxg7 >Dg4+ {Evita que el rey escape por f6.} Rh7 >Tf3 {La torre entra. No hay forma de defender la columna h.} e5 >Th3+ Dh6 >Txh6+ Rxh6 {?Dos piezas negras están sueltas.} >Dd7! {Ataca los dos alfiles a la vez. Esto era lo que Lasker tenía calculado desde el primer sacrificio.} Af6 >Dxb7 Rg7 >Tf1 Tab8 >Dd7 Tfd8 >Dg4+ Rf8 >fxe5 Ag7 >e6 Tb7 >Dg6 f6 >Txf6+ Axf6 >Dxf6+ Re8 >Dh8+ Re7 >Dg7+ Rxe6 >Dxb7',
      cierre: ['Lista para reconocerlo: tus dos alfiles miran h7 y g7, tu dama llega con jaque y una torre puede subir a la tercera fila.'],
    }],
  },
  {
    id: 'partida-rubinstein', area, titulo: 'La inmortal de Rubinstein', antes: 'ataque-rey',
    resumen: 'Rubinstein con negras, Łódź 1907: cuatro piezas atacadas a la vez y mate imparable.',
    partida: { blancas: 'Georg Rotlewi', negras: 'Akiba Rubinstein', lugar: 'Łódź, 1907' },
    capitulos: [{
      titulo: 'Dos turnos de ventaja', bando: 'black', acaba: 'gana-negras',
      texto: ['La posición es casi simétrica, pero las blancas movieron dos veces la dama y dos veces el alfil. Rubinstein convierte esos dos turnos en un ataque.'],
      linea: 'd4 >d5 Cf3 >e6 e3 >c5 c4 >Cc6 Cc3 >Cf6 dxc5 >Axc5 a3 >a6 b4 >Ad6 Ab2 >O-O Dd2 {La dama aquí estorba y tendrá que moverse otra vez.} >De7 Ad3 {Mueve el alfil justo antes de que lo capturen en c4: otro turno perdido.} >dxc4 Axc4 >b5 Ad3 >Td8 De2 >Ab7 O-O >Ce5 {Cambia al defensor del rey blanco.} Cxe5 >Axe5 f4 >Ac7 e4 {Los peones avanzan y dejan huecos detrás.} >Tac8 e5? {Abre la diagonal del alfil de b7 y la de c7.} {?Las líneas ya están abiertas.} >Ab6+ Rh1 >Cg4 {Amenaza mate con la dama en h4.} Ae4 >Dh4 {Ahora sí.} g3 {Ataca la dama. También había que considerar el cambio de alfiles.} {?No retires la dama.} >Txc3! {Quita al caballo que defendía e4.} gxh4 {Acepta la dama. Ya no hay defensa.} >Td2! {Otra pieza entregada. Desvía a la dama blanca de la defensa de e4.} Dxd2 >Axe4+ Dg2 >Th3 {El peón de h2 no tiene defensa: mate en dos. Rotlewi se rindió.}',
      cierre: ['Las negras entregaron dama, torre y más. Lo que quedó fueron dos alfiles, una torre y un caballo apuntando al mismo rey.'],
    }],
  },
  {
    id: 'partida-paseo-del-rey', area, titulo: 'El paseo del rey', antes: 'mate-en-dos',
    resumen: 'Edward Lasker, Londres 1912: el rey negro recorre el tablero y recibe mate del enroque.',
    partida: { blancas: 'Edward Lasker', negras: 'George Thomas', lugar: 'Londres, 1912' },
    capitulos: [{
      titulo: 'Cada jaque lo acerca', acaba: 'mate',
      texto: ['Una partida amistosa y muy rápida. Edward Lasker, que no era pariente del campeón, vio la idea completa en segundos.'],
      linea: 'd4 e6 Cf3 f5 Cc3 Cf6 Ag5 Ae7 Axf6 Axf6 e4 fxe4 Cxe4 b6 Ce5 O-O Ad3 Ab7 {Había que capturar el caballo de e5.} Dh5 De7? {Defiende h7, pero no lo suficiente.} {?Hay mate forzado en ocho. Empieza por lo más violento.} >Dxh7+! {Atrae al rey hacia afuera.} Rxh7 >Cxf6+ {Jaque doble: caballo y alfil. No se puede tomar.} Rh6 >Ceg4+ Rg5 >h4+ Rf4 >g3+ Rf3 >Ae2+ {También había mate enrocando corto. Los dos caminos sirven.} Rg2 >Th2+ Rg1 >O-O-O# {Termina con el enroque largo.}',
      cierre: ['Cuando el rey sale de su casa, cada pieza tuya puede sumarse con jaque. Busca primero los jaques que lo alejan de su ejército.'],
    }],
  },
  {
    id: 'partida-marshall', area, titulo: 'La jugada de las monedas de oro', antes: 'sacrificio',
    resumen: 'Marshall con negras, Breslavia 1912: poner la dama donde tres piezas la pueden tomar.',
    partida: { blancas: 'Stepan Levitsky', negras: 'Frank Marshall', lugar: 'Breslavia, 1912' },
    capitulos: [{
      titulo: 'Una dama en g3', bando: 'black', acaba: 'mate',
      texto: ['Cuenta la leyenda que el público cubrió el tablero con monedas de oro. Marshall lo contó así; otros dicen que eran apuestas que se estaban pagando.'],
      linea: 'd4 e6 e4 d5 Cc3 c5 Cf3 Cc6 exd5 >exd5 Ae2 >Cf6 O-O >Ae7 Ag5 >O-O dxc5 >Ae6 Cd4 >Axc5 Cxe6 >fxe6 {Acepta un peón débil a cambio de la columna f.} Ag4 >Dd6 Ah3 >Tae8 Dd2 >Ab4 Axf6 >Txf6 Tad1 >Dc5 De2 >Axc3 bxc3 >Dxc3 Txd5 {Aprovecha que el peón de e6 está clavado.} >Cd4 {La respuesta: ataca la dama.} Dh5? {La saca de la defensa del rey.} >Tef8 {Las dos torres en la columna abierta.} Te5 >Th6 {Ataca a la dama y clava la mirada en h3.} Dg5 >Txh3 {Toma el alfil. Si gxh3, el caballo da jaque en f3 y gana la dama.} Tc5 {Ataca a la dama. Las blancas creen que respiran.} {?La jugada más famosa de Marshall.} >Dg3! {La dama se puede tomar de tres maneras y las tres pierden.} hxg3 {Una de las tres.} >Ce2#',
      cierre: ['Si toma el peón de f, el caballo da jaque en e2 y la torre da mate en f1. Si toma la dama, el caballo recupera todo con jaques y queda una pieza de más.'],
    }],
  },
  {
    id: 'partida-capablanca-marshall', area, titulo: 'Defenderse con sangre fría', antes: 'defensa-dificil',
    resumen: 'Capablanca, Nueva York 1918: enfrentar por primera vez un ataque preparado en casa.',
    partida: { blancas: 'José Raúl Capablanca', negras: 'Frank Marshall', lugar: 'Nueva York, 1918' },
    capitulos: [{
      titulo: 'Aceptar y resistir', acaba: 'gana-blancas',
      texto: ['Marshall tenía lista una sorpresa en la española. Capablanca la entendió en el tablero, decidió aceptar el peón y confiar en su defensa.', 'Defenderse también es buscar jugadas activas. Mira cuántas veces ataca mientras se defiende.'],
      linea: 'e4 e5 Cf3 Cc6 Ab5 a6 Aa4 Cf6 O-O Ae7 Te1 b5 Ab3 O-O c3 d5 {La sorpresa.} >exd5 Cxd5 >Cxe5 Cxe5 >Txe5 Cf6 >Te1 {Regresa a tiempo a cuidar la primera fila.} Ad6 >h3 Cg4 {Ofrece el caballo. Si se toma enseguida, la dama entra en h4.} >Df3 {No toma todavía. Primero coloca una defensora.} Dh4 >d4 {Abre el alfil de c1. La mejor defensa es terminar el desarrollo.} Cxf2 {Otro golpe.} >Te2 {Otra vez con calma. La captura directa era peligrosa.} Ag4 >hxg4 Ah2+ >Rf1 Ag3 >Txf2 Dh1+ >Re2 {El rey camina hacia el centro porque ahí están sus piezas.} Axf2 >Ad2 {Por fin sale el alfil, y la torre de a1 queda protegida.} Ah4 >Dh3 {Propone cambiar damas: con material de más, eso termina el ataque.} Tae8+ >Rd3 Df1+ >Rc2 {El rey llegó a un lugar seguro.} Af2 >Df3 Dg1 >Ad5 c5 >dxc5 Axc5 >b4 {Ahora ataca él.} Ad6 >a4 a5 >axb5 axb4 >Ta6 bxc3 >Cxc3 Ab4 >b6 Axc3 >Axc3 h6 >b7 {El peón de b llega a la séptima fila y ya no hay quien lo pare.} Te3 >Axf7+',
      cierre: ['Capablanca escribió que su intuición le decía que debía haber una defensa. Tres hábitos suyos: desarrollar aunque lo ataquen, ofrecer cambios y mover el rey hacia sus piezas.'],
    }],
  },
] satisfies Estudio[];
