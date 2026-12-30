import type { DetailedSkill } from '../types.ts';

const base = { nivel: 'detalle' as const, etapa: 6 };
/** Finales. Con pocas piezas el resultado se conoce de forma exacta: lo calcula `scripts/tablas`. */
export const finales: DetailedSkill[] = [
  {
    ...base, id: 'final-rey-peon', titulo: 'Rey y peón contra rey', objetivo: 'Decide si se gana o se empata y lo demuestra.', prerequisitos: ['mate-torre', 'mate-dama', 'coronacion', 'rutina'], piensa: ['evaluar', 'calcular'],
    ensena: [
      { id: 'final', termino: 'final', patron: '(?<!posiciones )finales de|un final', definicion: 'Parte de la partida en la que quedan pocas piezas y los peones buscan coronar.' },
      { id: 'casilla-clave', termino: 'casilla clave', patron: 'casillas? claves?', definicion: 'Casilla que, si la ocupa el rey del bando con peón, asegura que el peón corone.' },
    ],
    explicacion: [
      'El peón solo no llega: necesita que su rey le abra camino. Regla general: el rey va delante del peón, no detrás.',
      'Mientras el peón no pasa de la mitad del tablero, sus casillas clave son tres: dos filas por delante, en su columna y en las vecinas. Si tu rey ocupa una, ganas sin importar a quién le toque.',
      'Cuando los reyes quedan frente a frente, gana la batalla quien no tiene que mover. Es la oposición que ya conoces de los mates.',
      'El que defiende se pone delante del peón, retrocede en línea recta y busca la oposición. Con eso empata muchas veces.',
      'Con peón de la orilla casi siempre es empate: basta con que el rey defensor llegue al rincón.',
    ],
    ejemplos: [
      { fen: '4k3/8/4K3/8/4P3/8/8/8 b - - 0 1', texto: 'El rey blanco está en una casilla clave, dos filas delante del peón. Gana aunque les toque a las negras.', afirma: [{ tipo: 'favorece', a: 'blancas' }] },
      { fen: '8/8/8/4k3/8/4K3/4P3/8 w - - 0 1', texto: 'Los reyes están frente a frente y les toca a las blancas. Tienen que ceder el paso: empate.', afirma: [{ tipo: 'favorece', a: 'nadie' }] },
    ],
    errores: [
      { texto: 'Avanzar el peón primero y dejar atrás al rey.', clase: 'mala-evaluacion' },
      { texto: 'Defender retrocediendo en diagonal y perder la oposición.', clase: 'calculo-incompleto', repasar: 'mate-torre' },
      { texto: 'Dejar ahogado al rey rival en la última fila.', clase: 'calculo-incompleto', repasar: 'ahogado' },
    ],
    ejercicios: [
      { texto: 'Decidir si se gana o se empata, y por qué.', fuente: 'generador', porque: true },
      { texto: 'Encontrar la única jugada que conserva el resultado.', fuente: 'generador' },
      { texto: 'Ganar y empatar el final completo contra Stockfish.', fuente: 'mini-partida' },
    ],
    dominio: '7 de 8 al primer intento, incluidas dos partidas completas: una ganada y una defendida.',
  },
  {
    ...base, id: 'regla-cuadrado', titulo: 'La carrera del peón', objetivo: 'Sabe sin contar jugada por jugada si el rey alcanza un peón pasado.', prerequisitos: ['final-rey-peon'], piensa: ['calcular'],
    ensena: [
      { id: 'peon-pasado', termino: 'peón pasado', patron: 'peon(es)? pasados?|peón pasado', definicion: 'Peón que ya no tiene peones rivales delante, ni en su columna ni en las vecinas. Ninguno lo puede frenar.' },
      { id: 'cuadrado', termino: 'cuadrado del peón', patron: 'cuadrado del peón', definicion: 'Zona entre el peón y su casilla de coronación, tan ancha como larga. Si el rey rival entra en ella, lo alcanza.' },
    ],
    explicacion: [
      'Dibuja un cuadrado desde el peón hasta la última fila, igual de ancho que de largo.',
      'Si el rey rival está dentro, o entra en su turno, alcanza al peón. Si no, el peón corona.',
      'Si el peón sigue en su casilla inicial, dibuja el cuadrado como si ya hubiera avanzado una: puede salir de dos en dos.',
      'En una carrera de dos peones cuenta jugadas y fíjate en dos cosas: quién corona primero y si corona con jaque.',
    ],
    ejemplos: [
      { fen: '8/8/8/P3k3/8/8/8/6K1 b - - 0 1', texto: 'El cuadrado del peón va de a5 a d8. El rey negro está justo afuera, pero le toca: entra en él y lo alcanza.', afirma: [{ tipo: 'favorece', a: 'nadie' }] },
      { fen: '8/8/8/P3k3/8/8/8/6K1 w - - 0 1', texto: 'La misma posición, pero juegan las blancas: el peón corona.', afirma: [{ tipo: 'favorece', a: 'blancas' }] },
    ],
    errores: [
      { texto: 'Olvidar de quién es el turno al dibujar el cuadrado.', clase: 'calculo-incompleto' },
      { texto: 'No ver que un peón corona con jaque y gana la carrera.', clase: 'calculo-incompleto', repasar: 'coronacion' },
    ],
    ejercicios: [
      { texto: 'Decidir de un vistazo si el rey alcanza al peón y por qué.', fuente: 'generador', porque: true },
      { texto: 'Jugar la única jugada correcta en carreras de dos peones.', fuente: 'generador' },
    ],
    dominio: '7 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'rey-activo', titulo: 'El rey activo', objetivo: 'Usa el rey como pieza de ataque cuando quedan pocas piezas.', prerequisitos: ['final-rey-peon', 'comparar'], piensa: ['evaluar', 'candidatas'],
    ensena: [{ id: 'actividad', termino: 'actividad', patron: 'activ[ao]s?|actividad', definicion: 'Cuánto trabaja una pieza: cuántas casillas útiles alcanza y qué ataca o defiende desde ahí.' }],
    explicacion: [
      'Con damas en el tablero el rey se esconde. Cuando desaparecen, el peligro baja y el rey vale como una pieza más.',
      'Llévalo al centro: desde ahí llega rápido a cualquier lado.',
      'Un rey activo ataca peones, abre camino a los suyos y le quita casillas al otro rey.',
      'En muchos finales la diferencia entre ganar y empatar es una sola jugada de rey.',
    ],
    ejemplos: [
      { fen: '8/5k2/8/3K4/8/4P3/8/8 b - - 0 1', texto: 'El rey blanco va delante de su peón y controla el camino. Un rey activo gana solo.', afirma: [{ tipo: 'favorece', a: 'blancas' }] },
    ],
    errores: [
      { texto: 'Mover peones mientras el rey sigue escondido.', clase: 'candidata-omitida' },
      { texto: 'Acercar el rey a un peón propio que no corre peligro.', clase: 'mala-evaluacion' },
    ],
    ejercicios: [
      { texto: 'Encontrar la mejor jugada de rey y decir qué busca.', fuente: 'lichess', porque: true },
      { texto: 'Jugar la secuencia completa.', fuente: 'lichess' },
    ],
    dominio: '6 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'zugzwang', titulo: 'Zugzwang', objetivo: 'Reconoce cuándo tener el turno es una desventaja.', prerequisitos: ['final-rey-peon', 'regla-cuadrado'], piensa: ['calcular'],
    ensena: [{ id: 'zugzwang', termino: 'zugzwang', patron: 'zugzwang', definicion: 'Situación en la que cualquier jugada empeora tu posición. Querrías pasar, pero no se puede.' }],
    explicacion: [
      'En ajedrez no se puede pasar el turno. Casi siempre mover ayuda. En los finales, a veces perjudica.',
      'La prueba es simple: imagina que te saltas el turno. Si estarías mejor así, estás en zugzwang.',
      'Para ponerlo al rival, quítale las jugadas buenas y pásale el turno con una jugada de espera.',
      'Guarda jugadas de peón que no cambien nada: sirven para perder un turno en el momento justo.',
    ],
    ejemplos: [
      { fen: '3k4/3P4/3K4/8/8/8/8/8 b - - 0 1', texto: 'Aquí las negras tendrían que mover y no tienen jugada legal: ahogado. No siempre basta con dejar al rival sin jugadas buenas.', afirma: [{ tipo: 'estado', es: 'ahogado' }] },
      { fen: '4k3/4P3/3K4/8/8/8/8/8 b - - 0 1', texto: 'La única jugada negra es f7, y entonces el rey blanco entra en d7 y el peón corona. Si pudieran pasar, no perderían.', afirma: [{ tipo: 'favorece', a: 'blancas' }] },
    ],
    errores: [
      { texto: 'Hacer la jugada fuerte demasiado pronto y quedarse sin espera.', clase: 'calculo-incompleto' },
      { texto: 'Confundir zugzwang con ahogado.', clase: 'concepto-faltante', repasar: 'ahogado' },
    ],
    ejercicios: [
      { texto: 'Decidir si a quien le toca le convendría pasar.', fuente: 'generador', porque: true },
      { texto: 'Encontrar la jugada que deja al rival en zugzwang.', fuente: 'generador' },
    ],
    dominio: '7 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'finales-torre', titulo: 'Finales de torre esenciales', objetivo: 'Gana con el puente de Lucena y empata con la defensa de Philidor.', prerequisitos: ['regla-cuadrado', 'rey-activo'], piensa: ['evaluar', 'calcular'],
    ensena: [
      { id: 'lucena', termino: 'posición de Lucena', patron: 'lucena', definicion: 'Rey delante de su peón en la última fila, con torres. Se gana construyendo un puente con la torre.' },
      { id: 'philidor', termino: 'defensa de Philidor', patron: 'philidor', definicion: 'La torre que defiende vigila la fila por la que quiere pasar el rey rival. Cuando el peón avanza, se va atrás a dar jaques.' },
    ],
    explicacion: [
      'Son los finales más comunes. Con un peón de diferencia, casi todo depende de dos posiciones.',
      'Lucena se gana: tu rey está delante del peón y necesita salir. Sube tu torre a la cuarta fila, saca el rey y usa la torre como puente para tapar los jaques.',
      'Philidor se empata: tu rey se queda delante del peón y tu torre controla la fila que está justo delante del peón rival. No la muevas de ahí.',
      'Cuando el peón rival avanza a esa fila, su rey pierde el escondite. Tu torre se va hasta la primera fila y da jaques desde lejos.',
      'Regla general: torres activas y lejos del rey rival. Una torre pasiva pierde finales que eran empate.',
    ],
    ejemplos: [
      { fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', texto: 'Lucena. La torre da jaque en d1 para alejar al rey y después sube a la cuarta fila a construir el puente.', afirma: [{ tipo: 'favorece', a: 'blancas' }] },
      { fen: '4k3/R7/7r/4P3/4K3/8/8/8 b - - 0 1', texto: 'Philidor. La torre negra en la sexta fila no deja pasar al rey blanco. Es empate.', afirma: [{ tipo: 'favorece', a: 'nadie' }] },
    ],
    errores: [
      { texto: 'Dar jaques desde cerca, donde el rey se acerca a la torre.', clase: 'mala-evaluacion' },
      { texto: 'Dejar la sexta fila demasiado pronto en la defensa.', clase: 'calculo-incompleto' },
      { texto: 'Sacar al rey en Lucena sin preparar el puente.', clase: 'calculo-incompleto' },
    ],
    ejercicios: [
      { texto: 'Decidir si se gana o se empata.', fuente: 'generador', porque: true },
      { texto: 'Encontrar la única jugada que gana o que salva.', fuente: 'generador' },
      { texto: 'Ganar Lucena y defender Philidor completas.', fuente: 'mini-partida' },
    ],
    dominio: '7 de 9 al primer intento, incluidas las dos partidas completas.',
  },
  {
    ...base, id: 'finales-menores', titulo: 'Finales de alfil y caballo', objetivo: 'Elige el plan correcto según las piezas y los peones que quedan.', prerequisitos: ['rey-activo', 'zugzwang'], piensa: ['evaluar', 'calcular'],
    ensena: [{ id: 'color-opuesto', termino: 'alfiles de distinto color', patron: 'alfiles de distinto color', definicion: 'Uno recorre casillas claras y el otro oscuras. Nunca se tocan ni se disputan una casilla.' }],
    explicacion: [
      'Alfil y peón de la orilla: solo se gana si el alfil controla la casilla donde corona el peón. Si es del otro color, el rey defensor se mete al rincón y es empate.',
      'Con alfiles de distinto color, el que defiende bloquea al peón en una casilla que el alfil rival no puede atacar. Suele ser empate aunque falte un peón.',
      'Con alfiles del mismo color sí se puede expulsar al que defiende, y la ventaja pesa más.',
      'El caballo es lento: es bueno cuando todo ocurre en una zona y malo cuando hay peones en los dos lados.',
    ],
    ejemplos: [
      { fen: 'k7/8/1K6/P7/8/8/8/2B5 w - - 0 1', texto: 'El alfil va por casillas oscuras y a8 es clara. El rey negro no puede ser expulsado del rincón: empate, aunque sobran alfil y peón.', afirma: [{ tipo: 'color-casilla', casilla: 'a8', color: 'clara' }, { tipo: 'favorece', a: 'nadie' }] },
      { fen: '1k6/8/1K6/P7/8/8/8/5B2 w - - 0 1', texto: 'Ahora el alfil va por casillas claras, el color de a8. Se gana.', afirma: [{ tipo: 'favorece', a: 'blancas' }] },
    ],
    errores: [
      { texto: 'Entrar en un final con alfil del color equivocado.', clase: 'mala-evaluacion' },
      { texto: 'Contar solo el material con alfiles de distinto color.', clase: 'mala-evaluacion', repasar: 'evaluar-basico' },
    ],
    ejercicios: [
      { texto: 'Decidir el resultado según el color del alfil.', fuente: 'generador', porque: true },
      { texto: 'Encontrar la única jugada que gana o empata.', fuente: 'generador' },
    ],
    dominio: '7 de 8 posiciones nuevas al primer intento.',
  },
  {
    ...base, id: 'convertir', titulo: 'Convertir una ventaja', objetivo: 'Simplifica sin riesgo hasta un final ganado.', prerequisitos: ['finales-torre', 'finales-menores', 'comparar'], piensa: ['decidir'],
    ensena: [{ id: 'simplificar', termino: 'simplificar', patron: 'simplific\\w*', definicion: 'Intercambiar piezas para llegar a una posición más sencilla en la que tu ventaja decide.' }],
    explicacion: [
      'Con ventaja de material, cada intercambio de piezas acerca la victoria: hay menos con qué defenderse y tu peón de más pesa más.',
      'Intercambia piezas, no peones. Sin peones ya no hay qué coronar.',
      'Antes de simplificar, evalúa el final al que llegas. Algunos se empatan aunque tengas más: torre y peón, alfil del color equivocado, alfiles de distinto color.',
      'No tengas prisa. Primero quítale al rival toda su actividad y después avanza.',
    ],
    ejemplos: [
      { fen: '3r4/4kpp1/7p/8/8/8/PP3PP1/3R2K1 w - - 0 1', texto: 'Las blancas tienen un peón de más, y además dos juntos y pasados. Intercambian torres: el rey recaptura y queda un final de peones ganado.', afirma: [{ tipo: 'linea', jugadas: ['d1d8', 'e7d8'], balance: 0 }, { tipo: 'mejor-unica', jugada: 'd1d8' }, { tipo: 'favorece', a: 'blancas' }] },
    ],
    errores: [
      { texto: 'Simplificar a un final empatado.', clase: 'mala-evaluacion', repasar: 'finales-torre' },
      { texto: 'Evitar intercambios cuando se va ganando.', clase: 'mala-evaluacion' },
    ],
    ejercicios: [
      { texto: 'Encontrar el intercambio que lleva a un final ganado.', fuente: 'lichess', porque: true },
      { texto: 'Ganar contra Stockfish un final con ventaja.', fuente: 'mini-partida' },
    ],
    dominio: '7 de 8 al primer intento, incluida una partida completa.',
  },
];
