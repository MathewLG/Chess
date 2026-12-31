# Decisiones

Decisiones menores tomadas durante la construcción. Las que necesitan tu aprobación están en [PLAN.md](PLAN.md) y [LICENSES.md](LICENSES.md).

## Fase 1

1. **El currículo es código, no un documento.** La fuente está en `src/curriculum/stages` y `CURRICULUM.md` se genera. Así la app, el documento y las pruebas usan los mismos datos.
2. **Cada ejemplo lleva afirmaciones verificables.** «Es mate» o «esta es la mejor jugada» se escriben también como dato y se comprueban. Un ejemplo sin afirmaciones se rechaza.
3. **Los términos se buscan en el texto.** La prueba reconoce cada término con una expresión regular, no con una lista que alguien podría olvidar actualizar. Puede dar falsos positivos con palabras comunes; se resuelven afinando el patrón o la redacción.
4. **El rey se enseña primero.** Todas las posiciones legales llevan dos reyes. Si se enseñara después, aparecería en pantalla una pieza sin explicar.
5. **«Dama» como término principal.** «Reina» se menciona una vez como sinónimo. Coincide con la letra D de la notación.
6. **Pensar es un hilo transversal.** A petición tuya, los pasos del método se entrenan desde la etapa 2. Cada habilidad declara cuáles entrena y la prueba exige que los seis aparezcan antes de terminar la etapa 3.
7. **La etapa 2 termina con el método completo** y es requisito de la etapa 3. Los mates son el primer terreno para practicar cálculo.
8. **Aprobar y consolidar son distintos.** Aprobar desbloquea el mismo día. Consolidar requiere dos repasos correctos en días distintos. Así la sesión no se detiene y tampoco se da por aprendido algo recién visto.
9. **Umbrales de «única buena» y «ventaja clara»:** 100 y 150 centipeones. Son un punto de partida para el contenido básico y se revisarán al importar ejercicios.
10. **La validación usa nodos fijos, no tiempo.** Reduce las diferencias entre computadoras.
11. **chess.js solo en pruebas.** En las siguientes fases servirá como segunda opinión independiente sobre las reglas especiales.
12. **Versiones compatibles con Node 22.** Las últimas de chessground y ts-fsrs declaran Node 24, por eso se eligen 10.1.1 y 5.4.2.
13. **antislop en modo «durante».** Pediste usar las skills al diseñar, así que se aplican mientras se construye y no como auditoría final.
14. **Autor de los commits:** tu cuenta de GitHub con su correo privado, sin atribución a Claude.
15. **Las partidas aplican, no enseñan.** La lección y la práctica dirigida son el centro. La prueba automática exige práctica dirigida en cada habilidad y prohíbe partidas completas antes de enseñar todas las reglas.
16. **Mini-partidas propias.** Usan pocas piezas y una meta concreta. Son el puente entre el ejercicio y la partida completa.
17. **El porqué también se pregunta dentro de la lección,** no solo al corregir. Es la técnica con mejor evidencia directa en principiantes de ajedrez que encontré.
18. **Sitios autorizados en el entorno «Default»,** que comparten otros proyectos: `database.lichess.org` para los ejercicios y varios sitios académicos para leer los estudios. Los académicos ya no se necesitan y se pueden quitar.
19. **Mini-partidas desde el jaque.** Antes esperaban a que se enseñaran todas las reglas. La primera es una guerra de peones que empieza en las filas 3 y 6: así no aparecen el avance doble ni la captura al paso, que se enseña después. Si alguien se queda sin jugadas, la mini-partida termina sin ganador y sin usar el término «ahogado».
20. **El jaque ahora requiere la coronación,** para que esa mini-partida no use nada sin enseñar.
21. **Una partida completa cada tres sesiones,** en vez de cuatro. Los estudios están divididos entre estudiar y jugar; la proporción exacta es criterio mío.
22. **Un porqué por habilidad como mínimo en las etapas 2 y 3.** La prueba automática lo exige. No se pone en todos los ejercicios porque la evidencia sobre su carga es mixta.
23. **Corregir antes de ver la solución.** Un segundo intento sirve para aprender, pero no cuenta para aprobar.
24. **El intento previo se omite en las reglas de movimiento.** No se pueden deducir y el beneficio encontrado es para comprensión, no para procedimientos.
25. **La app elige los repasos** y no pide autocalificar la confianza.

## Fase 2

26. **La respuesta es una captura o «ninguna captura conviene».** Una jugada que no captura se devuelve sin contar como error. Así el ejercicio mide esta habilidad y no la elección de jugadas en general.
27. **Tres tipos de posición de Lichess:** captura gratis, captura gratis con otra engañosa, y ninguna captura buena. Las últimas salen de la posición previa a otros ejercicios. Se descartan las que tienen jaque, mate en una, coronación, clavadas que cambian quién defiende, o enroque disponible.
28. **Una posición se publica si** la mejor jugada supera a la segunda por 100 centipeones y 10 puntos de probabilidad de ganar; si ninguna captura conviene, todas pierden al menos 10 puntos. Una captura es engañosa si pierde 20 puntos o más.
29. **El análisis viaja con cada posición.** Todas las jugadas legales traen su valor y la mejor respuesta. El diagnóstico no espera al motor y es igual en cualquier teléfono.
30. **Stockfish en el navegador** se usa para probar una posición libremente después de responder. No decide si aprobaste. También sirve para medirlo en tu iPhone.
31. **Práctica de 6** (con 4 aciertos se abre el examen), **examen de 8** (7 para aprobar, según el currículo) y **repaso de 4** (3 para pasarlo).
32. **El examen mezcla** 5 capturas, 2 de ellas con otra engañosa, y 3 posiciones donde no conviene capturar. El orden cambia.
33. **El porqué se pregunta en lugares fijos,** no solo cuando hay trampa. Si no, la pregunta delataría la respuesta.
34. **Pedir ayuda no cuenta como acierto propio** y solo existe en la práctica.
35. **Orden del diagnóstico:** el de PLAN.md, con un matiz. Si anotaste otra recaptura distinta de la mejor, cuenta como prevista: viste que la pieza tenía defensa.
36. **Fallar un repaso** reinicia la cuenta para consolidar. La app ofrece practicar ese día y vuelve a examinar en uno posterior.
37. **Sin repasos el mismo día.** Se calcula por fecha local, no por horas.
38. **El título va debajo del tablero.** Así el tablero no se mueve entre preguntas y ocupa todo el ancho del iPhone, con casillas de unos 49 px.
39. **Tipografía Atkinson Hyperlegible Next,** porque aquí se leen coordenadas todo el tiempo.
40. **«Adelantar un día» en Ajustes** existe solo para que pruebes el repaso. Se quita en la fase 3.
41. **Sin instalación como app todavía.** El modo sin conexión requiere un sitio con HTTPS; llega en la fase 3, igual que el evaluador opcional de texto libre.
42. **La práctica guiada se genera antes,** con semilla fija, y se valida con Stockfish. Son 12 posiciones y cada lección usa 3.
43. **Segunda validación con el Stockfish completo.** `npm run validar` repite la revisión con una red distinta de la que eligió las posiciones. En la primera pasada retiró 2 de 300, donde otra jugada era casi igual de buena.
44. **Palabras en lugar de notación hasta que se enseñe.** La app mostraba «Axg4» y las letras del tablero en una lección que se puede abrir sin haber visto las que las explican. Ahora las jugadas se dicen «Alfil captura caballo», el tablero va sin coordenadas y las piezas se señalan con marcas y flechas. La notación en español o inglés queda como opción en Ajustes. En la fase 3 se propondrá al aprobar «Leer y anotar jugadas». `test/palabras.test.ts` y el recorrido en navegador fallan si aparece una casilla o una jugada escrita.
45. **Resumen de lo básico.** La lección de prueba es la número 22 del orden y supone las 21 anteriores. Mientras no existan, «Lo básico antes de empezar» resume las que se usan aquí, con el texto del currículo y tableros calculados con las reglas. Es consulta, no reemplaza sus lecciones.
46. **«Recaptura» se define en el paso Concepto** y «candidata» no se usa en pantalla: el currículo la enseña después.

## Fase 3

### Curso y dominio

47. **Tres niveles para nombrar jugadas.** Con palabras hasta aprobar «El tablero», con palabras y casillas hasta aprobar «Leer y anotar jugadas», y después con notación en español. El cambio es automático y se puede fijar en Ajustes, también en inglés. Reemplaza lo dicho en 44: proponerlo en una ventana habría sido un paso más sin nada que decidir.
48. **Tareas que se reconstruyen desde su nombre.** Cada ejercicio generado se guarda como `tipo|datos`. Con eso se puede retomar un bloque a medias, y una copia del progreso pesa poco.
49. **Posiciones que se terminan.** En las reglas básicas hay pocas posiciones distintas (el rey en una esquina, por ejemplo). Esas lecciones prefieren lo no visto y, cuando se acaba, usan lo que viste hace más tiempo. En las demás, lo repetido no cuenta para aprobar.
50. **Formato del progreso, versión 2.** Las copias de la fase 2 se pueden importar.
51. **Una mini-partida a medias se guarda en cada jugada,** igual que una partida.
52. **La sesión se cierra al sumar unos 15 minutos estimados** (lección 5, práctica 4, examen 4, repaso 2, partida 10). Son estimaciones mías, no mediciones, y no se muestran.
53. **Hasta tres repasos por día** y una partida cada tres días a partir del final de la primera etapa.
54. **Cambios al currículo mientras se construían las lecciones:** en «Evaluar» se practica qué señal decide, en lugar de ordenar tres posiciones, porque ordenar mezcla dos juicios y no permite saber cuál falló. En «Mate en dos», el examen incluye dos ejercicios de contar respuestas. En «Mates de las primeras jugadas», el examen cierra con una partida en la que el rival intenta el mate del pastor.

### Ejercicios y verdad

55. **Contar capturas se calcula con las reglas,** jugando la secuencia completa y dejando que cada bando se detenga cuando le conviene. Stockfish confirma la conclusión de cada posición publicada.
56. **Los finales básicos usan tablas exactas.** Con tan pocas piezas se puede calcular cada posición hasta el mate, así que ahí no se depende de una evaluación. La computadora se defiende con la resistencia más larga.
57. **Las posiciones reales pasan dos filtros:** uno rápido que descarta y uno largo que confirma. Después `npm run validar:etapas` las revisa con el Stockfish completo, que usa otra red.
58. **Los mates tempranos se generan** desde la posición inicial, porque la base de Lichess tiene muy pocos y casi todos iguales.
59. **Las preguntas de «¿por qué?» se deducen de las reglas,** no se escriben a mano: quién recaptura, qué pieza vigila la casilla, qué impide el escape. Las opciones falsas también son comprobables. Una prueba falla si una habilidad promete preguntar el porqué y no lo hace.
60. **Acertar la jugada con otra razón no cuenta como acierto** cuando se pregunta el porqué. La app lo dice con esas palabras.
61. **«No fue eso»** quita un diagnóstico en ejercicios y en la revisión de partidas. La jugada se cuenta igual; ese momento deja de influir en lo que se recomienda.

### Partidas

62. **Seis niveles sin Elo.** Los primeros cinco eligen entre las jugadas de Stockfish: cuanto peor es una, menos probable, y el nivel fija cuánto se permite regalar. El sexto juega siempre la mejor que encuentra.
63. **Un momento es importante si costó 12 puntos o más de probabilidad de ganar.** Se revisa una segunda vez con más tiempo; si no se confirma, no se muestra. Máximo tres.
64. **La revisión pregunta antes de mostrar.** Vuelves a la posición y buscas algo mejor. Cuando la causa no es clara, la app lo dice.
65. **Pausas para pensar en tus jugadas 7, 13 y 21.** Al aprobar «Rutina» piden además la respuesta que esperas del rival, y la revisión la compara con la que hubo.

### Diagnóstico inicial

66. **Siete tramos cortos.** Cada uno se aprueba solo si aciertas todo, y no se pregunta lo que depende de algo que fallaste. «No lo sé» cuenta como respuesta. Lo acreditado entra a repaso, que confirma o corrige el resultado.

### App

67. **Service worker propio** en lugar de `vite-plugin-pwa`. Son unas 30 líneas: guarda todos los archivos y cambia de versión al volver a abrir, nunca a la mitad de una lección.
68. **Icono provisional:** el caballo de cburnett sobre el verde del tablero, como se planteó en PLAN.md. Dime si quieres otro.
69. **Recordatorio de copia** en el inicio, con tres habilidades aprobadas y cada dos semanas. Es un renglón, no una ventana. La app también pide al navegador que no borre los datos.
70. **Se quitó «Adelantar un día»,** que existía solo para probar la fase 2.
71. **El evaluador de texto libre va aparte y apagado.** Tiene su propia configuración (`wrangler.ia.jsonc`), un código de acceso y la clave como secreto del servidor. Solo puede elegir una de las opciones que ya existen o decir que no sabe; no puede afirmar nada sobre la posición.

### Correcciones durante la revisión

72. **Solo cuenta la última ronda completa de Stockfish.** Al agotarse el tiempo a media ronda, el motor informa valores de dos profundidades mezclados, y una jugada mala podía parecer la mejor. La validación con el Stockfish completo lo mostró. Se corrigió la lectura y se volvieron a generar todas las posiciones que dependían de ella. La misma lectura se usa en las partidas y en su revisión.
73. **El enroque se escribe siempre como lo hace Stockfish,** con el destino del rey. También se acepta llevar al rey sobre la torre.
74. **Al resolver una amenaza se pregunta cuál era.** Las opciones falsas son piezas que el rival no podía ganar en esa posición.
75. **Se retiran las posiciones en que las dos versiones de Stockfish no coinciden.** Fueron 52 de 1,226. Quedan suficientes para al menos tres exámenes distintos por habilidad.
76. **Una prueba recorre las pantallas** en claro y oscuro, de 320 a 1280 px y con la letra al doble. Mide desbordes, botones de menos de 44 px, contraste y texto tapado.

## Etapas 4 a 11

77. **Se construyeron las once etapas.** Pediste terminar el curso completo; esto reemplaza la indicación inicial de dejar de la 4 a la 11 como mapa.
78. **Dos fuentes de posiciones.** Táctica, cálculo, ataque y defensa salen de los ejercicios de Lichess. Estrategia, planes y análisis salen de partidas de torneo, donde las decisiones tranquilas sí existen. Para enseñar buenas jugadas se exigen 2400 puntos o más a los dos jugadores.
79. **Cada tema se comprueba con reglas, no con etiquetas.** Una clavada, un puesto avanzado o una ruptura se calculan sobre el tablero. Si la etiqueta de Lichess no coincide, la posición se descarta.
80. **Los finales se resuelven con tablas exactas propias,** hasta cinco piezas. Ahí no hay opinión del motor: se sabe si se gana, se empata o se pierde.
81. **La regla del cuadrado se practica solo donde es exacta.** Falla en pocos casos, por ejemplo cuando el rey del peón ayuda; esas posiciones se quitaron.
82. **Evaluar usa cinco factores que se pueden contar:** rey, material, actividad, peones y espacio. Se eligen posiciones donde uno solo pesa y coincide con Stockfish. Es una simplificación para aprender a mirar, y así se presenta.
83. **Varias jugadas buenas se aceptan.** En posiciones tranquilas rara vez hay una sola respuesta. Se acepta toda jugada que pierda menos de 5 puntos de probabilidad de ganar.
84. **Se muestra de qué partida sale cada posición.** Si el ejercicio trata de un error, no se dice quién lo cometió.
85. **Repertorio corto:** 9 líneas con blancas y 10 con negras, de 4 a 7 jugadas propias. Se eligió por estructuras fáciles de entender. Todas las jugadas propias están entre las buenas de Stockfish.
86. **Las sorpresas del repertorio** son errores posibles del rival en esas mismas líneas, hallados con Stockfish. Se practica responder con ideas, no de memoria.
87. **Entrenamiento después del curso.** Al aprobar todo, cada sesión mezcla posiciones sin anunciar el tema, refuerza la habilidad que peor recuerdas y pide partidas.
88. **El diagnóstico llega hasta los finales.** Se agregaron mates, táctica, cálculo y finales. Apertura, estrategia y lo demás se cursa siempre: ahí un par de aciertos no demuestra que se domine.
89. **Los exámenes más difíciles piden menos aciertos** (5 de 8 en cálculo largo, defensa y partidas modelo). Fallar parte es lo esperado en ese nivel.
90. **La app no dice que terminar el curso te haga maestro.** La última lección lo explica: el método está; faltan años de partidas serias.
91. **Dos motores para el contenido.** Stockfish 16 elige las posiciones y Stockfish 19, el que lleva la app, las revisa. Si no coinciden, la posición se retira.
92. **Transformar ventajas pregunta por la posición, no por lo que se jugó.** Se toma de partidas de maestros, pero la respuesta es la mejor jugada según el motor.
93. **Solo se usan errores que el tablero permite clasificar.** Si no está claro qué falló, la partida no sirve para enseñar a reconocer errores.
94. **Defensa difícil sale de ejercicios que terminan en igualdad,** con 50 votos netos como mínimo en lugar de 85: son poco populares, y el motor comprueba cada uno.
95. **Las explicaciones escritas se releyeron una por una contra su tablero** (211 en total). Se corrigieron las que decían algo que el tablero no mostraba.
96. **El mapa tiene un atajo a la etapa en curso.** Con 90 habilidades, buscarla bajando era lento.
97. **«Código fuente» enlaza a la versión exacta publicada,** no a la portada del repositorio. La GPL pide el código que corresponde a lo que se usa.
98. **Cloudflare publica desde GitHub.** Lo conectó el dueño del proyecto. Subir a la rama principal equivale a publicar.

## Pulido y juego libre

99. **El tablero no cambia de tamaño ni se mueve.** Su medida depende solo de la ventana. Si el texto no cabe, se desliza el texto. Una prueba lo comprueba en cada pantalla que recorre.
100. **Navegación fija con cuatro secciones:** Inicio, Curso, Partidas y Ajustes. Durante una lección o una partida se oculta para dejarle el espacio al tablero.
101. **El mapa se abre en la etapa en curso** y las demás quedan plegadas. Reemplaza el atajo de la decisión 96.
102. **Iconos de Material Symbols,** con licencia Apache-2.0. Reemplaza la regla de no usar iconos.
103. **Jugar libremente está abierto desde el primer día.** Lo pidió el dueño del proyecto. La partida guiada, con pausas y revisión, sigue abriéndose al aprender todas las reglas.
104. **Las partidas libres no cuentan para aprobar.** Contra la computadora se pueden mandar a revisión al terminar; entonces sí quedan en la lista.
105. **Dos personas en el mismo dispositivo,** con tres formas de sentarse. Frente a frente gira las piezas negras, no el tablero. Sigue fuera de alcance jugar por internet.
106. **El reloj empieza después de la primera jugada** y se detiene solo al salir de la app. Es para practicar, no para competir.
107. **Sin tiempo se pierde,** salvo que al otro bando no le alcancen las piezas para dar mate; entonces son tablas.
108. **Deshacer solo existe sin reloj.** Contra la computadora regresa la jugada de los dos.
109. **Evaluación y calificación de jugadas.** Una barra junto al tablero muestra quién va mejor, una gráfica recorre la partida completa y cada jugada recibe una calificación. La cuenta usa la probabilidad de ganar (curva pública de Lichess), no los centipeones: perder un peón con la partida ganada no es un error. Cortes: menos de 5 puntos, buena; de 5 a 10, imprecisa; de 10 a 20, error; 20 o más, error grave. «Gran jugada» exige que la segunda opción pierda 10 puntos o más; «brillante», que la jugada entregue material que antes no estaba en riesgo y siga siendo de las mejores. Lo que parece un fallo se mira por segunda vez con más tiempo antes de mostrarse.
110. **La barra vive en el margen.** Así el tablero mide lo mismo con ella o sin ella. En las partidas libres se puede ocultar; en la partida guiada y en los ejercicios no aparece, porque la idea es que la persona evalúe primero.
111. **La precisión no se convierte en nivel ni en Elo.** Es el promedio de las jugadas con la fórmula pública de Lichess y la app dice que una partida sencilla da una precisión alta.

## Problemas, estudios y curso ampliado

112. **Más de cien mil problemas, no unos cuantos.** Reconocer patrones pide volumen. Salen de la base de Lichess con filtros de votos y confiabilidad, repartidos por dificultad y tema, y cada solución se comprueba con Stockfish.
113. **La dificultad se ajusta sola y se muestra como nivel, no como Elo.** Busca que salga bien alrededor de siete de cada diez. Se puede pedir más fácil o más difícil.
114. **Los fallados vuelven** al día siguiente, a los tres días, a la semana y a las tres semanas.
115. **Los problemas descansan de los exámenes.** Una posición que se usa en una lección no aparece en Problemas, para que el examen siga siendo nuevo.
116. **Los estudios se escriben en texto y se compilan.** Un programa comprueba cada jugada por encontrar, cada error señalado y cada evaluación afirmada. Con una sola falla no se publica ninguno.
117. **En los estudios cuenta cualquier jugada igual de buena,** aunque no sea la de la partida.
118. **Veinte lecciones nuevas** (de 90 a 110): once de táctica y figuras de mate, cinco de finales de partidas reales, dos de apertura y dos de ataque según el enroque.
119. **Los finales de «salvar» empiezan un paso antes.** Se toma la posición previa al error real de la partida, donde todavía había una sola jugada que aguantaba.
120. **Minutos por día a elegir, de 15 a 120.** Con 15 minutos el curso avanza, pero el volumen de un jugador fuerte pide más. La app lo dice con cifras publicadas y no promete resultado.
121. **Problemas y estudios se descargan al usarlos.** Instalarlos todos de golpe pesaría demasiado en la primera visita. En Ajustes hay un botón para bajarlos completos.
122. **Los temas se comprueban en el tablero.** Las etiquetas de Lichess usan reglas más amplias que nuestras definiciones: de los «mates de Pillsbury» solo uno de cada veinte tenía la figura que la app describe. Cada tema tiene su regla y el que no se confirma se quita. Cuatro no se pueden comprobar así (jugada intermedia, defensa precisa, rey expuesto y obligado a mover) y conservan la etiqueta original.
123. **Las lecciones nuevas se publican por tandas.** Una lección ya escrita espera en `src/curriculum/pendientes.ts` hasta que sus posiciones pasan las dos revisiones con Stockfish. Mientras tanto no aparece en el mapa. Los estudios siguen la misma regla con `--listos`.
124. **La versión nueva se aplica sola.** Antes hacía falta cerrar la app por completo, y en el teléfono casi nadie lo hace. Ahora se busca al volver a la app y se recarga en una pantalla sin nada a medias (`src/ui/actualiza.ts`). Inicio también lleva directo a jugar contra la computadora o entre dos personas.
125. **Antes de enseñar el jaque, el rey no le quita jugadas a nadie.** Ni porque está atacado, ni porque una pieza lo tapa, ni porque no puede capturar algo defendido: la respuesta dependería de una regla sin explicar. Lo garantizan los generadores (`reyLimita`) y lo revisa una prueba en ideas, ejercicios fijos y generados. El recorrido en navegador también comprueba que las casillas marcadas se vean, no solo que estén descritas.
126. **Veinte lecciones más, 110 en total.** Se publicaron cuando sus 2,777 posiciones pasaron una segunda revisión con Stockfish hecha aparte de la importación. Tres fallaron y se quitaron.
127. **Las posiciones reales se revisan una vez por ejercicio.** Con casi todo visto, armar un bloque de sacrificios tardaba tres segundos porque repetía el mismo filtro cientos de veces; ahora se recuerda el resultado. También hacía fallar las pruebas por tiempo en la publicación.
128. **«Adivina la jugada»: partidas ganadas por grandes jugadores.** Los archivos de origen traen nombres partidos, ciudades en varios idiomas y personas confundidas: había un «Morphy» de 1972. El importador corrige los nombres y una prueba revisa que cada jugador quepa en sus años y se escriba igual en toda la app. No se repite ninguna partida que ya esté comentada en los estudios.
129. **Una pregunta de «Adivina» se publica si pasa dos revisiones de Stockfish hechas aparte.** La segunda (`scripts/valida-adivina.ts`) repite lo dudoso con seis veces más cálculo. Donde el resultado cambia, la jugada se muestra sin preguntarla.
130. **Las posiciones nuevas se suman al final de cada lista.** Práctica y examen se reparten por el lugar que ocupa cada posición. Ordenarlas de nuevo movería al examen algunas que el usuario ya practicó. Ninguna repite una posición de otra lección.
