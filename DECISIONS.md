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
