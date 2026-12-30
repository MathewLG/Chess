import type { DetailedSkill } from '../types.ts';

const base = { nivel: 'detalle' as const, etapa: 9 };
/** Planes y estructuras de peones. */
export const planes: DetailedSkill[] = [
  {
    ...base, id: 'estructura', titulo: 'Leer una estructura de peones', objetivo: 'Reconoce peones aislados, doblados y retrasados y qué implica cada uno.', prerequisitos: ['evaluar-completo', 'columnas-abiertas'], piensa: ['evaluar'],
    ensena: [
      { id: 'estructura', termino: 'estructura de peones', patron: 'estructuras?', definicion: 'El dibujo que forman los peones de los dos bandos. Cambia despacio y decide los planes.' },
      { id: 'aislado', termino: 'peón aislado', patron: 'aislad[oa]s?', definicion: 'Peón sin compañeros en las columnas vecinas. Ningún peón lo puede defender.' },
      { id: 'doblado', termino: 'peones doblados', patron: 'doblados', definicion: 'Dos peones del mismo bando en la misma columna. Se estorban al avanzar.' },
      { id: 'retrasado', termino: 'peón retrasado', patron: 'retrasad[oa]s?', definicion: 'Peón que se quedó atrás de sus vecinos y no puede avanzar sin que un peón rival lo capture.' },
    ],
    explicacion: [
      'Las piezas van y vienen. Los peones se quedan. Por eso su dibujo dice qué planes tienen sentido.',
      'Un peón aislado obliga a defenderlo con piezas. A cambio, suele dejar columnas abiertas a los lados.',
      'Dos peones doblados avanzan mal y protegen menos. A veces compensan con una columna abierta.',
      'Un peón retrasado es un blanco fijo, y la casilla delante de él es débil.',
      'Una debilidad solo importa si el rival puede atacarla. Pregunta siempre: ¿con qué la van a presionar?',
    ],
    ejemplos: [
      { fen: '6k1/pp3ppp/8/3p4/8/8/PP2PPPP/6K1 w - - 0 1', texto: 'El peón de d5 está aislado: no hay peones negros en las columnas c ni e.', afirma: [{ tipo: 'atacantes', casilla: 'd5', de: 'negras', n: 0 }] },
    ],
    errores: [
      { texto: 'Llamar aislado a un peón que tiene un compañero en la columna vecina.', clase: 'concepto-faltante' },
      { texto: 'Aceptar una debilidad sin recibir actividad a cambio.', clase: 'mala-evaluacion' },
    ],
    ejercicios: [
      { texto: 'Marcar los peones débiles de un bando.', fuente: 'partida' },
      { texto: 'Decir qué debilidad tiene una posición y qué implica.', fuente: 'partida', porque: true },
    ],
    dominio: '7 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'crear-plan', titulo: 'De la evaluación al plan', objetivo: 'Convierte la evaluación en un plan de pocas jugadas con un objetivo claro.', prerequisitos: ['estructura', 'peor-pieza', 'prevenir'], piensa: ['evaluar', 'decidir'],
    ensena: [{ id: 'plan', termino: 'plan', patron: 'plan de pocas jugadas', definicion: 'Una meta concreta y las dos o tres jugadas que te acercan a ella.' }],
    explicacion: [
      'Un plan de pocas jugadas responde tres preguntas: qué quiero, con qué pieza y qué hará el rival mientras tanto.',
      'Sale de la evaluación. Si tu ventaja es una columna, ocúpala. Si es una casilla, lleva una pieza. Si no hay ventaja, mejora tu peor pieza.',
      'No hace falta ver veinte jugadas. Basta con una meta y la primera jugada correcta. Después vuelves a evaluar.',
      'Si el rival cambia la posición, cambia el plan. Aferrarse a uno viejo es un error común.',
    ],
    ejemplos: [
      { fen: '6k1/pp3ppp/8/8/8/8/PP3PPP/3R2K1 w - - 0 1', texto: 'Evaluación: tienes una torre de más y una columna abierta. Plan: entrar en la séptima fila y capturar peones.', afirma: [{ tipo: 'favorece', a: 'blancas' }, { tipo: 'legal', jugadas: ['d1d7'] }] },
    ],
    errores: [
      { texto: 'Jugar movimientos sueltos que no apuntan a la misma meta.', clase: 'mala-evaluacion' },
      { texto: 'Seguir un plan sin mirar qué cambió con la última jugada.', clase: 'amenaza-no-vista', repasar: 'rutina' },
    ],
    ejercicios: [
      { texto: 'Elegir la meta que corresponde a la posición y su primera jugada.', fuente: 'partida', porque: true },
      { texto: 'Mezclar todas las ideas de estrategia sin saber cuál toca.', fuente: 'partida' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento, mezcladas.',
  },
  {
    ...base, id: 'rupturas', titulo: 'Rupturas de peones', objetivo: 'Prepara y elige el momento de abrir la posición.', prerequisitos: ['crear-plan'], piensa: ['calcular', 'decidir'],
    ensena: [{ id: 'ruptura', termino: 'ruptura', patron: 'rupturas?', definicion: 'Avance de peón que ataca a un peón rival para abrir líneas o cambiar la estructura.' }],
    explicacion: [
      'Cuando las posiciones se cierran, las piezas no pasan. Solo un peón puede abrir camino: eso es una ruptura.',
      'Busca qué peones rivales puede atacar un peón tuyo. Suelen ser dos o tres posibilidades en cada posición.',
      'Prepárala: coloca antes las piezas que aprovecharán las líneas que se abren.',
      'Abre la posición cuando tus piezas estén mejor colocadas o el rey rival esté en peligro. Si no, espera.',
      'Calcula las tres respuestas: que capture, que avance y que no haga nada.',
    ],
    ejemplos: [
      { fen: '6k1/1p3ppp/p2p4/3P4/P7/8/1P3PPP/6K1 w - - 0 1', texto: 'El avance a5 no ataca ningún peón: no es ruptura. El rival no tiene que decidir nada.', afirma: [{ tipo: 'legal', jugadas: ['a4a5'] }] },
    ],
    errores: [
      { texto: 'Romper antes de terminar el desarrollo.', clase: 'mala-evaluacion', repasar: 'desarrollo' },
      { texto: 'Calcular solo la captura y no el avance rival.', clase: 'calculo-incompleto' },
    ],
    ejercicios: [
      { texto: 'Encontrar la ruptura correcta y decir a qué peón ataca.', fuente: 'partida', porque: true },
      { texto: 'Marcar los avances que serían una ruptura.', fuente: 'partida' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'estructuras-tipicas', titulo: 'Planes por estructura', objetivo: 'Asocia estructuras frecuentes con los planes de ambos bandos.', prerequisitos: ['rupturas', 'castigar', 'cambios-estrategicos'], piensa: ['evaluar'],
    ensena: [
      { id: 'carlsbad', termino: 'estructura de Carlsbad', patron: 'carlsbad', definicion: 'Peón blanco en d4 y peones negros en c6 y d5, con la columna c semiabierta para las blancas y la e para las negras.' },
      { id: 'colgantes', termino: 'peones colgantes', patron: 'colgantes', definicion: 'Dos peones vecinos en c4 y d4, sin compañeros a los lados.' },
      { id: 'erizo', termino: 'erizo', patron: 'erizos?', definicion: 'Peones rivales en c4 y e4 contra una posición replegada y sin peón en la columna c.' },
    ],
    explicacion: [
      'Muchas aperturas distintas terminan en el mismo dibujo de peones. Si conoces el dibujo, conoces los planes.',
      'Peón de dama aislado: quien lo tiene busca actividad y ataque. El rival lo bloquea y cambia piezas.',
      'Carlsbad: las blancas avanzan peones en el lado de dama para crear un peón débil en c6. Las negras buscan el centro y el lado de rey.',
      'Peones colgantes: avanzados y apoyados controlan mucho; si los detienen, son dos blancos.',
      'Centro cerrado: cada bando juega en el lado hacia donde apuntan sus peones.',
      'Erizo: las blancas tienen espacio. Las negras esperan el momento de avanzar el peón de b o el de d.',
    ],
    ejemplos: [
      { fen: '6k1/pp3ppp/2p5/3p4/3P4/4P3/PP3PPP/6K1 w - - 0 1', texto: 'Estructura de Carlsbad. El avance del peón blanco de b hasta b5 ataca el peón de c6.', afirma: [{ tipo: 'legal', jugadas: ['b2b4'] }] },
    ],
    errores: [
      { texto: 'Jugar el plan de una estructura en otra que solo se parece.', clase: 'mala-evaluacion' },
      { texto: 'Cambiar piezas cuando se tiene el peón aislado.', clase: 'mala-evaluacion', repasar: 'cambios-estrategicos' },
    ],
    ejercicios: [
      { texto: 'Reconocer la estructura y elegir el plan de quien juega.', fuente: 'partida', porque: true },
      { texto: 'Encontrar la mejor jugada en cada estructura.', fuente: 'partida' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'ataque-rey', titulo: 'Atacar al rey', objetivo: 'Decide si un ataque está justificado y suma piezas antes de lanzarlo.', prerequisitos: ['crear-plan', 'combinacion'], piensa: ['evaluar', 'calcular', 'decidir'],
    ensena: [{ id: 'atacantes-rey', termino: 'mayoría de atacantes', patron: 'mayoría de atacantes', definicion: 'Tener más piezas apuntando a la zona del rey que las que el rival tiene para defenderla.' }],
    explicacion: [
      'Un ataque se justifica con números: cuenta tus piezas que llegan a la zona del rey y las que la defienden. Sin mayoría de atacantes, primero trae más.',
      'Busca la señal en el rey: peones avanzados, líneas abiertas, un defensor importante que puedes eliminar.',
      'Si los reyes están en lados distintos, los peones también atacan. Gana quien llega primero.',
      'Un centro cerrado favorece al que ataca por un lado. Si el centro se abre, el rival contraataca por ahí.',
      'Los sacrificios funcionan cuando cada jugada siguiente es forzada. Calcula hasta el final.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/6N1/8/3B4/5PPP/3Q2K1 w - - 0 1', texto: 'Dama, alfil y caballo apuntan al rey y nadie lo ayuda. Hay mayoría de atacantes.', afirma: [{ tipo: 'favorece', a: 'blancas' }] },
    ],
    errores: [
      { texto: 'Atacar con dos piezas contra tres defensores.', clase: 'mala-evaluacion' },
      { texto: 'Sacrificar sin ver la jugada tranquila que defiende.', clase: 'calculo-incompleto', repasar: 'sacrificio' },
    ],
    ejercicios: [
      { texto: 'Encontrar la jugada que empieza el ataque y contar atacantes.', fuente: 'lichess', porque: true },
      { texto: 'Decidir si un ataque funciona o tiene defensa.', fuente: 'lichess' },
      { texto: 'Llevar el ataque hasta el final.', fuente: 'lichess' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
];
