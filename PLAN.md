# Plan y arquitectura

Estado: **las once etapas están construidas y publicadas, en espera de revisión.** Falta probarla en un iPhone real. Cómo abrir la app: [README.md](README.md).

## Qué se construye

Un curso dirigido de ajedrez en forma de app web personal. Enseña un concepto a la vez, lo practica con posiciones preparadas y entrena el proceso de pensamiento. Las partidas sirven para aplicar y detectar huecos; no son el medio principal para enseñar. Stockfish y las reglas determinan la verdad. Los textos explican y se validan antes de publicarse.

## Fases

| Fase | Entrega | Se detiene para |
| --- | --- | --- |
| 1 | Plan, licencias y grafo del currículo | Tu aprobación |
| 2 | Una habilidad completa: **Capturar lo que está colgado** | Que la pruebes en tu iPhone y en escritorio |
| 3 | Etapas 1 a 3, diagnóstico inicial, partidas y revisión, mapa, sesión diaria, PWA | Tu revisión |
| 3 bis | Etapas 4 a 11 y entrenamiento después del curso | Tu revisión |
| 3 ter | Juego libre, problemas en volumen, estudios a fondo, evaluación de cada jugada y veinte lecciones más | Tu revisión |
| 4 | Pruebas completas, recorrido en navegador y revisión de accesibilidad | Tu confirmación para desplegar |

Se eligió esa habilidad para la fase 2 porque obliga a probar todo: posiciones reales, capturas engañosas, «¿Por qué jugaste eso?», un error que lleva a otra habilidad y repaso.

## Cómo se aprende aquí

La investigación y las decisiones que salen de ella están en [APRENDIZAJE.md](APRENDIZAJE.md). En resumen:

1. **Lección dirigida:** intento breve, un concepto, ejemplo resuelto paso a paso.
2. **Práctica dirigida:** con ayudas que se retiran, luego sin ellas y al final mezclada con temas anteriores.
3. **Aplicación:** mini-partidas con pocas piezas y una meta desde que conoces el jaque; partidas completas al conocer todas las reglas.
4. **Repaso espaciado** de todo lo aprobado. La app decide qué toca, porque quien empieza juzga mal su propio avance.

Reglas para cada ejercicio:

- El porqué se pregunta junto con la jugada y antes de mostrar la explicación. Es una sola pregunta corta.
- Si fallas, primero ves qué tan buena fue tu jugada y puedes corregir. Después aparece la solución. Solo el primer intento cuenta para aprobar.
- La práctica mezclada junta temas que se confunden. La app avisa que ahí es normal fallar más.
- No se pide que califiques tu confianza ni se premia la velocidad.

Una sesión de 15 a 20 minutos se compone así. Las proporciones son mi punto de partida, no un dato de la investigación:

| Bloque | Minutos | Contenido |
| --- | --- | --- |
| Repaso | 3 a 4 | Posiciones de habilidades anteriores que ya toca revisar |
| Lección | 5 a 6 | Un concepto nuevo, o continuar el que está en progreso |
| Práctica | 5 a 7 | Guiada, propia y mezclada |
| Aplicación | 2 a 3 | Mini-partida o posición para explicar el porqué |

La partida completa con revisión ocupa una sesión propia, cada tres sesiones aproximadamente y solo a partir del final de la etapa 1. Siempre puedes jugar más por tu cuenta.

Con más tiempo por día (hasta 120 minutos, en Ajustes) la sesión agrega bloques de problemas y un estudio, no solo más lecciones.

### Volumen: problemas, estudios y partidas

Las lecciones enseñan las ideas; el nivel pide repetirlas muchas veces. Para eso hay tres espacios aparte:

- **Problemas.** Posiciones de partidas reales, mezcladas o por tema, con dificultad que sigue a tus respuestas. Lo fallado vuelve al día siguiente y después cada vez más espaciado. También se puede calcular largo, resolver sin mover las piezas y entrenar contra reloj.
- **Estudios.** Un tema por estudio, trabajado jugada por jugada: finales, ataque, estrategia, estructuras, aperturas, partidas comentadas y composiciones. Pide encontrar las jugadas importantes y explica por qué fallan las otras.
- **Adivina la jugada.** Partidas completas de grandes jugadores. Decides antes de ver qué hicieron.

La pantalla **El camino completo** dice cuánto trabajo pide cada tramo y qué no puede dar una app: torneos, rivales fuertes y un título.

## Aprender a pensar

El método es observar, evaluar, candidatas, calcular, decidir y revisar. En la app aparece de tres maneras:

1. **Pausa de pensamiento.** En lecciones, ejercicios y momentos selectos de una partida, la app pide el veredicto de la posición, las candidatas, la respuesta esperada del rival y la razón. Solo después permite mover.
2. **Perfil por paso.** Cada paso se califica por separado. Se puede acertar la jugada y fallar el razonamiento, y la app lo dice.
3. **Ayuda que se retira.** Al principio guía cada paso. Conforme aumenta el dominio, solo pregunta por los pasos débiles.

Límite honesto: el curso enseña el método completo y lo practica con posiciones de todos los niveles. No sustituye los años de partidas serias, contra rivales fuertes, que hacen falta para jugar como maestro.

### Cómo se clasifica un error

Reglas deterministas, en este orden. Gana la primera que se cumple y la app muestra la evidencia sobre el tablero.

| Clase | Regla |
| --- | --- |
| Amenaza no vista | La refutación ya existía antes de tu jugada (se comprueba cediendo el turno) y no la nombraste |
| Candidata omitida | La mejor jugada no estaba en tu lista |
| Cálculo incompleto | La mejor respuesta del rival no es la que esperabas y cambia el resultado |
| Mala evaluación | Previste la línea, pero tu veredicto se aleja del de Stockfish |
| Concepto faltante | La solución depende de una habilidad que no has aprobado, o tu razón no corresponde al tema |
| Sin clasificar | Ninguna regla se cumple con claridad. La app lo admite y muestra la línea |

La gravedad se mide por la pérdida de probabilidad de ganar y por los mates, no por centipeones sueltos. Así, perder un peón con dama de más no se trata como un error grave.

## Arquitectura

```mermaid
graph LR
  UI["Interfaz<br/>Preact"] --> DOM["Motor de dominio<br/>funciones puras"]
  UI --> ANA["Análisis<br/>diagnóstico y revisión"]
  DOM --> CUR["Currículo<br/>datos estáticos"]
  ANA --> CUR
  ANA --> REG["Reglas<br/>chessops"]
  ANA --> SF["Stockfish WASM<br/>Web Worker"]
  UI --> ALM["Almacenamiento<br/>IndexedDB y JSON"]
  VAL["Validador<br/>solo desarrollo"] --> CUR
  VAL --> REG
  VAL --> SF
```

| Módulo | Responsabilidad | No puede |
| --- | --- | --- |
| `src/curriculum` | Habilidades, términos, lecciones y grafo | Importar interfaz ni motor |
| `src/mastery` | Desbloqueo, repaso espaciado y sesión del día | Leer reloj o almacenamiento por su cuenta |
| `src/analysis` | Stockfish, clasificación de errores, momentos clave | Escribir afirmaciones sin evidencia |
| `src/validator` | Decide si un contenido se publica | Llegar al paquete de producción |
| `src/ui` | Pantallas y tablero | Decidir qué es correcto |
| `src/storage` | Guardar, migrar, exportar e importar | Conocer reglas de ajedrez |
| `worker/` (opcional) | Evaluador de texto libre | Activarse sin configuración explícita |

### Decisiones técnicas principales

- **Stockfish 19 lite de un hilo** (`stockfish@19.0.2`): 1.85 MB. La versión completa pesa 99 MB y rebasa el límite de 25 MiB por archivo de Cloudflare. La de un hilo no requiere cabeceras de aislamiento y su autor la declara compatible con iOS 16 o posterior. La versión completa sí puede usarse durante el desarrollo para validar.
- **Reglas con chessops, tablero con chessground.** Ambas las mantiene la comunidad de Lichess. Sobre el tablero agrego una capa de teclado y lector de pantalla, porque chessground no la incluye.
- **Cloudflare Workers con archivos estáticos**, plan gratuito. Las solicitudes a archivos estáticos son gratis e ilimitadas.
- **Fuerza del rival.** El Elo mínimo que Stockfish permite configurar es 1320, demasiado para quien empieza. Los niveles iniciales eligen entre varias jugadas con errores controlados. Se llamarán nivel 1, 2, 3; no llevarán Elo.

### Validador de contenido

Un ejercicio se publica solo si pasa todo: posición legal, jugadas legales, línea reproducible, evaluación coherente con lo afirmado y solución única cuando se exige. En mates en una se acepta cualquier jugada que dé mate. Si algo falla, el build falla.

Los problemas pasan por un proceso aparte, antes de guardarse: Stockfish repasa cada jugada de la solución. Los estudios se compilan igual: cada jugada por encontrar, cada error señalado y cada evaluación escrita se compara con el motor o con tablas exactas, y una sola falla detiene la publicación de todos.

### Posiciones nuevas

- Movimiento, seguridad y finales básicos: generadores con semilla, validados con las reglas al crearse.
- Táctica y mates: base de Lichess, filtrada por tema y dificultad y dividida en tres grupos sin repetir: práctica, examen y repaso.
- La app registra lo que ya viste y no lo usa para aprobar.

### Datos en iPhone

Safari puede borrar los datos de un sitio que no se usa. Instalar la app en la pantalla de inicio reduce ese riesgo. La app pedirá almacenamiento persistente y recordará exportar una copia.

## Dirección visual

Lectura: herramienta diaria de estudio para una persona, iPhone primero, tranquila y concentrada. ENERGÍA 1, RITMO 2, MOVIMIENTO 1.

- **Referencia:** la mesa de torneo, con tablero enrollable verde y planilla de anotación.
- **Color:** verde de tablero, blanco neutro y tinta casi negra. Un solo acento, reservado para la acción principal. Modo claro y oscuro.
- **Motivo propio:** la planilla. Tu razonamiento queda anotado en renglones junto a la jugada, y la corrección aparece en el mismo renglón.
- **Movimiento:** solo el de las piezas y el que muestra evidencia. Respeta la opción de reducir movimiento.
- **Logo:** ninguno; se usa el nombre en texto. Para el icono de iPhone, el caballo del mismo juego de piezas.

## Riesgos

| Riesgo | Qué hago |
| --- | --- |
| Clasificar mal un error de razonamiento | Clase «sin clasificar», evidencia siempre visible y un botón para decir «no fue eso» |
| Errores artificiales de los niveles bajos | Pruebas de partidas completas y ajuste con tu experiencia |
| Rendimiento en iPhone | Aquí solo puedo emularlo. La prueba real es tuya en la fase 2 |
| Que la lección se sienta como leer un texto | Nunca más de una idea sin que tengas que hacer algo en el tablero |
