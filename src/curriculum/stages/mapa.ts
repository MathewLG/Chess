import type { MapSkill, ThinkingStep } from '../types.ts';

type Term = [id: string, termino: string, patron: string];

const s = (
  etapa: number, id: string, titulo: string, objetivo: string,
  prerequisitos: string[], terminos: Term[] = [], piensa?: ThinkingStep[],
): MapSkill => ({
  nivel: 'mapa', etapa, id, titulo, objetivo, prerequisitos,
  ensena: terminos.map(([tid, termino, patron]) => ({ id: tid, termino, patron })),
  ...(piensa ? { piensa } : {}),
});

/** Etapas 4 a 11: solo estructura. El contenido se escribe cuando toque cada etapa. */
export const mapa: MapSkill[] = [
  s(4, 'horquilla', 'La horquilla', 'Ataca dos piezas con una sola jugada.', ['rutina'], [['horquilla', 'horquilla', 'horquillas?']], ['candidatas']),
  s(4, 'clavada', 'La clavada', 'Reconoce y aprovecha una pieza que no puede moverse.', ['rutina'], [['clavada', 'clavada', 'clavadas?']]),
  s(4, 'enfilada', 'La enfilada', 'Ataca una pieza valiosa que descubre a otra al moverse.', ['clavada'], [['enfilada', 'enfilada', 'enfiladas?']]),
  s(4, 'descubierto', 'Ataque descubierto y jaque doble', 'Mueve una pieza para abrir el ataque de otra.', ['horquilla', 'enfilada'], [['descubierto', 'ataque descubierto', 'descubiert[ao]s?'], ['jaque-doble', 'jaque doble', 'jaques? dobles?']]),
  s(4, 'defensor', 'Eliminar o desviar al defensor', 'Encuentra qué pieza sostiene la defensa y la quita de su puesto.', ['clavada', 'contar'], [['desviar', 'desviación', 'desvi\\w*']]),
  s(4, 'pieza-atrapada', 'La pieza atrapada', 'Gana una pieza que se quedó sin casillas seguras.', ['rutina']),
  s(4, 'sacrificio', 'El sacrificio', 'Entrega material cuando el cálculo demuestra lo que recibes.', ['mate-en-dos', 'defensor'], [['sacrificio', 'sacrificio', 'sacrifi\\w*']], ['calcular']),
  s(4, 'combinacion', 'Combinar temas', 'Enlaza dos temas tácticos en una sola secuencia.', ['descubierto', 'sacrificio'], [['combinacion', 'combinación', 'combinaci\\w+']], ['candidatas', 'calcular']),

  s(5, 'visualizar', 'Ver el tablero sin mover', 'Describe la posición exacta después de varias jugadas imaginadas.', ['mate-en-dos'], [['visualizar', 'visualizar', 'visualiz\\w*']], ['calcular']),
  s(5, 'candidatas-amplias', 'Buscar candidatas con método', 'Enumera candidatas forzadas y tranquilas antes de profundizar en una.', ['combinacion'], [], ['candidatas']),
  s(5, 'arbol', 'El árbol de variantes', 'Ordena el cálculo en ramas y vuelve al inicio sin perderse.', ['visualizar', 'candidatas-amplias'], [['variante', 'variante', 'variantes?']], ['calcular']),
  s(5, 'cuando-parar', 'Saber cuándo dejar de calcular', 'Detiene cada variante en una posición tranquila que pueda evaluar.', ['arbol'], [['tranquila', 'posición tranquila', 'posición tranquila']], ['calcular', 'evaluar']),
  s(5, 'mejor-respuesta', 'Buscar la mejor respuesta del rival', 'Intenta refutar su propia jugada antes de confiar en ella.', ['arbol'], [['refutar', 'refutar', 'refut\\w*']], ['revisar']),
  s(5, 'jugada-intermedia', 'La jugada intermedia', 'Considera una jugada más urgente antes de la recaptura esperada.', ['mejor-respuesta'], [['intermedia', 'jugada intermedia', 'intermedias?']], ['calcular']),
  s(5, 'comparar', 'Comparar y decidir', 'Compara las posiciones finales de dos candidatas y elige con una razón.', ['cuando-parar', 'mejor-respuesta'], [], ['evaluar', 'decidir']),

  s(6, 'final-rey-peon', 'Rey y peón contra rey', 'Decide si se gana o se empata y lo demuestra.', ['mate-torre', 'coronacion'], [['final', 'final', '(?<!posiciones )finales de|un final'], ['peon-pasado', 'peón pasado', 'peon(es)? pasados?|peón pasado']], ['evaluar', 'calcular']),
  s(6, 'regla-cuadrado', 'La carrera del peón', 'Sabe sin contar jugada por jugada si el rey alcanza un peón pasado.', ['final-rey-peon']),
  s(6, 'rey-activo', 'El rey activo', 'Usa el rey como pieza de ataque cuando quedan pocas piezas.', ['final-rey-peon'], [['actividad', 'actividad', 'activ[ao]s?|actividad']], ['evaluar']),
  s(6, 'zugzwang', 'Zugzwang', 'Reconoce cuándo tener el turno es una desventaja.', ['final-rey-peon'], [['zugzwang', 'zugzwang', 'zugzwang']]),
  s(6, 'finales-torre', 'Finales de torre esenciales', 'Gana con el puente de Lucena y empata con la defensa de Philidor.', ['regla-cuadrado', 'rey-activo'], [['lucena', 'Lucena', 'lucena'], ['philidor', 'Philidor', 'philidor']]),
  s(6, 'finales-menores', 'Finales de alfil y caballo', 'Elige el plan correcto según las piezas y los peones que quedan.', ['rey-activo', 'zugzwang']),
  s(6, 'convertir', 'Convertir una ventaja', 'Simplifica sin riesgo hasta un final ganado.', ['finales-torre', 'comparar'], [['simplificar', 'simplificar', 'simplific\\w*']], ['decidir']),

  s(7, 'desarrollo', 'Desarrollo y tiempo', 'Saca las piezas con propósito sin perder jugadas.', ['mates-tempranos', 'rutina'], [['desarrollo', 'desarrollo', 'desarroll\\w*'], ['tiempo', 'tiempo', 'pierde tiempos?|ganar tiempos?']], ['evaluar']),
  s(7, 'centro', 'El centro', 'Explica qué bando controla e4, d4, e5 y d5 y cómo disputarlo.', ['desarrollo'], [['centro', 'control del centro', 'control del centro']], ['evaluar']),
  s(7, 'seguridad-rey', 'La seguridad del rey', 'Decide cuándo y hacia dónde enrocar.', ['centro'], [['seguridad-rey', 'seguridad del rey', 'seguridad del rey']], ['evaluar', 'decidir']),
  s(7, 'castigar', 'Castigar errores de apertura', 'Encuentra la jugada que aprovecha un desarrollo descuidado.', ['seguridad-rey', 'combinacion'], [['apertura', 'apertura', 'aperturas?']], ['candidatas']),
  s(7, 'primer-repertorio', 'Un primer repertorio', 'Juega las primeras jugadas por ideas, no de memoria.', ['castigar'], [['repertorio', 'repertorio', 'repertorios?']]),

  s(8, 'evaluar-completo', 'Evaluar como un jugador fuerte', 'Evalúa con cinco factores (rey, material, actividad, peones y espacio) y decide cuál pesa más.', ['comparar', 'seguridad-rey', 'rey-activo'], [['espacio', 'espacio', 'espacio']], ['evaluar']),
  s(8, 'peor-pieza', 'Mejorar la peor pieza', 'Identifica su pieza menos útil y le encuentra una ruta.', ['evaluar-completo'], [], ['evaluar', 'candidatas']),
  s(8, 'columnas-abiertas', 'Columnas abiertas y séptima fila', 'Coloca las torres donde más trabajan.', ['evaluar-completo'], [['columna-abierta', 'columna abierta', 'columnas? abiertas?']]),
  s(8, 'casillas-debiles', 'Casillas débiles', 'Detecta una casilla que ningún peón puede defender y la ocupa.', ['evaluar-completo'], [['debil', 'casilla débil', 'casillas? débil(es)?']], ['observar']),
  s(8, 'alfil-o-caballo', '¿Alfil o caballo?', 'Decide qué pieza conservar según la posición.', ['peor-pieza'], [], ['decidir']),
  s(8, 'cambios-estrategicos', 'Qué intercambiar y qué conservar', 'Justifica un intercambio por la posición que resulta, no por los puntos.', ['alfil-o-caballo', 'casillas-debiles', 'convertir'], [], ['evaluar', 'decidir']),
  s(8, 'prevenir', 'Prevenir antes de atacar', 'Encuentra el plan del rival y lo frena a tiempo.', ['casillas-debiles', 'columnas-abiertas'], [['profilaxis', 'profilaxis', 'profilaxis']], ['observar', 'candidatas']),

  s(9, 'estructura', 'Leer una estructura de peones', 'Reconoce peones aislados, doblados y retrasados y qué implica cada uno.', ['evaluar-completo'], [['estructura', 'estructura de peones', 'estructuras?']], ['evaluar']),
  s(9, 'crear-plan', 'De la evaluación al plan', 'Convierte la evaluación en un plan de pocas jugadas con un objetivo claro.', ['estructura', 'peor-pieza', 'prevenir'], [['plan', 'plan', 'plan de pocas jugadas']], ['evaluar', 'decidir']),
  s(9, 'rupturas', 'Rupturas de peones', 'Prepara y elige el momento de abrir la posición.', ['crear-plan'], [['ruptura', 'ruptura', 'rupturas?']], ['calcular', 'decidir']),
  s(9, 'estructuras-tipicas', 'Planes por estructura', 'Asocia estructuras frecuentes con los planes de ambos bandos.', ['rupturas'], [], ['evaluar']),
  s(9, 'ataque-rey', 'Atacar al rey', 'Decide si un ataque está justificado y suma piezas antes de lanzarlo.', ['crear-plan', 'combinacion'], [], ['evaluar', 'calcular', 'decidir']),

  s(10, 'analizar-solo', 'Analizar primero sin computadora', 'Anota qué pensó en cada momento crítico antes de ver a Stockfish.', ['crear-plan'], [['critico', 'momento crítico', 'momentos? críticos?']], ['revisar']),
  s(10, 'usar-motor', 'Usar el motor para aprender', 'Traduce una evaluación numérica a una idea que pueda explicar.', ['analizar-solo'], [], ['evaluar', 'revisar']),
  s(10, 'patrones-error', 'Encontrar sus errores repetidos', 'Agrupa sus errores por paso del método y elige qué entrenar.', ['usar-motor'], [], ['revisar']),
  s(10, 'partidas-modelo', 'Estudiar partidas modelo', 'Predice las jugadas de una partida de alto nivel y compara sus razones.', ['usar-motor', 'estructuras-tipicas'], [], ['evaluar', 'candidatas']),

  s(11, 'decidir-incierto', 'Decidir sin certeza', 'Elige con buen criterio cuando no es posible calcularlo todo.', ['partidas-modelo', 'comparar'], [['intuicion', 'intuición', 'intuici\\w+']], ['decidir']),
  s(11, 'tiempo-reloj', 'Administrar el reloj', 'Reserva el cálculo profundo para los momentos críticos.', ['decidir-incierto'], [['reloj', 'reloj', 'reloj']], ['decidir']),
  s(11, 'transformar', 'Transformar ventajas', 'Entrega una ventaja a cambio de otra más duradera.', ['decidir-incierto', 'cambios-estrategicos'], [], ['evaluar', 'decidir']),
  s(11, 'compensacion', 'Compensación e iniciativa', 'Evalúa lo que se recibe a cambio del material.', ['transformar', 'ataque-rey'], [['compensacion', 'compensación', 'compensaci\\w+'], ['iniciativa', 'iniciativa', 'iniciativa']], ['evaluar']),
  s(11, 'defensa-dificil', 'Defender posiciones difíciles', 'Pone el mayor número de obstáculos cuando está peor.', ['compensacion', 'prevenir'], [], ['candidatas', 'decidir']),
  s(11, 'repertorio-propio', 'Repertorio y preparación propia', 'Construye un repertorio conectado con estructuras que entiende.', ['primer-repertorio', 'estructuras-tipicas', 'patrones-error'], [], ['revisar']),
  s(11, 'plan-entrenamiento', 'Diseñar su propio entrenamiento', 'Mantiene un ciclo de juego, análisis y corrección con metas medibles.', ['patrones-error', 'tiempo-reloj'], [], ['revisar']),
];
