import type { DetailedSkill } from '../types.ts';

const base = { nivel: 'detalle' as const, etapa: 11 };
/** Preparación avanzada: decidir como lo hace un jugador muy fuerte y seguir mejorando por cuenta propia. */
export const avanzado: DetailedSkill[] = [
  {
    ...base, id: 'decidir-incierto', titulo: 'Decidir sin certeza', objetivo: 'Elige con buen criterio cuando no es posible calcularlo todo.', prerequisitos: ['partidas-modelo', 'comparar'], piensa: ['decidir'],
    ensena: [{ id: 'intuicion', termino: 'intuición', patron: 'intuici\\w+', definicion: 'Juicio rápido que nace de haber visto muchas posiciones parecidas. Propone jugadas; el cálculo las revisa.' }],
    explicacion: [
      'Muchas veces hay varias jugadas buenas. Buscar la perfecta gasta tiempo y no cambia el resultado.',
      'Usa un orden fijo: tu intuición propone dos o tres, el cálculo descarta las que tienen un problema concreto y tú eliges entre las que quedan.',
      'Descartar es más fácil que elegir. Una jugada se descarta con una sola respuesta fuerte del rival.',
      'Entre dos que sobreviven, prefiere la que mejora una pieza y te deja opciones.',
    ],
    ejemplos: [
      { fen: 'r1bq1rk1/pp2bppp/2n1pn2/3p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 9', texto: 'Varias jugadas de desarrollo mantienen el equilibrio. No hay una única respuesta.', afirma: [{ tipo: 'favorece', a: 'nadie' }] },
    ],
    errores: [
      { texto: 'Gastar mucho tiempo entre dos jugadas iguales.', clase: 'mala-evaluacion' },
      { texto: 'Seguir la intuición sin revisar la respuesta más fuerte.', clase: 'calculo-incompleto', repasar: 'mejor-respuesta' },
    ],
    ejercicios: [
      { texto: 'Descartar la jugada que tiene un problema concreto y decir cuál.', fuente: 'partida', porque: true },
      { texto: 'Elegir una buena jugada cuando hay varias.', fuente: 'partida' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'tiempo-reloj', titulo: 'Administrar el reloj', objetivo: 'Reserva el cálculo profundo para los momentos críticos.', prerequisitos: ['decidir-incierto'], piensa: ['decidir'],
    ensena: [{ id: 'reloj', termino: 'reloj', patron: 'reloj', definicion: 'En las partidas con tiempo, cada bando tiene una cantidad fija para todas sus jugadas. Si se te acaba, pierdes.' }],
    explicacion: [
      'El tiempo es un recurso, como el material. Gastarlo donde no hace falta te deja sin él cuando importa.',
      'Juega pronto si solo hay una jugada razonable, como una recaptura, o si varias valen lo mismo.',
      'Detente cuando una sola jugada mantiene la posición, cuando puedes entregar material o cuando la estructura va a cambiar para siempre.',
      'Una guía sencilla: guarda la mitad del tiempo para los momentos críticos y reparte la otra mitad entre las jugadas normales.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1', texto: 'Hay amenaza de mate: aquí sí conviene detenerse.', afirma: [{ tipo: 'amenaza-mate', jugadas: ['b1b8'] }] },
    ],
    errores: [
      { texto: 'Pensar diez minutos una recaptura obligada.', clase: 'mala-evaluacion' },
      { texto: 'Jugar al instante cuando el rival acaba de crear una amenaza.', clase: 'amenaza-no-vista', repasar: 'rutina' },
    ],
    ejercicios: [
      { texto: 'Decidir si la posición pide pensar mucho o poco, y por qué.', fuente: 'partida', porque: true },
      { texto: 'Repartir el tiempo que queda.', fuente: 'propio' },
      { texto: 'Resolver los momentos que sí merecían tiempo.', fuente: 'partida' },
    ],
    dominio: '6 de 8 casos nuevos al primer intento.',
  },
  {
    ...base, id: 'transformar', titulo: 'Transformar ventajas', objetivo: 'Entrega una ventaja a cambio de otra más duradera.', prerequisitos: ['decidir-incierto', 'cambios-estrategicos'], piensa: ['evaluar', 'decidir'],
    ensena: [{ id: 'transformar', termino: 'transformar una ventaja', patron: 'transforma(r|s|n)?', definicion: 'Cambiar la ventaja que tienes por otra que dure más o sea más fácil de usar.' }],
    explicacion: [
      'Las ventajas no se guardan: se usan. Un ataque que se frena puede convertirse en un peón de más o en un final ganado.',
      'A veces conviene devolver material. Si tienes una pieza de más y te atacan, entrega algo para quitar el ataque y quédate con lo suficiente.',
      'Antes de transformar, compara las dos posiciones: la de ahora y la que queda. Solo hazlo si la nueva es más fácil de ganar.',
      'Quien quiere conservarlo todo suele perderlo todo.',
    ],
    ejemplos: [
      { fen: '3r4/4kpp1/7p/8/8/8/PP3PP1/3R2K1 w - - 0 1', texto: 'Las blancas intercambian torres. Pierden actividad, pero ganan un final de peones sencillo.', afirma: [{ tipo: 'mejor-unica', jugada: 'd1d8' }, { tipo: 'favorece', a: 'blancas' }] },
    ],
    errores: [
      { texto: 'Aferrarse al material extra mientras el rival ataca.', clase: 'mala-evaluacion' },
      { texto: 'Simplificar a un final que ya no se gana.', clase: 'mala-evaluacion', repasar: 'convertir' },
    ],
    ejercicios: [
      { texto: 'Encontrar la jugada que transforma la ventaja y decir qué se entrega.', fuente: 'partida', porque: true },
      { texto: 'Decidir si un intercambio ayuda o ayuda al rival.', fuente: 'partida' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'compensacion', titulo: 'Compensación e iniciativa', objetivo: 'Evalúa lo que se recibe a cambio del material.', prerequisitos: ['transformar', 'ataque-rey'], piensa: ['evaluar'],
    ensena: [
      { id: 'compensacion', termino: 'compensación', patron: 'compensaci\\w+', definicion: 'Lo que recibes a cambio de tener menos material: ataque, actividad, espacio o debilidades del rival.' },
      { id: 'iniciativa', termino: 'iniciativa', patron: 'iniciativa', definicion: 'Llevar el mando: cada jugada tuya crea una amenaza y el rival solo contesta.' },
    ],
    explicacion: [
      'Tener menos material no siempre es estar peor. Pregunta qué recibes: rey rival expuesto, piezas más activas, espacio o peones débiles.',
      'La iniciativa se gasta. Si dejas de crear amenazas, el rival termina de ordenarse y el material cuenta de nuevo.',
      'Comprueba la compensación con una pregunta: si el rival tuviera dos jugadas tranquilas, ¿qué te quedaría?',
      'Si no puedes señalar nada concreto, no hay compensación: hay un peón menos.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1', texto: 'Las negras tienen una torre menos y nada a cambio. No hay compensación.', afirma: [{ tipo: 'favorece', a: 'blancas' }] },
    ],
    errores: [
      { texto: 'Llamar compensación a una esperanza.', clase: 'mala-evaluacion' },
      { texto: 'Recuperar el material demasiado pronto y perder la iniciativa.', clase: 'candidata-omitida' },
    ],
    ejercicios: [
      { texto: 'Decidir si hay compensación y en qué consiste.', fuente: 'partida', porque: true },
      { texto: 'Mantener la iniciativa hasta cobrar.', fuente: 'lichess' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'defensa-dificil', titulo: 'Defender posiciones difíciles', objetivo: 'Pone el mayor número de obstáculos cuando está peor.', prerequisitos: ['compensacion', 'prevenir'], piensa: ['candidatas', 'decidir'],
    ensena: [{ id: 'obstaculo', termino: 'recurso defensivo', patron: 'recursos? defensivos?', definicion: 'Jugada que salva o complica una posición difícil: un contragolpe, un jaque continuo, un bloqueo o un intercambio.' }],
    explicacion: [
      'Estar peor no es estar perdido. El rival todavía tiene que encontrar cada jugada.',
      'Pregunta primero qué amenaza exactamente. Muchas veces solo hay una amenaza y una jugada la resuelve.',
      'Busca recursos defensivos en este orden: contragolpe con jaque, intercambiar a los atacantes, jaque continuo, bloqueo.',
      'Si vas a perder algo, elige qué. Entregar un peón a tiempo puede salvar la partida.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1', texto: 'La amenaza es una sola: mate en la última fila. Resuelta, la posición es pareja.', afirma: [{ tipo: 'amenaza-mate', jugadas: ['b1b8'] }, { tipo: 'favorece', a: 'nadie' }] },
    ],
    errores: [
      { texto: 'Rendirse por dentro y jugar rápido.', clase: 'mala-evaluacion' },
      { texto: 'Defender todo a la vez y no resolver la amenaza principal.', clase: 'amenaza-no-vista' },
    ],
    ejercicios: [
      { texto: 'Encontrar la única jugada que salva y decir qué recurso usa.', fuente: 'lichess', porque: true },
      { texto: 'Sostener la defensa durante varias jugadas.', fuente: 'lichess' },
    ],
    dominio: '5 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'calculo-maestro', titulo: 'Cálculo de nivel maestro', objetivo: 'Resuelve líneas largas con ramas sin mover las piezas.', prerequisitos: ['calculo-largo', 'defensa-dificil'], piensa: ['calcular', 'decidir'],
    ensena: [{ id: 'verificar', termino: 'segunda revisión', patron: 'segunda revisión', definicion: 'Recorrer otra vez la línea elegida buscando la respuesta que se pasó por alto, antes de mover.' }],
    explicacion: [
      'Son los ejercicios más difíciles del curso. Es normal necesitar diez o quince minutos en uno.',
      'Trabaja por capas: candidatas, línea principal de cada una, respuestas que la rompen y comparación.',
      'Haz siempre una segunda revisión. Muchos errores de jugadores fuertes no son de profundidad: son de una respuesta omitida en la jugada dos.',
      'Pocos y completos valen más que muchos a medias.',
    ],
    ejemplos: [
      { fen: 'r4rk1/5Npp/8/8/8/1Q6/6PP/7K w - - 0 1', texto: 'Caballo con jaque doble, dama entregada y caballo otra vez. La línea entera cabe en la mente si guardas cada posición.', afirma: [{ tipo: 'mejor-unica', jugada: 'f7h6' }] },
    ],
    errores: [
      { texto: 'Mover en cuanto la primera jugada se ve fuerte.', clase: 'calculo-incompleto', repasar: 'calculo-largo' },
      { texto: 'No regresar a las otras candidatas cuando la favorita falla.', clase: 'candidata-omitida', repasar: 'candidatas-amplias' },
    ],
    ejercicios: [
      { texto: 'Resolver la línea completa contra las mejores respuestas.', fuente: 'lichess' },
      { texto: 'Encontrar la primera jugada y la respuesta más dura del rival.', fuente: 'lichess', porque: true },
    ],
    dominio: '5 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'repertorio-propio', titulo: 'Repertorio y preparación propia', objetivo: 'Construye un repertorio conectado con estructuras que entiende.', prerequisitos: ['primer-repertorio', 'estructuras-tipicas', 'patrones-error'], piensa: ['revisar'],
    ensena: [{ id: 'preparar', termino: 'preparación', patron: 'preparaci\\w+', definicion: 'Trabajo que haces antes de la partida: qué vas a jugar, qué suele responder el rival y qué plan sigue.' }],
    explicacion: [
      'Un repertorio no es una lista de jugadas. Es una lista de posiciones que sabes jugar.',
      'Para cada apertura escribe tres cosas: la línea principal, la estructura que resulta y el plan de los dos bandos.',
      'Amplía donde pierdes, no donde te diviertes. Tus partidas dicen qué respuesta te falta.',
      'Repasa con posiciones, no leyendo. Si no recuerdas una jugada, reconstruye la idea.',
    ],
    ejemplos: [
      { fen: '6k1/pp3ppp/2p5/3p4/3P4/4P3/PP3PPP/6K1 w - - 0 1', texto: 'A esta estructura se llega desde el gambito de dama y desde la Caro-Kann. Estudiarla una vez sirve para las dos.', afirma: [{ tipo: 'favorece', a: 'nadie' }] },
    ],
    errores: [
      { texto: 'Estudiar veinte jugadas de una línea que casi nadie juega.', clase: 'mala-evaluacion' },
      { texto: 'Cambiar de apertura después de cada derrota.', clase: 'concepto-faltante', repasar: 'patrones-error' },
    ],
    ejercicios: [
      { texto: 'Al terminar una línea, elegir el plan que sigue.', fuente: 'propio' },
      { texto: 'Elegir qué parte del repertorio ampliar según los resultados.', fuente: 'propio' },
      { texto: 'Jugar las líneas completas y responder a las sorpresas, y decir para qué sirve cada jugada.', fuente: 'propio', porque: true },
    ],
    dominio: '7 de 9 al primer intento.',
  },
  {
    ...base, id: 'plan-entrenamiento', titulo: 'Diseñar su propio entrenamiento', objetivo: 'Mantiene un ciclo de juego, análisis y corrección con metas medibles.', prerequisitos: ['patrones-error', 'tiempo-reloj', 'repertorio-propio', 'calculo-maestro'], piensa: ['revisar'],
    ensena: [{ id: 'ciclo', termino: 'ciclo de entrenamiento', patron: 'ciclos? de entrenamiento', definicion: 'Jugar, analizar, elegir un error, practicarlo y volver a jugar para ver si cambió.' }],
    explicacion: [
      'El curso termina, pero el entrenamiento no. Desde aquí lo diriges tú con un ciclo de entrenamiento: jugar, analizar, practicar y comprobar.',
      'Una meta sirve si se puede medir: cuánto, de qué y para cuándo. «Mejorar en finales» no se puede comprobar.',
      'Si cumples la meta, pasa al siguiente error. Si te quedas cerca, sigue. Si estás lejos, baja la dificultad: el material no era para tu nivel.',
      'Practica mezclado y espaciado. Cuesta más y se recuerda mejor que repetir lo mismo muchas veces en un día.',
      'Llegar a nivel de maestro toma años de juego y análisis contra rivales fuertes. Este curso te da el método; las partidas ponen lo demás.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', texto: 'Meta medible: dar este mate en una jugada, diez veces de diez, en menos de un minuto.', afirma: [{ tipo: 'mates-en-1', jugadas: ['d1d8'] }] },
    ],
    errores: [
      { texto: 'Practicar solo lo que ya sale bien.', clase: 'mala-evaluacion' },
      { texto: 'Jugar muchas partidas rápidas sin analizar ninguna.', clase: 'concepto-faltante', repasar: 'analizar-solo' },
    ],
    ejercicios: [
      { texto: 'Reconocer una meta medible y decir por qué lo es.', fuente: 'propio', porque: true },
      { texto: 'Decidir el siguiente paso según el resultado de la práctica.', fuente: 'propio' },
      { texto: 'Resolver posiciones mezcladas de todo el curso.', fuente: 'partida' },
    ],
    dominio: '7 de 9 al primer intento, con posiciones mezcladas de las etapas anteriores.',
  },
];
