import type { DetailedSkill } from '../types.ts';

const base = { etapa: 2, nivel: 'detalle' } as const;

export const seguridad: DetailedSkill[] = [
  {
    ...base,
    id: 'valor',
    titulo: 'Cuánto vale cada pieza',
    objetivo: 'Compara dos grupos de piezas y elige la captura que gana más.',
    prerequisitos: ['primera-partida'],
    piensa: ['evaluar'],
    ensena: [{ id: 'valor', termino: 'material', patron: 'puntos?|material(?! insuficiente)', definicion: 'Suma aproximada del valor de las piezas: peón 1, caballo 3, alfil 3, torre 5, dama 9.' }],
    explicacion: [
      'Valores de referencia: peón 1, caballo 3, alfil 3, torre 5 y dama 9. El rey no tiene precio: si cae, se acaba la partida.',
      'Material es la suma de lo que tiene cada bando. Los puntos no deciden quién gana, solo ayudan a comparar.',
      'Son una guía. Una pieza encerrada puede servir menos que otra más barata.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/3r1n2/8/4N3/5PPP/6K1 w - - 0 1', texto: 'El caballo puede capturar la torre o el caballo. Conviene la torre: vale 5 contra 3.', afirma: [{ tipo: 'legal', jugadas: ['e3d5', 'e3f5'] }, { tipo: 'mejor-unica', jugada: 'e3d5' }] },
    ],
    errores: [
      { texto: 'Contar cuántas piezas hay en vez de cuánto valen.', clase: 'mala-evaluacion' },
      { texto: 'Tomar la primera captura que aparece.', clase: 'candidata-omitida', repasar: 'captura' },
    ],
    ejercicios: [
      { texto: 'Decir qué bando tiene más material y por cuánto.', fuente: 'generador' },
      { texto: 'Elegir la captura que gana más.', fuente: 'generador', porque: true },
    ],
    dominio: '7 de 8 posiciones nuevas.',
  },
  {
    ...base,
    id: 'defendida',
    titulo: 'Piezas atacadas, defendidas y colgadas',
    objetivo: 'Clasifica cualquier pieza: sin ataque, atacada y defendida, o colgada.',
    prerequisitos: ['valor'],
    piensa: ['observar'],
    ensena: [
      { id: 'defender', termino: 'defender', patron: 'defend\\w*|defiend\\w*|defens\\w*', definicion: 'Una pieza está defendida si, cuando la capturan, puedes capturar de vuelta en esa casilla.' },
      { id: 'colgada', termino: 'colgada', patron: 'colgad\\w*', definicion: 'Pieza atacada que nadie defiende. El rival puede llevársela gratis.' },
    ],
    explicacion: [
      'Una pieza defiende a otra si podría capturar en su casilla después de que la tomen.',
      'Una pieza atacada y sin defensa está colgada.',
      'Atacada no siempre significa en peligro, y defendida no siempre significa a salvo. Primero aprende a ver ambas cosas.',
    ],
    ejemplos: [
      { fen: '7k/8/8/3p4/8/2N5/8/K7 w - - 0 1', texto: 'El peón de d5 está colgado: lo ataca el caballo y nada lo defiende.', afirma: [{ tipo: 'atacantes', casilla: 'd5', de: 'blancas', n: 1 }, { tipo: 'atacantes', casilla: 'd5', de: 'negras', n: 0 }] },
      { fen: '7k/8/4p3/3p4/8/2N5/8/K7 w - - 0 1', texto: 'Con otro peón en e6, el de d5 está atacado y defendido.', afirma: [{ tipo: 'atacantes', casilla: 'd5', de: 'blancas', n: 1 }, { tipo: 'atacantes', casilla: 'd5', de: 'negras', n: 1 }] },
    ],
    errores: [
      { texto: 'No ver a un atacante que está lejos.', clase: 'amenaza-no-vista', repasar: 'captura' },
      { texto: 'Creer que un peón defiende la casilla que tiene enfrente.', clase: 'regla', repasar: 'peon' },
    ],
    ejercicios: [
      { texto: 'Tocar todas las piezas colgadas de ambos bandos.', fuente: 'generador' },
      { texto: 'Defender una pieza con la jugada correcta.', fuente: 'generador', porque: true },
    ],
    dominio: '7 de 8 posiciones nuevas con al menos seis piezas en el tablero.',
  },
  {
    ...base,
    id: 'capturar-gratis',
    titulo: 'Capturar lo que está colgado',
    objetivo: 'Encuentra y captura material gratis en una posición de partida.',
    prerequisitos: ['defendida'],
    piensa: ['observar', 'candidatas'],
    ensena: [{ id: 'recaptura', termino: 'recapturar', patron: 'recaptur\\w*', definicion: 'Capturar de vuelta en la misma casilla, justo después de una captura del rival.' }],
    explicacion: [
      'En cada turno, recorre las piezas del rival y pregunta: ¿quién la ataca?, ¿quién la defiende?',
      'Si algo está colgado, comprueba qué puede hacer el rival después de tu captura.',
      'Si hay dos piezas colgadas, empieza por comparar su valor.',
    ],
    ejemplos: [
      { fen: 'r3k2r/ppp2ppp/2n5/3b4/8/2N2N2/PPP2PPP/R3K2R w KQkq - 0 1', texto: 'El alfil de d5 no tiene defensa. El caballo de c3 lo captura gratis.', afirma: [{ tipo: 'atacantes', casilla: 'd5', de: 'negras', n: 0 }, { tipo: 'mejor-unica', jugada: 'c3d5' }] },
    ],
    errores: [
      { texto: 'Mirar solo la zona donde se jugó la última jugada.', clase: 'candidata-omitida', repasar: 'defendida' },
      { texto: 'Capturar una pieza que sí tenía defensa.', clase: 'calculo-incompleto', repasar: 'defendida' },
    ],
    ejercicios: [
      { texto: 'Recorrer las piezas del rival y marcar cada una: colgada o defendida.', fuente: 'generador' },
      { texto: 'Comparar dos capturas parecidas y explicar cuál es una trampa.', fuente: 'propio', porque: true },
      { texto: 'Encontrar la captura que gana material (posiciones reales con el tema hangingPiece).', fuente: 'lichess', porque: true },
    ],
    dominio: '7 de 8 posiciones nuevas, al menos dos con una captura engañosa.',
  },
  {
    ...base,
    id: 'casilla-segura',
    titulo: '¿Es segura la casilla?',
    objetivo: 'Antes de mover, comprueba si el rival puede ganar la pieza en su nueva casilla.',
    prerequisitos: ['defendida'],
    piensa: ['revisar'],
    ensena: [{ id: 'casilla-segura', termino: 'casilla segura', patron: 'segur[ao]s?', definicion: 'Casilla donde el rival no gana material al capturar tu pieza.' }],
    explicacion: [
      'Antes de soltar la pieza, mira la casilla de llegada desde el lado del rival.',
      'Pregunta: ¿qué pieza rival puede capturar aquí?',
      'Los peones son los guardias más fáciles de olvidar: revisa sus dos diagonales.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/3p4/8/8/3R1PPP/6K1 w - - 0 1', texto: 'En d4 nadie ataca a la torre. La fila 4 tiene dos casillas vigiladas por el peón de d5: c4 y e4.', afirma: [{ tipo: 'atacantes', casilla: 'd4', de: 'negras', n: 0 }, { tipo: 'atacantes', casilla: 'c4', de: 'negras', n: 1 }, { tipo: 'atacantes', casilla: 'e4', de: 'negras', n: 1 }] },
    ],
    errores: [
      { texto: 'Mirar solo lo que tu pieza va a atacar.', clase: 'amenaza-no-vista' },
      { texto: 'Olvidar los peones rivales.', clase: 'amenaza-no-vista', repasar: 'peon' },
    ],
    ejercicios: [
      { texto: 'Marcar las casillas seguras para una pieza.', fuente: 'generador', porque: true },
      { texto: 'Llevar una pieza a su destino sin pisar casillas peligrosas.', fuente: 'generador' },
    ],
    dominio: '7 de 8 posiciones nuevas con cinco tipos de pieza distintos.',
  },
  {
    ...base,
    id: 'salvar-pieza',
    titulo: 'Salvar una pieza atacada',
    objetivo: 'Encuentra las formas de salvar una pieza y elige la mejor.',
    prerequisitos: ['capturar-gratis', 'casilla-segura'],
    piensa: ['candidatas', 'decidir'],
    ensena: [],
    explicacion: [
      'Hay cuatro respuestas básicas: moverla a una casilla segura, defenderla, capturar al atacante o interponer algo.',
      'Defender no basta si el atacante vale menos. Si un peón ataca tu caballo, defenderlo todavía pierde material.',
      'Compara las respuestas antes de elegir. La primera que ves no siempre es la mejor.',
    ],
    ejemplos: [
      { fen: '4k3/p4ppp/8/8/1p6/2N5/PPP2PPP/4K3 w - - 0 1', texto: 'El peón de b4 ataca al caballo. Aunque b2 lo defiende, perdería 3 puntos por 1. En d5 está seguro.', afirma: [{ tipo: 'atacantes', casilla: 'c3', de: 'negras', n: 1 }, { tipo: 'atacantes', casilla: 'c3', de: 'blancas', n: 1 }, { tipo: 'linea', jugadas: ['g2g3', 'b4c3', 'b2c3'], balance: -2 }, { tipo: 'atacantes', casilla: 'd5', de: 'negras', n: 0 }] },
    ],
    errores: [
      { texto: 'Defender cuando el atacante vale menos.', clase: 'mala-evaluacion', repasar: 'valor' },
      { texto: 'Mover la pieza a otra casilla atacada.', clase: 'calculo-incompleto', repasar: 'casilla-segura' },
      { texto: 'No considerar capturar al atacante.', clase: 'candidata-omitida', repasar: 'captura' },
    ],
    ejercicios: [
      { texto: 'Clasificar cada respuesta posible: mover, defender, capturar o interponer.', fuente: 'generador' },
      { texto: 'Salvar la pieza en una posición real.', fuente: 'lichess', porque: true },
    ],
    dominio: '7 de 8 posiciones nuevas con las cuatro respuestas representadas.',
  },
  {
    ...base,
    id: 'intercambios',
    titulo: 'Intercambios',
    objetivo: 'Calcula si una captura con recaptura gana, pierde o iguala material.',
    prerequisitos: ['capturar-gratis'],
    piensa: ['calcular'],
    ensena: [{ id: 'intercambio', termino: 'intercambio', patron: 'intercambi\\w*', definicion: 'Captura seguida de recaptura. Se compara lo que gana cada bando.' }],
    explicacion: [
      'En un intercambio tú capturas y el rival recaptura. Resta: lo que ganas menos lo que pierdes.',
      'Capturar con la pieza menos valiosa suele costar menos.',
      'Cambiar pieza por pieza del mismo valor es igual en material. Si te conviene depende de la posición, y lo verás más adelante.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/3p4/4n3/8/8/4RPPP/6K1 w - - 0 1', texto: 'Torre por caballo: ganas 3 y pierdes 5. Resultado: 2 puntos menos.', afirma: [{ tipo: 'linea', jugadas: ['e2e5', 'd6e5'], balance: -2 }] },
      { fen: '2b3k1/3r1ppp/8/4N3/8/8/5PPP/6K1 w - - 0 1', texto: 'Caballo por torre: ganas 5 y pierdes 3. Resultado: 2 puntos más.', afirma: [{ tipo: 'linea', jugadas: ['e5d7', 'c8d7'], balance: 2 }] },
    ],
    errores: [
      { texto: 'Detener la cuenta antes de la recaptura.', clase: 'calculo-incompleto' },
      { texto: 'Rechazar toda captura de una pieza defendida.', clase: 'mala-evaluacion', repasar: 'valor' },
    ],
    ejercicios: [
      { texto: 'Decir el resultado en puntos de un intercambio.', fuente: 'generador' },
      { texto: 'Elegir con cuál de dos piezas capturar.', fuente: 'generador', porque: true },
    ],
    dominio: '7 de 8 posiciones nuevas.',
  },
  {
    ...base,
    id: 'contar',
    titulo: 'Contar atacantes y defensores',
    objetivo: 'Decide si conviene capturar en una casilla donde se cruzan varias piezas.',
    prerequisitos: ['intercambios'],
    piensa: ['calcular', 'decidir'],
    ensena: [],
    explicacion: [
      'Cuenta cuántas piezas atacan la casilla y cuántas la defienden.',
      'Si atacas más veces de las que se defiende, la captura puede funcionar. Falta revisar el valor.',
      'Imagina la secuencia completa, de la pieza menos valiosa a la más valiosa, y suma en cada paso. Cualquiera puede detenerse cuando le convenga.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/5n2/3p4/8/2N5/5PPP/3R2K1 w - - 0 1', texto: 'Dos atacantes contra un defensor en d5: tras las tres capturas, las blancas ganan un peón.', afirma: [{ tipo: 'atacantes', casilla: 'd5', de: 'blancas', n: 2 }, { tipo: 'atacantes', casilla: 'd5', de: 'negras', n: 1 }, { tipo: 'linea', jugadas: ['c3d5', 'f6d5', 'd1d5'], balance: 1 }] },
      { fen: '6k1/5ppp/4pn2/3p4/8/2N5/5PPP/3R2K1 w - - 0 1', texto: 'Con un segundo defensor en e6, la misma secuencia termina mal: 4 puntos menos.', afirma: [{ tipo: 'atacantes', casilla: 'd5', de: 'negras', n: 2 }, { tipo: 'linea', jugadas: ['c3d5', 'f6d5', 'd1d5', 'e6d5'], balance: -4 }] },
    ],
    errores: [
      { texto: 'Contar piezas sin fijarse en su valor.', clase: 'mala-evaluacion', repasar: 'valor' },
      { texto: 'Olvidar a un defensor.', clase: 'calculo-incompleto', repasar: 'defendida' },
    ],
    ejercicios: [
      { texto: 'Contar atacantes y defensores de una casilla.', fuente: 'generador' },
      { texto: 'Decidir: capturar o no, y mostrar la secuencia.', fuente: 'generador', porque: true },
      { texto: 'Caballos y peones: gana quien logre 3 puntos de ventaja.', fuente: 'mini-partida' },
    ],
    dominio: '7 de 8 posiciones nuevas, la mitad en las que no conviene capturar.',
  },
  {
    ...base,
    id: 'amenaza',
    titulo: '¿Qué quiere mi rival?',
    objetivo: 'Después de cada jugada rival, nombra su amenaza más seria.',
    prerequisitos: ['capturar-gratis', 'intercambios'],
    piensa: ['observar'],
    ensena: [{ id: 'amenaza', termino: 'amenaza', patron: 'amenaz\\w*', definicion: 'Lo que el rival haría si pudiera jugar dos veces seguidas.' }],
    explicacion: [
      'Truco: imagina que tú no juegas y al rival le toca otra vez. ¿Qué haría?',
      'Busca en orden: jaque mate, capturas de piezas colgadas y ataques a piezas más valiosas.',
      'Una amenaza no siempre obliga a defender, pero siempre hay que verla.',
    ],
    ejemplos: [
      { fen: 'rnb1k1nr/pppp1ppp/5q2/2b1p3/4P3/P1N5/1PPP1PPP/R1BQKBNR w KQkq - 1 4', texto: 'La dama de f6 y el alfil de c5 apuntan a f2. Si las blancas se distraen, la dama captura en f2 y es mate.', afirma: [{ tipo: 'amenaza-mate', jugadas: ['f6f2'] }] },
    ],
    errores: [
      { texto: 'Pensar solo en el plan propio.', clase: 'amenaza-no-vista' },
      { texto: 'Ver la pieza que se movió, pero no la que quedó con el camino libre detrás.', clase: 'amenaza-no-vista', repasar: 'defendida' },
    ],
    ejercicios: [
      { texto: 'Señalar la jugada que el rival amenaza.', fuente: 'lichess' },
      { texto: 'Elegir la respuesta que resuelve la amenaza.', fuente: 'lichess', porque: true },
    ],
    dominio: '7 de 8 posiciones nuevas, al menos una sin amenaza real.',
  },
  {
    ...base,
    id: 'evaluar-basico',
    titulo: 'Evaluar: ¿quién está mejor?',
    objetivo: 'Da un veredicto de la posición y lo justifica con material, rey y piezas colgadas.',
    prerequisitos: ['amenaza', 'contar'],
    piensa: ['evaluar'],
    ensena: [{ id: 'evaluar', termino: 'evaluar', patron: 'evalu\\w*|evalú\\w*|veredictos?', definicion: 'Decir quién está mejor, por cuánto y por qué.' }],
    explicacion: [
      'Evaluar es responder tres preguntas: quién está mejor, por cuánto y por qué.',
      'Por ahora usa tres señales, en este orden: ¿algún rey corre peligro inmediato?, ¿hay algo colgado?, ¿quién tiene más material?',
      'El orden importa: un mate en camino vale más que cualquier cantidad de puntos.',
      'Primero escribe tu veredicto y después compáralo con Stockfish. Así entrenas tu juicio, no tu memoria.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', texto: 'Reyes tranquilos, nada colgado y una torre de más: las blancas están claramente mejor.', afirma: [{ tipo: 'favorece', a: 'blancas' }] },
      { fen: '3r2k1/5ppp/8/8/N7/8/R4PPP/6K1 b - - 0 1', texto: 'Las blancas tienen un caballo de más, pero juegan las negras y dan mate en d1. El rey manda sobre el material.', afirma: [{ tipo: 'favorece', a: 'negras' }, { tipo: 'mates-en-1', jugadas: ['d8d1'] }] },
    ],
    errores: [
      { texto: 'Contar puntos y no mirar al rey.', clase: 'mala-evaluacion', repasar: 'amenaza' },
      { texto: 'Evaluar sin fijarse a quién le toca.', clase: 'mala-evaluacion', repasar: 'bandos' },
    ],
    ejercicios: [
      { texto: 'Decir qué señal decide la posición: un rey en peligro, algo que se gana capturando o el material.', fuente: 'propio' },
      { texto: 'Dar un veredicto en cinco grados y elegir la razón principal. Se compara con Stockfish.', fuente: 'lichess', porque: true },
    ],
    dominio: '7 de 8 veredictos nuevos a un grado o menos de Stockfish y con la razón correcta.',
  },
  {
    ...base,
    id: 'rutina',
    titulo: 'El método: pensar antes de mover',
    objetivo: 'Aplica el método completo y evita jugadas que pierden material o permiten mate.',
    prerequisitos: ['salvar-pieza', 'evaluar-basico'],
    piensa: ['observar', 'evaluar', 'candidatas', 'calcular', 'decidir', 'revisar'],
    ensena: [{ id: 'candidata', termino: 'jugada candidata', patron: 'candidatas?', definicion: 'Jugada que vale la pena analizar antes de decidir.' }],
    explicacion: [
      'Observa: ¿qué cambió y qué amenaza el rival?',
      'Evalúa: ¿quién está mejor y por qué?',
      'Elige dos o tres candidatas. Busca primero jaques, capturas y amenazas, tuyas y del rival.',
      'Calcula cada una: ¿cuál es la respuesta más molesta del rival?',
      'Decide comparando cómo queda la posición al final de cada una.',
      'Revisa antes de soltar la pieza: ¿dejo algo colgado?, ¿permito un mate?',
      'Al principio es lento y está bien. Con práctica, varios pasos se vuelven automáticos.',
    ],
    ejemplos: [
      { fen: '3r2k1/5ppp/8/8/8/p7/5PPP/R5K1 w - - 0 1', texto: 'El peón de a3 está colgado. Pero si la torre lo captura, deja la primera fila y las negras dan mate en d1. La revisión final lo detecta.', afirma: [{ tipo: 'atacantes', casilla: 'a3', de: 'negras', n: 0 }, { tipo: 'linea', jugadas: ['a1a3', 'd8d1'], termina: 'mate' }] },
    ],
    errores: [
      { texto: 'Enamorarse de la primera jugada y no buscar otra.', clase: 'candidata-omitida' },
      { texto: 'Suponer que el rival responderá lo que te conviene.', clase: 'calculo-incompleto', repasar: 'amenaza' },
      { texto: 'Olvidar lo que hacía la pieza en su casilla anterior.', clase: 'amenaza-no-vista', repasar: 'defendida' },
    ],
    ejercicios: [
      { texto: 'Registrar candidatas, respuesta esperada y razón. La aplicación compara cada paso con el análisis.', fuente: 'lichess', porque: true },
      { texto: 'Partida completa con una pausa en tres momentos, en la que se anota la respuesta esperada del rival.', fuente: 'partida', porque: true },
    ],
    dominio: '7 de 9 posiciones nuevas con jugada correcta, y la respuesta principal del rival prevista en al menos seis.',
  },
];
