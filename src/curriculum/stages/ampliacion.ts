import type { Claim, DetailedSkill, Example } from '../types.ts';

/** Lecciones que amplían las etapas 4, 6, 7 y 9. Cada una entra al final de su etapa. */
const nivel = 'detalle' as const;
const linea = (jugadas: string, extra: { termina?: 'mate'; balance?: number } = { termina: 'mate' }): Claim => ({ tipo: 'linea', jugadas: jugadas.split(' '), ...extra });
const ej = (fen: string, texto: string, ...afirma: Claim[]): Example => ({ fen, texto, afirma });
const practica = (a: string, b: string): DetailedSkill['ejercicios'] => [{ texto: a, fuente: 'lichess', porque: true }, { texto: b, fuente: 'lichess' }];

export const tacticaAmpliada: DetailedSkill[] = [
  {
    nivel, etapa: 4, id: 'atraccion', titulo: 'La atracción', objetivo: 'Obliga a una pieza rival a ir a la casilla donde te conviene.', prerequisitos: ['sacrificio', 'descubierto'], piensa: ['candidatas', 'calcular'],
    ensena: [{ id: 'atraccion', termino: 'atracción', patron: 'atracción|atra(e|er|es|jo|jiste|íd[oa])', definicion: 'Entregar algo para que una pieza rival tenga que ir a una casilla mala para ella.' }],
    explicacion: [
      'Muchas ideas fallan solo porque el rey o una pieza del rival está a un paso de donde te conviene.',
      'En vez de descartar la idea, busca una entrega que la lleve ahí. Casi siempre es un jaque que solo se puede contestar capturando.',
      'El rey es la pieza que más se atrae, porque un jaque deja pocas respuestas. También se atrae a la dama o a una torre.',
      'Antes de entregar, calcula la línea completa: si el rival puede no aceptar, la idea cambia.',
    ],
    ejemplos: [
      ej('3q2k1/6p1/8/4N3/8/8/5PP1/6KR w - - 0 1', 'La torre se entrega en h8. El rey la captura y el caballo ataca rey y dama desde f7.', { tipo: 'mejor-unica', jugada: 'h1h8' }, linea('h1h8 g8h8 e5f7 h8g8 f7d8', { balance: 4 })),
      ej('6k1/6p1/3q4/4N3/8/8/5PP1/6KR w - - 0 1', 'La misma idea con la dama en d6.', linea('h1h8 g8h8 e5f7 h8g8 f7d6', { balance: 4 })),
      ej('rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 1', 'Réti contra Tartakower, Viena 1910: la dama se entrega en d8 para dar jaque doble al rey.', { tipo: 'mejor-unica', jugada: 'd3d8' }, linea('d3d8 e8d8 d2g5 d8c7 g5d8')),
    ],
    errores: [{ texto: 'Descartar una idea porque el rey no está en el lugar exacto.', clase: 'candidata-omitida' }, { texto: 'Entregar sin revisar qué pasa si el rival no captura.', clase: 'calculo-incompleto', repasar: 'sacrificio' }],
    ejercicios: practica('Encontrar la entrega y decir qué pieza se atrajo.', 'Jugar la línea completa.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 4, id: 'interferencia', titulo: 'La interferencia', objetivo: 'Corta la línea entre un defensor lejano y lo que cuida.', prerequisitos: ['atraccion'], piensa: ['observar', 'candidatas'],
    ensena: [{ id: 'interferencia', termino: 'interferencia', patron: 'interferencias?', definicion: 'Poner una pieza en medio de la línea entre un defensor y lo que cuidaba.' }],
    explicacion: [
      'Las torres, los alfiles y las damas defienden desde lejos. Su defensa depende de que la línea esté libre.',
      'Si te pones en medio con una jugada que obliga, el defensor deja de servir por un turno. Con eso basta.',
      'Es de los temas más difíciles de ver, porque la pieza se coloca en una casilla vacía donde muchas veces la pueden capturar.',
      'Para encontrarla, haz la lista de lo que el rival cuida desde lejos y recorre las casillas que hay en medio.',
    ],
    ejemplos: [ej('8/4kpp1/8/r6n/4P3/2N5/5PP1/6KR w - - 0 1', 'El caballo salta a d5 con jaque y tapa la línea de la torre. El caballo de h5 queda sin defensa, y si la torre captura en d5 la recaptura el peón.', { tipo: 'mejor-unica', jugada: 'c3d5' }, linea('c3d5 e7d6 h1h5', { balance: 3 }))],
    errores: [{ texto: 'Creer que una pieza está defendida sin mirar si la línea se puede cortar.', clase: 'candidata-omitida', repasar: 'defendida' }, { texto: 'Atravesarse con una jugada que no obliga a nada.', clase: 'calculo-incompleto' }],
    ejercicios: practica('Encontrar dónde ponerse en medio y decir a quién se le cortó la línea.', 'Jugar la línea y cobrar.'),
    dominio: '5 de 7 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 4, id: 'despeje', titulo: 'El despeje', objetivo: 'Quita una pieza propia que estorba a otra, sin regalarle un turno al rival.', prerequisitos: ['atraccion'], piensa: ['observar', 'candidatas', 'calcular'],
    ensena: [{ id: 'despeje', termino: 'despeje', patron: 'despej\\w*', definicion: 'Mover una pieza propia para dejarle a otra su casilla o su línea.' }],
    explicacion: [
      'A veces lo que impide ganar no es el rival, sino una pieza tuya parada en el lugar equivocado.',
      'La solución es quitarla con una jugada que obligue: un jaque, una captura o una amenaza. Incluso vale entregarla.',
      'Hay dos formas: dejar libre una casilla que otra pieza va a ocupar, o dejar libre una línea por la que va a pasar.',
    ],
    ejemplos: [ej('5rk1/6p1/6P1/8/8/8/1PK5/3Q3R w - - 0 1', 'La torre se entrega en h8 para dejarle la columna a la dama. Este mate se estudia desde hace más de 500 años.', linea('h1h8 g8h8 d1h1 h8g8 h1h7'))],
    errores: [{ texto: 'Descartar un ataque porque una pieza propia está en medio.', clase: 'candidata-omitida' }, { texto: 'Quitarla despacio y darle un turno al rival.', clase: 'calculo-incompleto' }],
    ejercicios: practica('Encontrar la pieza que estorba y decir quién aprovecha el lugar.', 'Jugar la línea completa.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 4, id: 'rayos-x', titulo: 'Los rayos X', objetivo: 'Cuenta los apoyos que atraviesan una pieza rival.', prerequisitos: ['sacrificio', 'contar'], piensa: ['observar', 'calcular'],
    ensena: [{ id: 'rayos-x', termino: 'rayos X', patron: 'rayos x', definicion: 'Apoyo de una torre, un alfil o una dama a través de una pieza que está en medio y que va a moverse.' }],
    explicacion: [
      'Cuando cuentas atacantes y defensores de una casilla, la línea no termina en la primera pieza.',
      'Si la pieza rival que está en medio captura en esa casilla, deja libre el paso y la tuya recaptura.',
      'Por eso una captura que parece regalar la dama puede ser correcta. También funciona en tu contra.',
    ],
    ejemplos: [
      ej('3r2k1/5ppp/2p5/3q4/7Q/8/5PPP/3R2K1 w - - 0 1', 'La dama captura en d8. La dama negra recaptura y la torre de d1 da mate.', linea('h4d8 d5d8 d1d8')),
      ej('1r4k1/5ppp/2p5/1q6/5Q2/8/5PPP/1R4K1 w - - 0 1', 'La misma idea en la columna b.', linea('f4b8 b5b8 b1b8')),
    ],
    errores: [{ texto: 'Contar solo las piezas que tocan la casilla de forma directa.', clase: 'calculo-incompleto', repasar: 'contar' }, { texto: 'Creer que toda captura con la dama es un regalo.', clase: 'candidata-omitida' }],
    ejercicios: practica('Señalar la pieza que apoya a través de una rival.', 'Jugar la línea que lo aprovecha.'),
    dominio: '5 de 7 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 4, id: 'peon-corona', titulo: 'El peón que corona', objetivo: 'Usa un peón avanzado para ganar y elige bien en qué se convierte.', prerequisitos: ['sacrificio', 'coronacion'], piensa: ['candidatas', 'calcular'],
    ensena: [],
    explicacion: [
      'Un peón cerca del final obliga al rival a vigilarlo todo el tiempo. Esa obligación crea tácticas.',
      'Las tres formas de ayudarlo: avanzar, capturar hacia una casilla libre y quitar a la pieza que lo bloquea.',
      'Casi siempre conviene la dama. Las excepciones son un caballo que da un jaque decisivo, y una torre o un alfil para no dejar ahogado al rey.',
      'Cuenta qué pieza del rival puede capturar el peón convertido. Aun así puede valer la pena si gastó una torre en ello.',
    ],
    ejemplos: [
      ej('3r2k1/3P1ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', 'La torre se entrega en e8. Al capturarla, la torre negra deja que el peón capture, corone y dé mate.', linea('e1e8 d8e8 d7e8q')),
      ej('2r3k1/2P2ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'La misma idea del otro lado.', linea('d1d8 c8d8 c7d8q')),
      ej('8/4P1k1/3q4/8/8/8/5PP1/6K1 w - - 0 1', 'Convertirse en caballo da jaque y ataca la dama.', { tipo: 'mejor-unica', jugada: 'e7e8n' }),
      ej('8/1k1P4/4q3/8/8/8/5PP1/6K1 w - - 0 1', 'Otra vez el caballo gana la dama.', { tipo: 'mejor-unica', jugada: 'd7d8n' }),
    ],
    errores: [{ texto: 'Elegir la dama sin mirar si el caballo hace algo mejor.', clase: 'candidata-omitida' }, { texto: 'Avanzar el peón cuando todavía lo pueden bloquear o capturar.', clase: 'calculo-incompleto', repasar: 'casilla-segura' }],
    ejercicios: practica('Encontrar cómo llega el peón y en qué se convierte.', 'Jugar la línea completa.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 4, id: 'mate-coz', titulo: 'El mate de la coz', objetivo: 'Reconoce y prepara el mate de caballo a un rey encerrado por los suyos.', prerequisitos: ['sacrificio', 'descubierto'], piensa: ['candidatas', 'calcular'],
    ensena: [{ id: 'coz', termino: 'mate de la coz', patron: 'mate de la coz', definicion: 'Mate de caballo a un rey rodeado por sus propias piezas.' }],
    explicacion: [
      'Los jugadores fuertes no calculan cada mate desde cero: reconocen figuras que ya vieron muchas veces. Esta es la primera.',
      'La señal es un rey en el rincón con una torre y peones propios a su lado, y un caballo tuyo cerca.',
      'Si todavía le queda una salida, busca cómo obligar a sus piezas a taparla. La entrega de la dama junto al rey es la forma clásica.',
    ],
    ejemplos: [
      ej('6rk/6pp/7N/8/8/8/6PP/7K w - - 0 1', 'El caballo da mate en f7: la torre y los peones encierran a su rey.', { tipo: 'mates-en-1', jugadas: ['h6f7'] }),
      ej('1n4rk/6pp/8/6N1/8/8/6PP/7K w - - 0 1', 'El mismo mate desde g5.', { tipo: 'mates-en-1', jugadas: ['g5f7'] }),
      ej('7k/6pp/1q6/8/8/8/5nPP/R4RK1 b - - 0 1', 'Jaque doble, el rey al rincón, la dama se entrega en g1 y el caballo termina.', linea('f2h3 g1h1 b6g1 f1g1 h3f2')),
    ],
    errores: [{ texto: 'No considerar la entrega de la dama porque parece absurda.', clase: 'candidata-omitida' }, { texto: 'Dar el jaque de caballo cuando el rey todavía tiene una casilla.', clase: 'calculo-incompleto', repasar: 'mate-en-uno' }],
    ejercicios: practica('Dar el mate y decir por qué el rey no puede huir.', 'Preparar la figura en dos o tres jugadas.'),
    dominio: '5 de 7 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 4, id: 'mate-torre-alfil', titulo: 'Mates de torre y alfil', objetivo: 'Reconoce las figuras de la ópera, de Morphy y de Pillsbury.', prerequisitos: ['mate-coz', 'mate-apoyado'], piensa: ['candidatas', 'calcular'],
    ensena: [{ id: 'opera', termino: 'mate de la ópera', patron: 'mate de la ópera', definicion: 'La torre da mate junto al rey en su última fila, protegida por un alfil.' }, { id: 'morphy', termino: 'mate de Morphy', patron: 'mate de Morphy', definicion: 'El alfil da jaque al rey del rincón y la torre le cierra la columna de al lado.' }, { id: 'pillsbury', termino: 'mate de Pillsbury', patron: 'mate de Pillsbury', definicion: 'La torre da jaque por la columna del rey y el alfil le quita el rincón.' }],
    explicacion: [
      'La torre domina columnas y filas; el alfil, diagonales. Juntos cierran todas las salidas de un rey en la orilla.',
      'En la figura de la ópera la torre toca al rey y el alfil la protege.',
      'En las otras dos falta el peón que cubría la columna. La torre la ocupa y el alfil apunta al rincón. Cambia solo quién da el jaque.',
      'La señal para buscarlas: una columna libre hacia el rey y un alfil en una diagonal larga.',
    ],
    ejemplos: [
      ej('4k3/5ppp/8/6B1/8/8/5PPP/3R2K1 w - - 0 1', 'La torre da mate en d8 con apoyo del alfil.', { tipo: 'mates-en-1', jugadas: ['d1d8'] }),
      ej('4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1', 'Morphy, París 1858: la dama se entrega en b8 y la torre da mate en d8.', { tipo: 'mejor-unica', jugada: 'b3b8' }, linea('b3b8 d7b8 d1d8')),
      ej('7k/7p/8/5p2/8/8/3B1P1P/6RK w - - 0 1', 'El alfil da mate desde c3 y la torre cierra la columna g.', { tipo: 'mates-en-1', jugadas: ['d2c3'] }),
      ej('5rk1/5p1p/8/8/8/2B5/5P2/R6K w - - 0 1', 'La torre da mate desde g1 y el alfil cubre h8.', { tipo: 'mates-en-1', jugadas: ['a1g1'] }),
    ],
    errores: [{ texto: 'Ver la columna libre y olvidar la diagonal.', clase: 'candidata-omitida' }, { texto: 'No revisar si el rival puede poner una pieza en medio.', clase: 'calculo-incompleto', repasar: 'mate-apoyado' }],
    ejercicios: practica('Dar el mate y nombrar la figura.', 'Llegar a la figura en dos o tres jugadas.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 4, id: 'mate-torre-caballo', titulo: 'Mates de torre y caballo', objetivo: 'Reconoce el mate árabe, el de Anastasia y el del gancho.', prerequisitos: ['mate-torre-alfil'], piensa: ['candidatas', 'calcular'],
    ensena: [{ id: 'arabe', termino: 'mate árabe', patron: 'mate árabe', definicion: 'La torre toca al rey del rincón y un caballo la protege.' }, { id: 'anastasia', termino: 'mate de Anastasia', patron: 'mate de Anastasia', definicion: 'La torre da jaque por la orilla y un caballo le quita al rey las casillas de al lado.' }, { id: 'gancho', termino: 'mate del gancho', patron: 'mate del gancho', definicion: 'La torre toca al rey, el caballo la protege y un peón protege al caballo.' }],
    explicacion: [
      'El caballo hace dos trabajos a la vez: protege a la torre y quita casillas que ella no alcanza.',
      'En el mate árabe el caballo está a dos pasos en diagonal del rey, que está en el rincón.',
      'En el de Anastasia el rey está en la orilla y el caballo en su misma fila, a tres casillas.',
      'Mira siempre dónde está el caballo antes de dar jaque con la torre: a veces primero hay que traerlo.',
    ],
    ejemplos: [
      ej('7k/R7/5N2/8/8/8/5PPP/6K1 w - - 0 1', 'Mate árabe: la torre llega a h7 y el caballo la protege.', { tipo: 'mates-en-1', jugadas: ['a7h7'] }),
      ej('k7/7R/2N5/8/8/8/5PPP/6K1 w - - 0 1', 'El mismo mate en el otro rincón.', { tipo: 'mates-en-1', jugadas: ['h7a7'] }),
      ej('8/4N1pk/8/8/R7/8/5PP1/6K1 w - - 0 1', 'Mate de Anastasia: la torre da jaque desde h4.', { tipo: 'mates-en-1', jugadas: ['a4h4'] }),
      ej('8/kp1N4/8/8/7R/8/5PP1/6K1 w - - 0 1', 'El mismo mate en la otra orilla.', { tipo: 'mates-en-1', jugadas: ['h4a4'] }),
      ej('5k2/5pp1/5N2/6P1/8/8/8/4R1K1 w - - 0 1', 'Mate del gancho: torre, caballo y peón en cadena.', { tipo: 'mates-en-1', jugadas: ['e1e8'] }),
    ],
    errores: [{ texto: 'Dar jaque con la torre donde el rey puede capturarla.', clase: 'calculo-incompleto', repasar: 'mate-apoyado' }, { texto: 'No notar que el caballo ya cubre la salida.', clase: 'candidata-omitida' }],
    ejercicios: practica('Dar el mate y nombrar la figura.', 'Llegar a la figura en dos o tres jugadas.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 4, id: 'mate-alfiles', titulo: 'Mates de dos alfiles', objetivo: 'Reconoce los mates en diagonales cruzadas y vecinas.', prerequisitos: ['mate-torre-alfil'], piensa: ['candidatas', 'calcular'],
    ensena: [{ id: 'boden', termino: 'mate de Boden', patron: 'mate de Boden', definicion: 'Dos alfiles dan mate en diagonales que se cruzan.' }, { id: 'vecinos', termino: 'mate de los alfiles vecinos', patron: 'alfiles vecinos', definicion: 'Dos alfiles dan mate en diagonales pegadas una a la otra.' }],
    explicacion: [
      'Un alfil solo cubre un color. Dos alfiles cubren los dos, y juntos forman un muro que el rey no cruza.',
      'El de Boden aparece mucho contra el enroque largo: un alfil apunta a las casillas junto al rey y el otro entra por la orilla.',
      'Suele prepararse entregando la dama para que un peón abra la diagonal.',
    ],
    ejemplos: [
      ej('2kr4/p2p4/8/8/5B2/8/4BPPP/6K1 w - - 0 1', 'Mate de Boden: el alfil entra en a6.', { tipo: 'mates-en-1', jugadas: ['e2a6'] }),
      ej('4rk2/4p2p/8/8/2B5/8/PPPB4/1K6 w - - 0 1', 'El mismo mate en el lado corto.', { tipo: 'mates-en-1', jugadas: ['d2h6'] }),
      ej('6bk/8/8/8/8/3B4/3B1PPP/6K1 w - - 0 1', 'Diagonales vecinas: el alfil da mate desde c3.', { tipo: 'mates-en-1', jugadas: ['d2c3'] }),
    ],
    errores: [{ texto: 'Olvidar que un alfil lejano también quita casillas.', clase: 'candidata-omitida' }, { texto: 'No ver que un peón propio del rey le tapa la salida.', clase: 'calculo-incompleto' }],
    ejercicios: practica('Dar el mate y nombrar la figura.', 'Llegar a la figura en dos o tres jugadas.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 4, id: 'mate-dama-figuras', titulo: 'Figuras de mate con la dama', objetivo: 'Reconoce las charreteras, la cola de paloma y la golondrina.', prerequisitos: ['mate-coz', 'mate-apoyado'], piensa: ['candidatas', 'calcular'],
    ensena: [{ id: 'charreteras', termino: 'mate de las charreteras', patron: 'charreteras', definicion: 'Dos piezas propias tapan los costados del rey y el jaque llega de frente.' }, { id: 'paloma', termino: 'mate de la cola de paloma', patron: 'cola de paloma', definicion: 'La dama da mate pegada en diagonal y dos piezas propias del rey tapan lo que ella no alcanza.' }, { id: 'golondrina', termino: 'mate de la golondrina', patron: 'golondrina', definicion: 'La dama da mate pegada de frente y dos piezas propias del rey tapan las casillas de atrás.' }],
    explicacion: [
      'La dama pegada al rey le quita casi todas las casillas. Siempre le faltan las mismas dos.',
      'Si esas dos están ocupadas por piezas del propio rey, es mate.',
      'Por eso, cuando el rey rival está rodeado de sus piezas, no está más seguro: tiene menos salidas.',
      'La dama pegada al rey necesita protección. De lejos, no.',
    ],
    ejemplos: [
      ej('3rkr2/8/8/8/6Q1/8/5PPP/6K1 w - - 0 1', 'Charreteras: la dama da mate desde e6.', { tipo: 'mates-en-1', jugadas: ['g4e6'] }),
      ej('3rkr2/8/8/8/2Q5/8/5PPP/6K1 w - - 0 1', 'El mismo mate, con la dama desde el otro lado.', { tipo: 'mates-en-1', jugadas: ['c4e6'] }),
      ej('5b2/5kp1/8/3P4/4Q3/8/5PPP/6K1 w - - 0 1', 'Cola de paloma: la dama en e6, protegida por el peón.', { tipo: 'mates-en-1', jugadas: ['e4e6'] }),
      ej('3r1r2/4k3/8/3P4/6Q1/8/5PPP/6K1 w - - 0 1', 'Golondrina: la dama de frente en e6 y las torres tapan d8 y f8.', { tipo: 'mates-en-1', jugadas: ['g4e6'] }),
    ],
    errores: [{ texto: 'Acercar la dama sin protección.', clase: 'calculo-incompleto', repasar: 'mate-apoyado' }, { texto: 'Pensar que un rey rodeado de piezas está seguro.', clase: 'mala-evaluacion' }],
    ejercicios: practica('Dar el mate y nombrar la figura.', 'Llegar a la figura en dos o tres jugadas.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 4, id: 'mate-septima', titulo: 'Dos torres en la fila de los peones', objetivo: 'Da mate o gana con dos torres en la fila de los peones rivales.', prerequisitos: ['mate-coz', 'escalera'], piensa: ['candidatas', 'calcular'],
    ensena: [{ id: 'dos-torres', termino: 'mate de las dos torres', patron: 'mate de las dos torres', definicion: 'Dos torres juntas en la fila donde empezaron los peones rivales: una da el jaque y la otra la protege.' }],
    explicacion: [
      'Una torre en la fila de los peones rivales los ataca a todos y encierra al rey en su última fila.',
      'Dos torres ahí suelen decidir la partida: hay mate o jaques sin fin.',
      'El orden importa. Da jaque con la torre más cercana al rey y conserva la otra en la fila.',
    ],
    ejemplos: [
      ej('5rk1/1R1R4/8/8/8/8/5PPP/6K1 w - - 0 1', 'Tres jaques en la fila de los peones y mate. La torre de b7 llega al final a proteger.', { tipo: 'mejor-unica', jugada: 'd7g7' }, linea('d7g7 g8h8 g7h7 h8g8 b7g7')),
      ej('5rk1/1R5R/8/8/8/8/5PPP/6K1 w - - 0 1', 'La torre de h7 protege a la que da mate en g7.', { tipo: 'mates-en-1', jugadas: ['b7g7'] }),
    ],
    errores: [{ texto: 'Dar jaque con la torre equivocada y perder la fila.', clase: 'calculo-incompleto' }, { texto: 'Capturar peones cuando había mate.', clase: 'candidata-omitida', repasar: 'mate-en-dos' }],
    ejercicios: practica('Dar el mate y decir quién protege a la torre.', 'Llegar al mate en dos o tres jugadas.'),
    dominio: '5 de 7 posiciones nuevas al primer intento.',
  },
];

export const finalesAmpliados: DetailedSkill[] = [
  {
    nivel, etapa: 6, id: 'finales-peones', titulo: 'Finales de peones de partidas reales', objetivo: 'Calcula finales con varios peones hasta el resultado.', prerequisitos: ['convertir', 'calculo-largo'], piensa: ['calcular', 'evaluar'],
    ensena: [],
    explicacion: [
      'Los finales de peones no perdonan: casi siempre hay una sola jugada buena y se puede calcular hasta el final.',
      'Entregar peones para que otro pase es un recurso normal cuando los reyes están lejos.',
      'Antes de cambiar la última pieza, calcula el final de peones que queda. Es irreversible.',
      'Cuenta los movimientos de espera de cada lado: quien se queda sin ellos tiene que mover el rey.',
    ],
    ejemplos: [ej('8/ppp5/8/PPP5/5k2/8/8/7K w - - 0 1', 'El rey negro está más cerca. Aun así, el peón de en medio se entrega y al final nadie alcanza al de la orilla.', { tipo: 'mejor-unica', jugada: 'b5b6' }, { tipo: 'favorece', a: 'blancas' })],
    errores: [{ texto: 'Jugar por intuición en lugar de contar.', clase: 'calculo-incompleto', repasar: 'regla-cuadrado' }, { texto: 'No considerar la entrega de un peón.', clase: 'candidata-omitida' }],
    ejercicios: practica('Encontrar la jugada y decir cómo queda la posición.', 'Decidir si se gana o se salva, y jugar la línea.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 6, id: 'finales-torres', titulo: 'Finales de torres de partidas reales', objetivo: 'Pone la torre a trabajar y decide entre atacar, defender o avanzar.', prerequisitos: ['convertir', 'finales-torre'], piensa: ['evaluar', 'candidatas', 'calcular'],
    ensena: [],
    explicacion: [
      'Son los finales que más aparecen. Con material casi igual, decide quién tiene la torre y el rey con más trabajo.',
      'La torre va detrás del peón pasado, sea tuyo o del rival.',
      'Entregar un peón por actividad suele ser mejor que quedarse defendiendo.',
      'Desde lejos la torre da jaques sin que el rey se le acerque. Déjale distancia.',
    ],
    ejemplos: [ej('6k1/5pp1/7p/P7/8/2r5/5PPP/3R2K1 w - - 0 1', 'La torre se pone detrás del peón pasado.', { tipo: 'mejor-unica', jugada: 'd1a1' }, { tipo: 'favorece', a: 'blancas' })],
    errores: [{ texto: 'Poner la torre delante de su propio peón.', clase: 'concepto-faltante', repasar: 'finales-torre' }, { texto: 'Defender un peón de forma pasiva cuando se podía contraatacar.', clase: 'mala-evaluacion' }],
    ejercicios: practica('Encontrar la jugada y decir cómo queda la posición.', 'Decidir si se gana o se salva, y jugar la línea.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 6, id: 'finales-alfiles', titulo: 'Finales de alfiles de partidas reales', objetivo: 'Usa los colores de las casillas y los peones lejanos a tu favor.', prerequisitos: ['convertir', 'finales-menores'], piensa: ['evaluar', 'calcular'],
    ensena: [],
    explicacion: [
      'El alfil trabaja en los dos lados del tablero a la vez. Un peón pasado lejano le da ventaja.',
      'Con alfiles del mismo color, pon tus peones en el color contrario y ataca los que el rival dejó en el tuyo.',
      'Con alfiles de distinto color, un peón o dos de más muchas veces no bastan.',
    ],
    ejemplos: [ej('6k1/5pp1/3b3p/8/P7/4B3/5PPP/6K1 w - - 0 1', 'Los dos alfiles van por el mismo color. El peón libre está lejos y el alfil blanco lo acompaña desde el otro lado.', { tipo: 'favorece', a: 'blancas' }), ej('8/8/3k4/3p1b2/3P1P2/3KB3/8/8 w - - 0 1', 'Alfiles de distinto color: las blancas tienen un peón de más y no basta.', { tipo: 'favorece', a: 'nadie' })],
    errores: [{ texto: 'Poner los peones en el color de tu propio alfil.', clase: 'concepto-faltante', repasar: 'finales-menores' }, { texto: 'Dar por ganado un final de distinto color.', clase: 'mala-evaluacion' }],
    ejercicios: practica('Encontrar la jugada y decir cómo queda la posición.', 'Decidir si se gana o se salva, y jugar la línea.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 6, id: 'finales-caballos', titulo: 'Finales de caballos de partidas reales', objetivo: 'Aprovecha que el caballo es lento y que sus jaques ganan piezas.', prerequisitos: ['convertir', 'finales-menores'], piensa: ['calcular', 'evaluar'],
    ensena: [],
    explicacion: [
      'Se juegan casi como finales de peones: importan el rey activo y el peón pasado lejano.',
      'El peón de la orilla es el que más le cuesta detener al caballo.',
      'Con tan pocas piezas, una horquilla decide. Revísala antes de cada jugada de rey, para los dos bandos.',
    ],
    ejemplos: [ej('6k1/5pp1/6n1/P7/8/1N6/5PP1/6K1 w - - 0 1', 'El peón avanza a a6 y el caballo negro no llega a detenerlo.', { tipo: 'mejor-unica', jugada: 'a5a6' }, { tipo: 'favorece', a: 'blancas' })],
    errores: [{ texto: 'Mover el rey a una casilla donde recibe una horquilla.', clase: 'amenaza-no-vista', repasar: 'horquilla' }, { texto: 'Creer que el caballo alcanza cualquier peón.', clase: 'mala-evaluacion' }],
    ejercicios: practica('Encontrar la jugada y decir cómo queda la posición.', 'Decidir si se gana o se salva, y jugar la línea.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 6, id: 'finales-damas', titulo: 'Finales de damas de partidas reales', objetivo: 'Avanza un peón pasado sin caer en jaques sin fin.', prerequisitos: ['convertir'], piensa: ['evaluar', 'calcular'],
    ensena: [],
    explicacion: [
      'Un peón muy avanzado vale más que varios peones atrasados.',
      'La dama puede acompañar sola al peón, porque cubre muchas casillas a la vez.',
      'La defensa es el jaque sin fin. Quien gana necesita un refugio para su rey; quien pierde busca abrirlo.',
      'Ofrecer el cambio de damas es un arma: si el rival tiene que evitarlo, gasta un turno.',
    ],
    ejemplos: [ej('6k1/5pp1/P2q3p/4p3/4p3/1Q5P/5PP1/6K1 w - - 0 1', 'Las negras tienen más peones, pero el blanco de a6 está a dos pasos.', { tipo: 'favorece', a: 'blancas' })],
    errores: [{ texto: 'Contar peones en vez de ver cuál está más cerca.', clase: 'mala-evaluacion' }, { texto: 'Avanzar sin pensar en los jaques del rival.', clase: 'amenaza-no-vista', repasar: 'amenaza' }],
    ejercicios: practica('Encontrar la jugada y decir cómo queda la posición.', 'Decidir si se gana o se salva, y jugar la línea.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
];

export const aperturaAmpliada: DetailedSkill[] = [
  {
    nivel, etapa: 7, id: 'punto-debil', titulo: 'El peón que solo cuida el rey', objetivo: 'Aprovecha la debilidad de f7 o f2 y protege la tuya.', prerequisitos: ['castigar'], piensa: ['observar', 'candidatas', 'calcular'],
    ensena: [],
    explicacion: [
      'En la posición inicial, f7 y f2 son los únicos peones que solo cuida el rey.',
      'Un alfil y un caballo apuntando ahí ya son una amenaza seria. Con la dama, más.',
      'Entregar una pieza en ese punto solo sirve si recuperas material o si el rey queda expuesto a jaques que puedes calcular.',
      'Para no sufrirlo tú: desarrolla, enrócate pronto y cuenta cuántas piezas apuntan a tu peón.',
    ],
    ejemplos: [ej('r2qkbnr/ppp1pppp/2np4/8/2B1P1b1/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1', 'El alfil se entrega en f7, el caballo da jaque desde g5 y la dama recupera el alfil.', { tipo: 'mejor-unica', jugada: 'c4f7' }, linea('c4f7 e8f7 f3g5 f7e8 d1g4', { balance: 1 }))],
    errores: [{ texto: 'Entregar en f7 sin nada que recuperar.', clase: 'calculo-incompleto', repasar: 'sacrificio' }, { texto: 'No contar quién apunta a tu propio peón.', clase: 'amenaza-no-vista', repasar: 'amenaza' }],
    ejercicios: practica('Señalar quién lo cuida y encontrar cómo empieza el ataque.', 'Jugar la línea hasta cobrar.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 7, id: 'rey-centro', titulo: 'El rey que se quedó en el centro', objetivo: 'Abre líneas y suma piezas contra un rey sin enrocar.', prerequisitos: ['punto-debil', 'seguridad-rey'], piensa: ['evaluar', 'candidatas', 'calcular'],
    ensena: [],
    explicacion: [
      'Un rey en el centro divide sus propias torres y queda en el camino de las columnas que se abren.',
      'Contra él, el tiempo vale más que el material. Abrir una columna puede valer un peón o una pieza.',
      'Pregunta siempre qué pieza tuya todavía no ataca. Sumarla suele ser más fuerte que un jaque apresurado.',
    ],
    ejemplos: [ej('3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 0 1', 'Morphy, París 1858: la torre se entrega en d7 y la otra ocupa su lugar.', { tipo: 'favorece', a: 'blancas' }, linea('d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8'))],
    errores: [{ texto: 'Cambiar piezas y dejar que el rey se escape.', clase: 'mala-evaluacion' }, { texto: 'Atacar con pocas piezas mientras las demás duermen.', clase: 'candidata-omitida', repasar: 'desarrollo' }],
    ejercicios: practica('Encontrar cómo empieza el ataque y qué consigue.', 'Llevarlo hasta el final.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
];

export const planesAmpliados: DetailedSkill[] = [
  {
    nivel, etapa: 9, id: 'ataque-enroque-corto', titulo: 'Contra el enroque corto', objetivo: 'Encuentra el punto de entrada contra un rey enrocado corto.', prerequisitos: ['ataque-rey', 'mate-torre-alfil'], piensa: ['evaluar', 'candidatas', 'calcular'],
    ensena: [],
    explicacion: [
      'Los puntos de entrada se repiten: h7, g7 y f7. Cada uno pide piezas distintas.',
      'El caballo que está delante del rey es su mejor guardián. Sin él, h7 queda débil.',
      'Cada peón que el rival movió junto a su rey deja casillas que ya no puede cuidar.',
      'La entrega del alfil en h7 es la más conocida. Solo funciona si el caballo y la dama llegan de inmediato.',
    ],
    ejemplos: [ej('rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1', 'El alfil se entrega en h7. El caballo y la dama llegan antes que los defensores.', { tipo: 'mejor-unica', jugada: 'd3h7' }, { tipo: 'favorece', a: 'blancas' })],
    errores: [{ texto: 'Entregar en h7 de memoria, sin calcular a dónde va el rey.', clase: 'calculo-incompleto' }, { texto: 'Olvidar que el rival contraataca en el centro.', clase: 'amenaza-no-vista', repasar: 'ataque-rey' }],
    ejercicios: practica('Encontrar cómo empieza el ataque y qué consigue.', 'Llevarlo hasta el final.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    nivel, etapa: 9, id: 'ataque-enroque-largo', titulo: 'Contra el enroque largo', objetivo: 'Encuentra el punto de entrada contra un rey enrocado largo.', prerequisitos: ['ataque-enroque-corto', 'mate-alfiles'], piensa: ['evaluar', 'candidatas', 'calcular'],
    ensena: [],
    explicacion: [
      'Después de enrocar largo, el rey deja sin cuidado el peón de la orilla. Muchos jugadores gastan un turno en acercarse a él.',
      'La columna c y las dos diagonales hacia el rey son los caminos más frecuentes.',
      'Con enroques en lados distintos, los dos atacan. Cuenta turnos: si vas un paso atrás, primero frena al rival.',
    ],
    ejemplos: [ej('2kr3r/pp1n1p1q/2p5/8/5B2/2Q5/4BPPP/6K1 w - - 0 1', 'La dama se entrega en c6 para abrir la diagonal y el alfil da mate en a6.', { tipo: 'mejor-unica', jugada: 'c3c6' }, linea('c3c6 b7c6 e2a6'))],
    errores: [{ texto: 'Atacar sin contar cuánto tarda el ataque del rival.', clase: 'amenaza-no-vista' }, { texto: 'No considerar la entrega que abre la diagonal.', clase: 'candidata-omitida', repasar: 'mate-alfiles' }],
    ejercicios: practica('Encontrar cómo empieza el ataque y qué consigue.', 'Llevarlo hasta el final.'),
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
];
