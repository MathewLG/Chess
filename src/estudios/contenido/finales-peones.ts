import type { Estudio } from '../formato.ts';

const area = 'Finales' as const;
export default [
  {
    id: 'oposicion-a-fondo', area, titulo: 'Oposición y triangulación', antes: 'zugzwang',
    resumen: 'Perder un turno a propósito para que le toque mover al rival en el peor momento.',
    capitulos: [
      {
        titulo: 'El rey va primero', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Tu rey ya está dos filas por delante de donde empezó el peón. Esa es la posición ideal: el peón todavía no se mueve y el rey le abre camino.', 'Los reyes están frente a frente y te toca. Parece malo, pero con el peón en la quinta fila y el rey delante se gana igual.'],
        linea: '>Rd6 {El rey se aparta hacia un lado y protege la casilla e6. No importa cuál lado elijas: hay simetría.} Rd8 >e6 {Ahora sí avanza. Otra vez reyes frente a frente, y le toca al rival.} Re8 >e7! {Llega a la séptima fila sin dar jaque. Es la señal de que vas a ganar.} Rf7 >Rd7! {El rey protege la casilla de coronación.} Rg7 e8=D',
        cierre: ['Guarda esta regla: si el peón llega a la séptima fila sin dar jaque, ganas. Si llega dando jaque, casi siempre es empate.'],
      },
      {
        titulo: 'Cuando avanzar de más empata', fen: '4k3/8/3K4/4P3/8/8/8/8 b - - 0 1', bando: 'white', vale: 'gana-blancas',
        texto: ['Un paso en falso cambia el resultado. Mira qué pasa si el peón corre antes que el rey.'],
        linea: 'Rd8 {El rival toma la oposición: los reyes quedan frente a frente y te toca a ti.} >e6 {Aquí el peón es quien pasa el turno. Mover el rey sería perder tiempo.} (Rd5? {El rey retrocede y el rival recupera el frente.} Re7 {Desde aquí las negras se quedan delante del peón y empatan.}) Re8 >e7! Rf7 Rd7 {Lo mismo de antes. El peón corona.}',
        acaba: 'gana-blancas',
      },
      {
        titulo: 'Triangular', fen: '8/2k5/p1P5/P1K5/8/8/8/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Esta posición se jugó en 1912 entre Fahrni y Alapin. Si le tocara al rival, ganarías enseguida: tendría que abrirle paso a tu rey hacia [Rb6] o [Rd6].', 'Pero te toca a ti. La solución es dar una vuelta de tres pasos mientras el rey negro, que tiene menos casillas, solo puede dar dos. Se llama triangular.'],
        linea: '>Rd5! {Amenaza entrar por [Rd6].} Rc8 >Rc4 {Primer lado del triángulo. También sirve [Rd4]: lo importante es no regresar todavía.} Rd8 >Rd4 {Segundo lado. El rey negro se queda sin una casilla de espera útil.} Rc8 >Rd5 {Tercer lado. Es la misma posición que tras tu primera jugada, pero ahora le toca al rival.} Rc7 >Rc5 {La posición inicial con el turno cambiado.} Rc8 >Rb6 {Entra el rey.} Rb8 >Rxa6 Rc7 >Rb5 {Protege el peón de c6 y el otro peón corre.}',
        cierre: ['Se puede triangular cuando tu rey tiene más casillas para maniobrar que el rey rival. Antes de hacerlo, pregúntate: ¿ganaría si le tocara a él?'],
      },
      {
        titulo: 'Casillas que se corresponden', fen: '8/k7/3p4/p2P1p2/P2P1P2/8/8/K7 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Emanuel Lasker y Gustavus Reichhelm publicaron esta posición en 1901. Los peones están bloqueados y solo se mueven los reyes.', 'Tu rey quiere entrar por la izquierda, hacia b5, o por la derecha, hacia el peón de f5. El rival debe responder a cada paso con la casilla exacta que lo defiende. A cada casilla tuya le corresponde una suya.'],
        linea: '{?El camino directo no sirve. ¿A dónde va el rey?} >Rb1! {Sorprende: parece la jugada más lenta. Es la única que después permite llegar con el turno a tu favor.} Rb7 >Rc1! {Un rey frente al otro, con toda la columna de por medio.} Rc7 >Rd1 Rd8 >Rc2! {Siempre la casilla que deja al rival sin su pareja.} Rc8 >Rd2 Rd7 >Rc3 Rc7 >Rd3 {Ahora hay dos entradas a la vez: [Rc4] y [Re3], camino a [Rh4]. El rey negro no puede cuidar las dos.} Rb6 >Re3 {Como el rey negro fue a un lado, entras por el otro.} Rc7 Rf3 Rd7 Rg3 Re7 Rh4 Rf6 >Rh5 Rf7 >Rg5 {Cae el peón de f5.}',
        cierre: ['No hace falta memorizar la ruta. La idea: cuando hay dos entradas, busca las casillas desde donde amenazas ambas y llega ahí cuando le toque al rival.'],
      },
    ],
  },
  {
    id: 'peones-libres', area, titulo: 'Fabricar un peón libre', antes: 'zugzwang',
    resumen: 'Rupturas, peones alejados y carreras: tres maneras de coronar cuando todo parece cerrado.',
    capitulos: [
      {
        titulo: 'La ruptura de tres contra tres', fen: '8/ppp5/8/PPP5/8/6k1/8/6K1 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Tres peones contra tres, y ninguno es libre. El rey negro está cerca de los tuyos solo en apariencia: está muy lejos de donde se decide.', 'Ruptura quiere decir entregar uno o dos peones para que el último pase.'],
        linea: '{?¿Qué peón se entrega primero?} >b6! {El de en medio. Cualquier captura abre una columna.} (a6? {Con otro orden no funciona.} b6 {Las negras cierran y el rey tiene tiempo de regresar.}) cxb6 (axb6 c6 {La misma idea del otro lado.} bxc6 a6 {Y nadie detiene al peón.}) >a6! {Segundo sacrificio. Ahora se abre el camino del peón de c5.} bxa6 >c6 Rf3 c7 Re2 c8=D',
        cierre: ['Funciona porque tus peones están más avanzados que los del rival. Si el que rompe es él, revisa esto antes de cada final de peones.'],
      },
      {
        titulo: 'El peón alejado', fen: '8/8/1k3p2/3K1P2/P7/8/8/8 w - - 0 1', vale: 'gana-blancas', acaba: 'gana-blancas',
        texto: ['Tienes un peón libre lejos de los demás. No está ahí para coronar: es un anzuelo. El rey rival tiene que ir por él, y mientras tanto el tuyo se come lo que quedó del otro lado.'],
        linea: '{?Tienes varias jugadas buenas. Encuentra una que use el anzuelo.} >Re6 {Ni siquiera hace falta empujar: el rey negro está atado al peón alejado.} Ra5 >Rxf6 Rxa4 >Re6 Rb5 f6 Rc6 >f7 {El rey negro quedó a dos pasos.}',
        cierre: ['En finales de peones iguales, el que tiene el peón libre más lejano suele ganar.'],
      },
      {
        titulo: 'Perseguir dos cosas a la vez', fen: '7K/8/k1P5/7p/8/8/8/8 w - - 0 1', vale: 'tablas', acaba: 'tablas',
        texto: ['Richard Réti compuso esto en 1921 y sigue sorprendiendo. Tu peón está perdido y el peón negro corre: tu rey está a dos pasos de alcanzarlo.', 'Parece imposible empatar. La clave es que en diagonal el rey avanza hacia dos lugares a la vez.'],
        linea: '>Rg7! h4 >Rf6! Rb6 {Si el peón sigue, tu rey llega a ayudar al tuyo. Por eso el rival se detiene a capturar.} (h3 Re7 h2 c7 {Los dos coronan.}) >Re5! {Otra vez dos amenazas: alcanzar el peón negro por [Rf4] o defender el tuyo por [Rd6].} h3 (Rxc6 Rf4 {Y se captura el peón.}) >Rd6! h2 >c7 Rb7 >Rd7 {Coronan los dos y es empate.}',
        cierre: ['La distancia en el tablero no es como en una hoja: ir en diagonal cuesta lo mismo que ir derecho. Busca rutas que amenacen dos cosas.'],
      },
    ],
  },
] satisfies Estudio[];
