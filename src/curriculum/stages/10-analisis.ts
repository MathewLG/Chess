import type { DetailedSkill } from '../types.ts';

const base = { nivel: 'detalle' as const, etapa: 10 };
/** Análisis de partidas: aprender de lo que ya jugaste y de lo que jugaron otros. */
export const analisis: DetailedSkill[] = [
  {
    ...base, id: 'analizar-solo', titulo: 'Analizar primero sin computadora', objetivo: 'Anota qué pensó en cada momento crítico antes de ver a Stockfish.', prerequisitos: ['crear-plan', 'comparar'], piensa: ['revisar'],
    ensena: [{ id: 'critico', termino: 'momento crítico', patron: 'momentos? críticos?', definicion: 'Punto de la partida donde una sola decisión cambia quién está mejor.' }],
    explicacion: [
      'Una partida tiene muchas jugadas y pocos momentos críticos. Aprendes más de tres momentos bien estudiados que de cuarenta jugadas revisadas a la carrera.',
      'Primero trabaja sin ayuda. Recorre la partida y marca dónde cambió la situación, dónde dudaste y dónde te sorprendió el rival.',
      'En cada momento anota lo que pensaste entonces: qué candidatas viste, qué respuesta esperabas y por qué elegiste.',
      'Solo después compara con la computadora. Lo valioso no es la jugada correcta, sino saber qué parte de tu pensamiento falló.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1', texto: 'Momento crítico: las blancas amenazan mate. Una jugada que no lo atienda pierde de inmediato.', afirma: [{ tipo: 'amenaza-mate', jugadas: ['b1b8'] }] },
    ],
    errores: [
      { texto: 'Abrir la computadora antes de haber pensado.', clase: 'concepto-faltante' },
      { texto: 'Revisar solo la última jugada de la derrota, cuando el error vino antes.', clase: 'mala-evaluacion' },
    ],
    ejercicios: [
      { texto: 'Señalar en un tramo de partida la jugada que cambió el resultado.', fuente: 'torneo' },
      { texto: 'Anotar candidatas y encontrar lo que debió jugarse.', fuente: 'torneo', porque: true },
    ],
    dominio: '6 de 8 tramos nuevos al primer intento.',
  },
  {
    ...base, id: 'usar-motor', titulo: 'Usar el motor para aprender', objetivo: 'Traduce una evaluación numérica a una idea que pueda explicar.', prerequisitos: ['analizar-solo'], piensa: ['evaluar', 'revisar'],
    ensena: [{ id: 'motor', termino: 'motor', patron: 'motor(es)?', definicion: 'Programa que calcula jugadas. Stockfish es un motor.' }],
    explicacion: [
      'El motor da un número: positivo si están mejor las blancas, negativo si están mejor las negras. Uno equivale más o menos a un peón.',
      'El número no explica nada. Tu trabajo es traducirlo: ¿qué factor lo causa?, ¿qué plan sale de ahí?',
      'Las diferencias pequeñas no importan. Dos jugadas separadas por unas décimas son iguales para una persona: elige la que entiendes.',
      'Cuando no entiendas una jugada del motor, juega contra ella: haz tu respuesta y mira cómo te castiga.',
    ],
    ejemplos: [
      { fen: '6k1/5ppp/8/8/3N4/8/5PPP/6K1 w - - 0 1', texto: 'El motor da una ventaja decisiva a las blancas. Traducción: tienen un caballo de más y nadie lo compensa.', afirma: [{ tipo: 'favorece', a: 'blancas' }] },
    ],
    errores: [
      { texto: 'Memorizar la jugada del motor sin saber qué idea tiene.', clase: 'concepto-faltante' },
      { texto: 'Tratar como error una jugada casi igual de buena.', clase: 'mala-evaluacion' },
    ],
    ejercicios: [
      { texto: 'Traducir el número a palabras y decir qué factor lo explica.', fuente: 'torneo', porque: true },
      { texto: 'Decidir si una diferencia merece atención.', fuente: 'torneo' },
      { texto: 'Explicar la idea de una jugada recomendada.', fuente: 'torneo' },
    ],
    dominio: '7 de 9 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'patrones-error', titulo: 'Encontrar sus errores repetidos', objetivo: 'Agrupa sus errores por paso del método y elige qué entrenar.', prerequisitos: ['usar-motor', 'primer-repertorio'], piensa: ['revisar'],
    ensena: [{ id: 'patron-error', termino: 'error repetido', patron: 'error(es)? repetidos?', definicion: 'La misma clase de fallo en varias partidas, aunque las posiciones sean distintas.' }],
    explicacion: [
      'Dos errores en posiciones distintas pueden tener la misma causa. Si arreglas la causa, desaparecen los dos.',
      'Clasifica cada error por el paso que falló: no viste una amenaza, dejaste algo sin defensa al mover, no viste tu oportunidad, o juzgaste mal la posición.',
      'Con diez errores ya se ve un error repetido. Entrena ese, no todos a la vez.',
      'La causa que más puntos cuesta va primero, aunque otra te parezca más interesante.',
    ],
    ejemplos: [
      { fen: '4k3/8/8/3r4/8/8/3B4/3K4 w - - 0 1', texto: 'El alfil está clavado contra el rey y la torre lo ataca. Quien pierde piezas así una y otra vez no necesita más aperturas: necesita mirar amenazas.', afirma: [{ tipo: 'atacantes', casilla: 'd2', de: 'negras', n: 1 }] },
    ],
    errores: [
      { texto: 'Culpar a la apertura de una pieza perdida en la jugada treinta.', clase: 'mala-evaluacion' },
      { texto: 'Cambiar de tema de estudio cada semana.', clase: 'concepto-faltante' },
    ],
    ejercicios: [
      { texto: 'Clasificar un error real por el paso que falló.', fuente: 'torneo', porque: true },
      { texto: 'Leer una lista de errores y elegir qué entrenar primero.', fuente: 'propio' },
    ],
    dominio: '7 de 8 casos nuevos al primer intento.',
  },
  {
    ...base, id: 'partidas-modelo', titulo: 'Estudiar partidas modelo', objetivo: 'Predice las jugadas de una partida de alto nivel y compara sus razones.', prerequisitos: ['usar-motor', 'estructuras-tipicas'], piensa: ['evaluar', 'candidatas'],
    ensena: [{ id: 'modelo', termino: 'partida modelo', patron: 'partidas? modelo', definicion: 'Partida bien jugada que muestra con claridad cómo se lleva un plan de principio a fin.' }],
    explicacion: [
      'Mirar una partida pasando jugadas enseña poco. Predecir cada jugada antes de verla enseña mucho, porque te obliga a decidir.',
      'Tapa la continuación, decide en serio y anota tu razón. Después mira qué jugó el maestro.',
      'Si acertaste, compara las razones. Si no, busca qué vio que tú no viste.',
      'Elige partidas con estructuras que tú juegas. Así cada plan te servirá pronto.',
    ],
    ejemplos: [
      { fen: '6k1/pp3pp1/7p/8/8/8/PP3PPP/2R3K1 w - - 0 1', texto: 'Antes de mirar la respuesta pregunta: ¿qué pieza trabaja más y a dónde puede entrar?', afirma: [{ tipo: 'favorece', a: 'blancas' }] },
    ],
    errores: [
      { texto: 'Pasar las jugadas rápido y creer que se entendieron.', clase: 'concepto-faltante' },
      { texto: 'Copiar un plan en una estructura distinta.', clase: 'mala-evaluacion', repasar: 'estructuras-tipicas' },
    ],
    ejercicios: [
      { texto: 'Predecir la jugada de quien ganó en el momento decisivo.', fuente: 'torneo' },
      { texto: 'Decir qué clase de decisión fue y por qué.', fuente: 'torneo', porque: true },
    ],
    dominio: '5 de 8 predicciones nuevas al primer intento. También cuentan las jugadas igual de buenas.',
  },
];
