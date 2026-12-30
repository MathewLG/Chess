<!-- Archivo generado con "npm run curriculum:render". No editar a mano: la fuente está en src/curriculum/stages. -->

# Currículo

88 habilidades en 11 etapas. Las etapas 1 a 3 están detalladas; las demás son un mapa sin contenido.

El currículo describe habilidades observables. No equivale a un título ni a un Elo.

Cada ejemplo lleva una lista de afirmaciones verificables. `npm test` comprueba que la posición sea legal y que cada afirmación se cumpla según las reglas del juego o Stockfish. La misma prueba detecta ciclos, prerrequisitos inexistentes y términos usados antes de enseñarse.

## El hilo central: aprender a pensar

Saber reglas y temas no basta. Este método atraviesa todo el currículo:

1. **Observar:** qué cambió y qué amenaza el rival.
2. **Evaluar:** quién está mejor, por cuánto y por qué.
3. **Candidatas:** qué dos o tres jugadas merecen análisis.
4. **Calcular:** cuál es la mejor respuesta del rival a cada una y cómo queda la posición.
5. **Decidir:** comparar las posiciones finales y elegir con una razón.
6. **Revisar:** buscar el error antes de soltar la pieza y aprender de él después.

El método se presenta completo en [El método: pensar antes de mover](#rutina) y crece por capas. En la etapa 2, evaluar significa rey, piezas colgadas y material. En la etapa 8 son cinco factores y hay que decidir cuál pesa más. En la etapa 11 se decide sin poder calcularlo todo.

Cuántas habilidades entrenan cada paso:

| Etapa | observar | evaluar | candidatas | calcular | decidir | revisar |
| --- | --- | --- | --- | --- | --- | --- |
| 1. Reglas y movimiento |  |  |  |  |  |  |
| 2. Seguridad de piezas | 4 | 3 | 3 | 3 | 3 | 2 |
| 3. Mates básicos | 3 |  | 2 | 4 | 2 | 2 |
| 4. Táctica |  |  | 2 | 2 |  |  |
| 5. Cálculo |  | 2 | 1 | 4 | 1 | 1 |
| 6. Finales |  | 2 |  | 1 | 1 |  |
| 7. Principios de apertura |  | 3 | 1 |  | 1 |  |
| 8. Estrategia | 2 | 3 | 2 |  | 2 |  |
| 9. Planes y estructuras de peones |  | 4 |  | 2 | 3 |  |
| 10. Análisis de partidas |  | 2 | 1 |  |  | 3 |
| 11. Preparación avanzada |  | 2 | 1 |  | 4 | 2 |

## Cómo se enseña cada habilidad

Primero hay lección y práctica dirigida; jugar es la forma de aplicar lo aprendido. La secuencia está en [APRENDIZAJE.md](APRENDIZAJE.md): intento, concepto, ejemplo resuelto, contraste, práctica guiada, práctica propia, examen mezclado, aplicación y repaso. Las reglas de movimiento empiezan directo en el concepto, porque no se pueden deducir.

Tipos de actividad definidos hasta ahora, además de la lección:

| Etapa | Lecciones | Prácticas dirigidas | Mini-partidas | Partidas completas |
| --- | --- | --- | --- | --- |
| 1. Reglas y movimiento | 19 | 38 | 2 | 1 |
| 2. Seguridad de piezas | 10 | 20 | 1 | 1 |
| 3. Mates básicos | 9 | 14 | 3 | 1 |

## Regla común de dominio

- Solo cuentan posiciones que el usuario no ha visto, resueltas al primer intento y sin ayuda.
- El examen mezcla el tema nuevo con otros anteriores y no anuncia cuál toca.
- Cumplir el criterio marca la habilidad como **aprobada** y desbloquea lo siguiente.
- Resolver bien dos repasos en días distintos la marca como **consolidada**.
- La app decide qué se repasa y cuándo. No depende de que el usuario crea que ya lo sabe.
- Fallar un repaso la regresa a **necesita repaso**. No bloquea lo ya desbloqueado, pero se atiende primero.

## Etapa 1. Reglas y movimiento

```mermaid
graph TD
  tablero["El tablero y sus coordenadas"]
  bandos["Dos bandos, un turno a la vez"]
  rey["El rey"]
  torre["La torre"]
  alfil["El alfil"]
  dama["La dama"]
  caballo["El caballo"]
  captura["Capturar"]
  peon["El peón"]
  posicion_inicial["La posición inicial"]
  coronacion["La coronación"]
  jaque["El jaque"]
  jaque_mate["El jaque mate"]
  ahogado["El rey ahogado"]
  enroque["El enroque"]
  al_paso["La captura al paso"]
  otras_tablas["Otras formas de empatar"]
  notacion["Leer y anotar jugadas"]
  primera_partida["Una partida completa"]
  tablero --> bandos
  bandos --> rey
  rey --> torre
  torre --> alfil
  torre --> dama
  alfil --> dama
  torre --> caballo
  dama --> captura
  caballo --> captura
  captura --> peon
  peon --> posicion_inicial
  peon --> coronacion
  coronacion --> jaque
  jaque --> jaque_mate
  jaque_mate --> ahogado
  jaque --> enroque
  posicion_inicial --> enroque
  jaque --> al_paso
  posicion_inicial --> al_paso
  ahogado --> otras_tablas
  posicion_inicial --> otras_tablas
  jaque_mate --> notacion
  coronacion --> notacion
  enroque --> notacion
  al_paso --> notacion
  otras_tablas --> primera_partida
  notacion --> primera_partida
```

<a id="tablero"></a>

### El tablero y sus coordenadas

**Objetivo:** Toca cualquier casilla a partir de su nombre y nombra cualquier casilla señalada.

**Prerrequisitos:** ninguno

**Términos nuevos:**

- **tablero**: Cuadrícula de 8 por 8 donde se juega.
- **casilla**: Cada uno de los 64 cuadros.
- **columna**: Línea vertical de ocho casillas, con letra de la a a la h.
- **fila**: Línea horizontal de ocho casillas, con número del 1 al 8.
- **diagonal**: Línea inclinada de casillas del mismo color que se tocan por las esquinas.

**Explicación:**

1. El tablero tiene 64 casillas: ocho columnas (letras) por ocho filas (números).
2. El nombre de una casilla es su columna y luego su fila: la casilla e4 está en la columna e, fila 4.
3. Una diagonal une casillas del mismo color por sus esquinas.
4. Orientación: la casilla de la esquina inferior derecha siempre es clara.

**Ejemplos verificados:**

- La casilla h1, abajo a la derecha, es clara. La a1, abajo a la izquierda, es oscura.

**Errores típicos:**

- Decir primero el número y después la letra. (regla)
- Contar las filas desde arriba. (regla)

**Ejercicios:**

- Tocar la casilla que se pide, primero con coordenadas visibles y luego sin ellas. (posiciones generadas)
- Nombrar la casilla iluminada. (posiciones generadas)

**Criterio de dominio:** 10 casillas nuevas seguidas sin error y sin coordenadas visibles.

<a id="bandos"></a>

### Dos bandos, un turno a la vez

**Objetivo:** Reconoce de quién es cada pieza y a quién le toca jugar.

**Prerrequisitos:** [El tablero y sus coordenadas](#tablero)

**Términos nuevos:**

- **pieza**: Cada figura que se mueve en el tablero.
- **bando**: Cada uno de los dos equipos: blancas y negras. El otro jugador es tu rival.
- **jugada**: Mover una pieza en tu turno. Los turnos se alternan y empiezan las blancas.
- **posición**: Dónde está cada pieza y a quién le toca.

**Explicación:**

1. Hay dos bandos: blancas y negras. Empiezan las blancas y se alternan una jugada cada quien.
2. No se puede pasar: en tu turno siempre mueves una pieza tuya.
3. En cada casilla cabe una sola pieza.

**Ejemplos verificados:**

- Hay una pieza blanca en e3 y una negra en c6. Es turno de las blancas.
  `8/8/2k5/8/8/4K3/8/8 w - - 0 1`

**Errores típicos:**

- Intentar mover una pieza del rival. (regla)
- Querer jugar dos veces seguidas. (regla)

**Ejercicios:**

- Tocar una pieza que sí puedes mover según el turno indicado. (posiciones generadas)
- Decir a quién le toca después de una secuencia de jugadas. (posiciones generadas)

**Criterio de dominio:** 5 posiciones nuevas seguidas sin error.

<a id="rey"></a>

### El rey

**Objetivo:** Señala todas las casillas a las que puede ir el rey desde cualquier lugar del tablero.

**Prerrequisitos:** [Dos bandos, un turno a la vez](#bandos)

**Términos nuevos:**

- **rey**: La pieza más importante. Se mueve una casilla en cualquier dirección.

**Explicación:**

1. El rey avanza una sola casilla: en su fila, en su columna o en diagonal.
2. Cada bando tiene un rey y siempre está en el tablero. Toda la partida gira alrededor de él.
3. En el centro del tablero tiene ocho opciones; en una esquina, tres.

**Ejemplos verificados:**

- Desde e3, el rey blanco tiene ocho casillas.
  `8/8/2k5/8/8/4K3/8/8 w - - 0 1`
- En la esquina h1 solo tiene tres.
  `8/8/2k5/8/8/8/8/7K w - - 0 1`

**Errores típicos:**

- Mover el rey dos casillas. (regla)
- Olvidar las casillas en diagonal. (regla)

**Ejercicios:**

- Marcar todos los destinos del rey. (posiciones generadas)
- Llevar el rey a una casilla en el menor número de jugadas. (posiciones generadas)

**Criterio de dominio:** 5 de 6 posiciones nuevas con todos los destinos correctos, incluidas una orilla y una esquina.

<a id="torre"></a>

### La torre

**Objetivo:** Señala todos los destinos de una torre, incluso cuando otra pieza le cierra el paso.

**Prerrequisitos:** [El rey](#rey)

**Términos nuevos:**

- **torre**: Se mueve cualquier número de casillas en línea recta por su fila o su columna.

**Explicación:**

1. La torre recorre filas y columnas tan lejos como quiera.
2. No salta: si una pieza de su bando está en el camino, se detiene antes.

**Ejemplos verificados:**

- Con el camino libre, la torre de d4 tiene 14 destinos.
  `7k/8/8/8/3R4/8/8/K7 w - - 0 1`
- Su propio rey en d2 la detiene: hacia abajo solo llega a d3.
  `7k/8/8/8/3R4/8/3K4/8 w - - 0 1`

**Errores típicos:**

- Mover la torre en diagonal. (regla)
- Saltar una pieza que estorba. (regla)

**Ejercicios:**

- Marcar los destinos de la torre. (posiciones generadas)
- Llegar a una casilla en dos jugadas rodeando un obstáculo. (posiciones generadas)

**Criterio de dominio:** 5 de 6 posiciones nuevas, al menos tres con obstáculos.

<a id="alfil"></a>

### El alfil

**Objetivo:** Señala todos los destinos de un alfil y reconoce las casillas que nunca podrá pisar.

**Prerrequisitos:** [La torre](#torre)

**Términos nuevos:**

- **alfil**: Se mueve cualquier número de casillas en diagonal.

**Explicación:**

1. El alfil recorre las diagonales y, como la torre, no salta.
2. Nunca cambia de color: si empieza en casilla clara, siempre estará en casillas claras.

**Ejemplos verificados:**

- Desde d4 el alfil tiene 13 destinos, todos oscuros. La casilla d5 es clara: no puede llegar.
  `8/7k/8/8/3B4/8/8/7K w - - 0 1`

**Errores típicos:**

- Moverlo en línea recta como torre. (regla; repasar: [La torre](#torre))
- Buscar una ruta a una casilla del otro color. (regla)

**Ejercicios:**

- Marcar los destinos del alfil. (posiciones generadas)
- Decidir si el alfil puede llegar a una casilla y mostrar la ruta. (posiciones generadas)

**Criterio de dominio:** 5 de 6 posiciones nuevas, al menos dos con una casilla inalcanzable.

<a id="dama"></a>

### La dama

**Objetivo:** Señala todos los destinos de la dama en las ocho direcciones.

**Prerrequisitos:** [La torre](#torre), [El alfil](#alfil)

**Términos nuevos:**

- **dama**: Combina torre y alfil. También se le llama reina.

**Explicación:**

1. La dama se mueve como torre o como alfil, una de las dos formas en cada jugada.
2. También la oirás llamar reina. Aquí usamos dama.

**Ejemplos verificados:**

- Desde d4 la dama alcanza 27 casillas: 14 como torre y 13 como alfil.
  `8/7k/8/8/3Q4/8/8/7K w - - 0 1`

**Errores típicos:**

- Olvidar una de las ocho direcciones. (regla)
- Doblar a media jugada: empezar recto y terminar en diagonal. (regla)

**Ejercicios:**

- Marcar los destinos de la dama. (posiciones generadas)
- Llegar a una casilla en exactamente dos jugadas. (posiciones generadas)

**Criterio de dominio:** 5 de 6 posiciones nuevas, al menos tres con obstáculos.

<a id="caballo"></a>

### El caballo

**Objetivo:** Señala todos los saltos de un caballo y planea rutas de dos saltos.

**Prerrequisitos:** [La torre](#torre)

**Términos nuevos:**

- **caballo**: Salta en forma de L: dos casillas rectas y una hacia un lado. Es la única pieza que salta sobre otras.

**Explicación:**

1. El caballo salta en L: dos casillas en línea recta y una hacia un lado.
2. Puede saltar sobre cualquier pieza; solo importa la casilla donde cae.
3. Cada salto cambia el color de su casilla: de clara a oscura o al revés.

**Ejemplos verificados:**

- Desde d4 tiene ocho saltos.
  `7k/8/8/8/3N4/8/8/K7 w - - 0 1`
- Aunque está encerrado en a1 por piezas propias, salta a b3 y a c2.
  `7k/8/8/8/8/8/RR6/NK6 w - - 0 1`

**Errores típicos:**

- Contar mal la L y caer en una casilla del mismo color. (regla)
- Creer que una pieza en el camino lo detiene. (regla)

**Ejercicios:**

- Marcar los saltos del caballo. (posiciones generadas)
- Llegar a una casilla en dos saltos. (posiciones generadas)

**Criterio de dominio:** 6 de 7 posiciones nuevas, incluidas una orilla, una esquina y dos rutas de dos saltos.

<a id="captura"></a>

### Capturar

**Objetivo:** Encuentra todas las capturas posibles de una pieza.

**Prerrequisitos:** [La dama](#dama), [El caballo](#caballo)

**Términos nuevos:**

- **capturar**: Mover una pieza a la casilla de una pieza rival, que sale del tablero.
- **atacar**: Una pieza ataca una casilla cuando podría capturar ahí.

**Explicación:**

1. Si una pieza rival está en una casilla a la que puedes llegar, puedes ocuparla y retirar esa pieza.
2. No se capturan piezas propias y capturar no es obligatorio.
3. Una pieza ataca las casillas donde podría capturar en su siguiente jugada.

**Ejemplos verificados:**

- La torre blanca puede capturar la torre de d5. No puede pasar de largo hasta d7.
  `7k/8/8/3r4/8/8/8/3R3K w - - 0 1`

**Errores típicos:**

- Capturar y seguir avanzando en la misma jugada. (regla)
- Creer que capturar es obligatorio. (regla)
- No ver una captura lejana en diagonal. (candidata omitida; repasar: [El alfil](#alfil))

**Ejercicios:**

- Hacer la única captura disponible. (posiciones generadas)
- Marcar todas las piezas rivales atacadas. (posiciones generadas)
- Capturar varias piezas quietas en el menor número de jugadas. (posiciones generadas)

**Criterio de dominio:** 6 de 7 posiciones nuevas con piezas mezcladas.

<a id="peon"></a>

### El peón

**Objetivo:** Distingue cómo avanza y cómo captura un peón.

**Prerrequisitos:** [Capturar](#captura)

**Términos nuevos:**

- **peón**: Avanza una casilla hacia el lado rival y captura en diagonal. Nunca retrocede.

**Explicación:**

1. El peón avanza una casilla al frente. Desde su casilla de salida puede avanzar una o dos.
2. Captura distinto: una casilla en diagonal hacia adelante.
3. Si tiene cualquier pieza enfrente, no puede avanzar ni capturarla.
4. Es la única pieza que nunca retrocede.

**Ejemplos verificados:**

- Desde su casilla de salida, el peón de e2 llega a e3 o a e4.
  `7k/8/8/8/8/8/4P3/K7 w - - 0 1`
- El peón de e4 está frenado por el de e5. Su única jugada es capturar la torre de d5.
  `7k/8/8/3rp3/4P3/8/8/K7 w - - 0 1`

**Errores típicos:**

- Capturar de frente. (regla)
- Avanzar en diagonal sin capturar. (regla)
- Avanzar dos casillas después de haberse movido. (regla)

**Ejercicios:**

- Marcar los destinos de un peón, blanco o negro. (posiciones generadas)
- Elegir el peón que puede capturar. (posiciones generadas)

**Criterio de dominio:** 7 de 8 posiciones nuevas, con ambos colores y al menos dos peones frenados.

<a id="posicion-inicial"></a>

### La posición inicial

**Objetivo:** Acomoda todas las piezas para empezar una partida.

**Prerrequisitos:** [El peón](#peon)

**Términos nuevos:**

- **posición inicial**: Lugar de cada pieza al empezar la partida.

**Explicación:**

1. Cada bando empieza con 16 piezas: un rey, una dama, dos torres, dos alfiles, dos caballos y ocho peones.
2. En la primera fila, de la orilla al centro: torre, caballo y alfil. En medio van la dama y el rey.
3. La dama va en la casilla de su color: la blanca en clara, d1; la negra en oscura, d8.
4. Los peones ocupan la fila de enfrente.

**Ejemplos verificados:**

- Al empezar solo se pueden mover los peones y los caballos, que saltan.
  `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`

**Errores típicos:**

- Colocar la dama donde va el rey y el rey donde va la dama. (regla)
- Girar el tablero y dejar una casilla oscura abajo a la derecha. (regla; repasar: [El tablero y sus coordenadas](#tablero))

**Ejercicios:**

- Colocar las piezas que faltan. (posiciones generadas)
- Encontrar la pieza mal colocada. (posiciones generadas)

**Criterio de dominio:** 4 de 5 tableros nuevos, dos de ellos vistos desde el lado de las negras.

<a id="coronacion"></a>

### La coronación

**Objetivo:** Corona un peón y elige la pieza que conviene.

**Prerrequisitos:** [El peón](#peon)

**Términos nuevos:**

- **coronar**: Cambiar un peón por dama, torre, alfil o caballo cuando llega a la última fila.

**Explicación:**

1. Cuando un peón llega a la última fila, en esa misma jugada se convierte en dama, torre, alfil o caballo.
2. Casi siempre se elige dama porque alcanza más casillas.
3. Puedes tener dos o más damas: no importa si la original sigue en el tablero.

**Ejemplos verificados:**

- El peón avanza a e8 y se convierte en la pieza que elijas.
  `8/4P3/7k/8/8/8/8/K7 w - - 0 1`
- También puede coronar al capturar en d8.
  `3rk3/2P5/8/8/8/8/8/K7 w - - 0 1`

**Errores típicos:**

- Creer que solo puede haber una dama por bando. (regla)
- Olvidar que también se corona al capturar. (candidata omitida; repasar: [El peón](#peon))

**Ejercicios:**

- Coronar en el menor número de jugadas. (posiciones generadas)
- Coronar cuando el camino recto está cerrado. (posiciones generadas)

**Criterio de dominio:** 4 de 5 posiciones nuevas, al menos dos coronando con captura.

<a id="jaque"></a>

### El jaque

**Objetivo:** Reconoce un jaque y encuentra todas las formas de salir de él.

**Prerrequisitos:** [La coronación](#coronacion)

**Términos nuevos:**

- **jaque**: El rey está atacado y hay que resolverlo de inmediato.
- **jugada legal**: Jugada permitida por las reglas. Dejar a tu propio rey atacado es ilegal.
- **interponer**: Poner una pieza en medio para cortar un ataque.

**Explicación:**

1. Hay jaque cuando una pieza ataca al rey rival.
2. Si tu rey está en jaque, debes salir en esa jugada. Hay tres formas: mover el rey, capturar la pieza que ataca o interponer una pieza.
3. El rey no puede ir a una casilla atacada. Tampoco puedes mover otra pieza si eso deja a tu rey atacado: es ilegal.
4. Un jaque de caballo no se puede cortar, porque el caballo salta.

**Ejemplos verificados:**

- La torre da jaque. Las negras pueden mover el rey a d7, capturar en e1 o interponer el alfil en e7.
  `4k3/8/8/8/1b6/8/8/K3R3 b - - 0 1`

**Errores típicos:**

- Ignorar el jaque y hacer otra jugada. (amenaza no vista)
- Mover el rey sobre la misma línea de ataque. (regla)
- Pensar solo en mover el rey y no ver una captura. (candidata omitida; repasar: [Capturar](#captura))

**Ejercicios:**

- Decir si hay jaque y tocar la pieza que ataca. (posiciones generadas)
- Encontrar todas las salidas y clasificarlas: mover, capturar o interponer. (posiciones generadas)
- Guerra de peones: solo reyes y peones, desde las filas 3 y 6. Gana quien corone primero. (mini-partida)

**Criterio de dominio:** 7 de 8 posiciones nuevas con las tres formas de salir representadas.

<a id="jaque-mate"></a>

### El jaque mate

**Objetivo:** Decide si una posición es jaque mate o todavía hay salida.

**Prerrequisitos:** [El jaque](#jaque)

**Términos nuevos:**

- **jaque mate**: Jaque del que no se puede salir. Termina la partida y gana quien lo da.

**Explicación:**

1. Si el rey está en jaque y no existe ninguna jugada legal, es jaque mate: la partida termina.
2. Para comprobarlo, revisa en orden: ¿puede moverse el rey?, ¿se puede capturar la pieza que ataca?, ¿se puede interponer algo?
3. El rey nunca se captura. La partida acaba antes.

**Ejemplos verificados:**

- Es mate: la torre domina la última fila y los peones propios encierran al rey.
  `R5k1/5ppp/8/8/8/8/8/K7 b - - 0 1`
- No es mate: con el peón en h6, el rey sale por h7.
  `R5k1/5pp1/7p/8/8/8/8/K7 b - - 0 1`

**Errores típicos:**

- Llamar mate a un jaque con salida. (cálculo incompleto; repasar: [El jaque](#jaque))
- No ver que la pieza que da jaque se puede capturar. (candidata omitida; repasar: [Capturar](#captura))

**Ejercicios:**

- Clasificar: jaque, jaque mate o ninguno. Si hay salida, mostrarla. (posiciones generadas)
- Comparar dos posiciones casi iguales y explicar por qué solo una es mate. (contenido propio; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 8 de 9 posiciones nuevas, mitad mate y mitad jaque con una sola salida.

<a id="ahogado"></a>

### El rey ahogado

**Objetivo:** Distingue ahogado de jaque mate y evita ahogar cuando vas ganando.

**Prerrequisitos:** [El jaque mate](#jaque-mate)

**Términos nuevos:**

- **tablas**: Empate.
- **ahogado**: Quien tiene el turno no está en jaque, pero no tiene jugadas legales. Es empate.

**Explicación:**

1. Si a un jugador le toca, no está en jaque y no tiene ninguna jugada legal, la partida es tablas. Eso es ahogado.
2. La diferencia con el mate es el jaque: con jaque, pierde; sin jaque, empata.
3. Antes de encerrar al rey rival, comprueba que le quede alguna jugada o que le estés dando jaque mate.

**Ejemplos verificados:**

- El rey negro no está en jaque y no puede moverse. Las blancas tenían una dama de más y aun así son tablas.
  `k7/2Q5/8/8/8/8/8/K7 b - - 0 1`

**Errores típicos:**

- Confundir ahogado con mate. (regla; repasar: [El jaque mate](#jaque-mate))
- Quitarle al rey su última casilla sin dar jaque. (cálculo incompleto)

**Ejercicios:**

- Clasificar: mate, ahogado o la partida sigue. (posiciones generadas)
- Elegir entre dos jugadas de dama la que no ahoga. (posiciones generadas)

**Criterio de dominio:** 7 de 8 posiciones nuevas con los tres casos mezclados.

<a id="enroque"></a>

### El enroque

**Objetivo:** Enroca hacia ambos lados y explica cuándo no se permite.

**Prerrequisitos:** [El jaque](#jaque), [La posición inicial](#posicion-inicial)

**Términos nuevos:**

- **enroque**: Jugada especial que mueve el rey dos casillas hacia una torre y pasa la torre al otro lado.

**Explicación:**

1. El rey se mueve dos casillas hacia una torre y esa torre salta al otro lado del rey. Es una sola jugada.
2. Condiciones: ni el rey ni esa torre se han movido, y no hay piezas entre ellos.
3. El rey no puede estar en jaque, pasar por una casilla atacada ni terminar en una.
4. Sirve para llevar al rey a una orilla más protegida y acercar la torre al centro.

**Ejemplos verificados:**

- Las blancas pueden enrocar hacia ambos lados.
  `4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1`
- El alfil de a6 ataca f1, por donde pasaría el rey. Hacia ese lado no se puede; hacia el otro sí.
  `4k3/8/b7/8/8/8/8/R3K2R w KQ - 0 1`

**Errores típicos:**

- Enrocar para salir de un jaque. (regla; repasar: [El jaque](#jaque))
- Creer que tampoco se puede si solo la torre está atacada. (regla)
- Enrocar después de haber movido el rey y regresado. (regla)

**Ejercicios:**

- Enrocar cuando se pueda. (posiciones generadas)
- Elegir la razón por la que un enroque no se permite. (posiciones generadas)

**Criterio de dominio:** 7 de 8 posiciones nuevas, cada condición al menos una vez.

<a id="al-paso"></a>

### La captura al paso

**Objetivo:** Reconoce el único momento en que se puede capturar al paso.

**Prerrequisitos:** [El jaque](#jaque), [La posición inicial](#posicion-inicial)

**Términos nuevos:**

- **captura al paso**: Capturar un peón que acaba de avanzar dos casillas como si hubiera avanzado una.

**Explicación:**

1. Si un peón rival avanza dos casillas y queda justo al lado de tu peón, puedes capturarlo como si hubiera avanzado solo una.
2. Tu peón cae en la casilla que el otro saltó, no donde quedó.
3. Solo se permite en la jugada inmediata siguiente. Después se pierde el derecho.

**Ejemplos verificados:**

- El peón negro acaba de jugar de d7 a d5. El de e5 puede capturarlo al paso y termina en d6.
  `7k/8/8/3pP3/8/8/8/K7 w - d6 0 1`
- Mismas piezas, pero el avance no fue en la jugada anterior: ya no se puede.
  `7k/8/8/3pP3/8/8/8/K7 w - - 0 1`

**Errores típicos:**

- Intentarlo una jugada tarde. (regla)
- Hacerlo cuando el peón avanzó una sola casilla. (regla; repasar: [El peón](#peon))
- Intentarlo con otra pieza que no es peón. (regla)

**Ejercicios:**

- Ver la última jugada del rival y decidir si se puede capturar al paso. (posiciones generadas)
- Hacer la captura y señalar qué peón sale del tablero. (posiciones generadas)

**Criterio de dominio:** 6 de 7 posiciones nuevas, la mitad con captura no permitida.

<a id="otras-tablas"></a>

### Otras formas de empatar

**Objetivo:** Reconoce tablas por repetición, por material insuficiente, por 50 jugadas y por acuerdo.

**Prerrequisitos:** [El rey ahogado](#ahogado), [La posición inicial](#posicion-inicial)

**Términos nuevos:**

- **repetición**: La misma posición aparece tres veces con el mismo turno y los mismos derechos.
- **material insuficiente**: A los bandos no les quedan piezas para dar mate.
- **regla de las 50 jugadas**: Empate si pasan 50 jugadas de cada bando sin capturas ni avances de peón.

**Explicación:**

1. Repetición: la misma posición aparece tres veces, con el mismo turno. Quien la reclama obtiene tablas.
2. Material insuficiente: por ejemplo, rey contra rey, o rey y caballo contra rey. Nadie puede dar mate.
3. Regla de las 50 jugadas: 50 jugadas de cada bando sin capturar ni mover peones.
4. Acuerdo: un jugador ofrece tablas y el otro acepta.
5. En esta aplicación las tres primeras se detectan solas y la partida termina.

**Ejemplos verificados:**

- Rey y caballo contra rey: tablas por material insuficiente.
  `7k/8/8/8/8/8/8/KN6 w - - 0 1`
- Los caballos salen y regresan dos veces: la posición inicial aparece por tercera vez.
  `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`

**Errores típicos:**

- Repetir jugadas sin querer cuando vas ganando. (mala evaluación)
- Creer que dos veces ya es empate. (regla)

**Ejercicios:**

- Clasificar el final de una partida: mate, ahogado, repetición, material insuficiente o sigue. (posiciones generadas)
- Evitar una repetición cuando vas ganando. (contenido propio)

**Criterio de dominio:** 6 de 7 casos nuevos.

<a id="notacion"></a>

### Leer y anotar jugadas

**Objetivo:** Reproduce en el tablero una jugada escrita y escribe una jugada vista.

**Prerrequisitos:** [El jaque mate](#jaque-mate), [La coronación](#coronacion), [El enroque](#enroque), [La captura al paso](#al-paso)

**Términos nuevos:**

- **notación**: Forma corta de escribir jugadas: letra de la pieza y casilla de llegada.

**Explicación:**

1. Cada pieza tiene una letra: R rey, D dama, T torre, A alfil, C caballo. El peón no lleva letra.
2. Se escribe la letra y la casilla de llegada: Cf3. Con captura se añade x: Txd5.
3. Signos: + es jaque, # es jaque mate, O-O y O-O-O son los enroques, e8=D es coronar dama.
4. Si dos piezas iguales pueden llegar, se agrega la columna o la fila de salida: Tad1.
5. En inglés cambian las letras: K, Q, R, B y N. Puedes elegir en los ajustes.

**Ejemplos verificados:**

- El caballo de g1 va a f3: se escribe Cf3. El peón de e2 va a e4: se escribe e4.
  `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`
- Las dos torres llegan a d1. Para la de a1 se escribe Tad1.
  `8/7k/8/8/8/8/7K/R4R2 w - - 0 1`
- La torre va a e8 y da mate: Te8#.
  `6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1`

**Errores típicos:**

- Buscar una letra para el peón. (regla)
- Leer la casilla de llegada como la de salida. (regla)
- Confundir R de rey en español con R de rook en inglés. (regla)

**Ejercicios:**

- Hacer en el tablero la jugada escrita. (posiciones generadas)
- Elegir cómo se escribe la jugada mostrada. (posiciones generadas)

**Criterio de dominio:** 8 de 10 jugadas nuevas, con captura, jaque, enroque y coronación.

<a id="primera-partida"></a>

### Una partida completa

**Objetivo:** Juega una partida de principio a fin con jugadas legales y reconoce cómo terminó.

**Prerrequisitos:** [Otras formas de empatar](#otras-tablas), [Leer y anotar jugadas](#notacion)

**Términos nuevos:**

- **partida**: Una partida termina por mate, por tablas o porque alguien abandona.

**Explicación:**

1. Gana quien da jaque mate. También se gana si el rival decide abandonar.
2. En cada turno: mira qué hizo el rival, revisa si estás en jaque y luego elige.
3. Todavía no se trata de jugar bien, sino de jugar completo.

**Ejemplos verificados:**

- Una partida cortísima: 1. e4 e5 2. Dh5 Re7 3. Dxe5#. El rey negro se acercó al peligro.
  `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`

**Errores típicos:**

- No mirar la jugada del rival antes de mover. (amenaza no vista)
- Creer que ganas por tener más piezas al final. (regla; repasar: [El jaque mate](#jaque-mate))

**Ejercicios:**

- Dama contra peones: captura todos antes de que uno corone. (mini-partida)
- Partida contra el nivel más bajo de Stockfish, con destinos legales visibles. (partida completa)
- Decir cómo terminó una partida mostrada. (contenido propio)

**Criterio de dominio:** Una partida terminada, con cualquier resultado, y su final identificado correctamente.

## Etapa 2. Seguridad de piezas

```mermaid
graph TD
  primera_partida(["Etapa 1: Una partida completa"])
  valor["Cuánto vale cada pieza"]
  defendida["Piezas atacadas, defendidas y colgadas"]
  capturar_gratis["Capturar lo que está colgado"]
  casilla_segura["¿Es segura la casilla?"]
  salvar_pieza["Salvar una pieza atacada"]
  intercambios["Intercambios"]
  contar["Contar atacantes y defensores"]
  amenaza["¿Qué quiere mi rival?"]
  evaluar_basico["Evaluar: ¿quién está mejor?"]
  rutina["El método: pensar antes de mover"]
  primera_partida --> valor
  valor --> defendida
  defendida --> capturar_gratis
  defendida --> casilla_segura
  capturar_gratis --> salvar_pieza
  casilla_segura --> salvar_pieza
  capturar_gratis --> intercambios
  intercambios --> contar
  capturar_gratis --> amenaza
  intercambios --> amenaza
  amenaza --> evaluar_basico
  contar --> evaluar_basico
  salvar_pieza --> rutina
  evaluar_basico --> rutina
```

<a id="valor"></a>

### Cuánto vale cada pieza

**Objetivo:** Compara dos grupos de piezas y elige la captura que gana más.

**Prerrequisitos:** [Una partida completa](#primera-partida)

**Pasos del método que entrena:** evaluar

**Términos nuevos:**

- **material**: Suma aproximada del valor de las piezas: peón 1, caballo 3, alfil 3, torre 5, dama 9.

**Explicación:**

1. Valores de referencia: peón 1, caballo 3, alfil 3, torre 5 y dama 9. El rey no tiene precio: si cae, se acaba la partida.
2. Material es la suma de lo que tiene cada bando. Los puntos no deciden quién gana, solo ayudan a comparar.
3. Son una guía. Una pieza encerrada puede servir menos que otra más barata.

**Ejemplos verificados:**

- El caballo puede capturar la torre o el caballo. Conviene la torre: vale 5 contra 3.
  `6k1/5ppp/8/3r1n2/8/4N3/5PPP/6K1 w - - 0 1`

**Errores típicos:**

- Contar cuántas piezas hay en vez de cuánto valen. (mala evaluación)
- Tomar la primera captura que aparece. (candidata omitida; repasar: [Capturar](#captura))

**Ejercicios:**

- Decir qué bando tiene más material y por cuánto. (posiciones generadas)
- Elegir la captura que gana más. (posiciones generadas; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 8 posiciones nuevas.

<a id="defendida"></a>

### Piezas atacadas, defendidas y colgadas

**Objetivo:** Clasifica cualquier pieza: sin ataque, atacada y defendida, o colgada.

**Prerrequisitos:** [Cuánto vale cada pieza](#valor)

**Pasos del método que entrena:** observar

**Términos nuevos:**

- **defender**: Una pieza está defendida si, cuando la capturan, puedes capturar de vuelta en esa casilla.
- **colgada**: Pieza atacada que nadie defiende. El rival puede llevársela gratis.

**Explicación:**

1. Una pieza defiende a otra si podría capturar en su casilla después de que la tomen.
2. Una pieza atacada y sin defensa está colgada.
3. Atacada no siempre significa en peligro, y defendida no siempre significa a salvo. Primero aprende a ver ambas cosas.

**Ejemplos verificados:**

- El peón de d5 está colgado: lo ataca el caballo y nada lo defiende.
  `7k/8/8/3p4/8/2N5/8/K7 w - - 0 1`
- Con otro peón en e6, el de d5 está atacado y defendido.
  `7k/8/4p3/3p4/8/2N5/8/K7 w - - 0 1`

**Errores típicos:**

- No ver a un atacante que está lejos. (amenaza no vista; repasar: [Capturar](#captura))
- Creer que un peón defiende la casilla que tiene enfrente. (regla; repasar: [El peón](#peon))

**Ejercicios:**

- Tocar todas las piezas colgadas de ambos bandos. (posiciones generadas)
- Defender una pieza con la jugada correcta. (posiciones generadas; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 8 posiciones nuevas con al menos seis piezas en el tablero.

<a id="capturar-gratis"></a>

### Capturar lo que está colgado

**Objetivo:** Encuentra y captura material gratis en una posición de partida.

**Prerrequisitos:** [Piezas atacadas, defendidas y colgadas](#defendida)

**Pasos del método que entrena:** observar, candidatas

**Términos nuevos:**

- **recapturar**: Capturar de vuelta en la misma casilla, justo después de una captura del rival.

**Explicación:**

1. En cada turno, recorre las piezas del rival y pregunta: ¿quién la ataca?, ¿quién la defiende?
2. Si algo está colgado, comprueba qué puede hacer el rival después de tu captura.
3. Si hay dos piezas colgadas, empieza por comparar su valor.

**Ejemplos verificados:**

- El alfil de d5 no tiene defensa. El caballo de c3 lo captura gratis.
  `r3k2r/ppp2ppp/2n5/3b4/8/2N2N2/PPP2PPP/R3K2R w KQkq - 0 1`

**Errores típicos:**

- Mirar solo la zona donde se jugó la última jugada. (candidata omitida; repasar: [Piezas atacadas, defendidas y colgadas](#defendida))
- Capturar una pieza que sí tenía defensa. (cálculo incompleto; repasar: [Piezas atacadas, defendidas y colgadas](#defendida))

**Ejercicios:**

- Recorrer las piezas del rival y marcar cada una: colgada o defendida. (posiciones generadas)
- Comparar dos capturas parecidas y explicar cuál es una trampa. (contenido propio; con «¿Por qué jugaste eso?»)
- Encontrar la captura que gana material (posiciones reales con el tema hangingPiece). (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 8 posiciones nuevas, al menos dos con una captura engañosa.

<a id="casilla-segura"></a>

### ¿Es segura la casilla?

**Objetivo:** Antes de mover, comprueba si el rival puede ganar la pieza en su nueva casilla.

**Prerrequisitos:** [Piezas atacadas, defendidas y colgadas](#defendida)

**Pasos del método que entrena:** revisar

**Términos nuevos:**

- **casilla segura**: Casilla donde el rival no gana material al capturar tu pieza.

**Explicación:**

1. Antes de soltar la pieza, mira la casilla de llegada desde el lado del rival.
2. Pregunta: ¿qué pieza rival puede capturar aquí?
3. Los peones son los guardias más fáciles de olvidar: revisa sus dos diagonales.

**Ejemplos verificados:**

- En d4 nadie ataca a la torre. La fila 4 tiene dos casillas vigiladas por el peón de d5: c4 y e4.
  `6k1/5ppp/8/3p4/8/8/3R1PPP/6K1 w - - 0 1`

**Errores típicos:**

- Mirar solo lo que tu pieza va a atacar. (amenaza no vista)
- Olvidar los peones rivales. (amenaza no vista; repasar: [El peón](#peon))

**Ejercicios:**

- Marcar las casillas seguras para una pieza. (posiciones generadas; con «¿Por qué jugaste eso?»)
- Llevar una pieza a su destino sin pisar casillas peligrosas. (posiciones generadas)

**Criterio de dominio:** 7 de 8 posiciones nuevas con cinco tipos de pieza distintos.

<a id="salvar-pieza"></a>

### Salvar una pieza atacada

**Objetivo:** Encuentra las formas de salvar una pieza y elige la mejor.

**Prerrequisitos:** [Capturar lo que está colgado](#capturar-gratis), [¿Es segura la casilla?](#casilla-segura)

**Pasos del método que entrena:** candidatas, decidir

**Explicación:**

1. Hay cuatro respuestas básicas: moverla a una casilla segura, defenderla, capturar al atacante o interponer algo.
2. Defender no basta si el atacante vale menos. Si un peón ataca tu caballo, defenderlo todavía pierde material.
3. Compara las respuestas antes de elegir. La primera que ves no siempre es la mejor.

**Ejemplos verificados:**

- El peón de b4 ataca al caballo. Aunque b2 lo defiende, perdería 3 puntos por 1. En d5 está seguro.
  `4k3/p4ppp/8/8/1p6/2N5/PPP2PPP/4K3 w - - 0 1`

**Errores típicos:**

- Defender cuando el atacante vale menos. (mala evaluación; repasar: [Cuánto vale cada pieza](#valor))
- Mover la pieza a otra casilla atacada. (cálculo incompleto; repasar: [¿Es segura la casilla?](#casilla-segura))
- No considerar capturar al atacante. (candidata omitida; repasar: [Capturar](#captura))

**Ejercicios:**

- Clasificar cada respuesta posible: mover, defender, capturar o interponer. (posiciones generadas)
- Salvar la pieza en una posición real. (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 8 posiciones nuevas con las cuatro respuestas representadas.

<a id="intercambios"></a>

### Intercambios

**Objetivo:** Calcula si una captura con recaptura gana, pierde o iguala material.

**Prerrequisitos:** [Capturar lo que está colgado](#capturar-gratis)

**Pasos del método que entrena:** calcular

**Términos nuevos:**

- **intercambio**: Captura seguida de recaptura. Se compara lo que gana cada bando.

**Explicación:**

1. En un intercambio tú capturas y el rival recaptura. Resta: lo que ganas menos lo que pierdes.
2. Capturar con la pieza menos valiosa suele costar menos.
3. Cambiar pieza por pieza del mismo valor es igual en material. Si te conviene depende de la posición, y lo verás más adelante.

**Ejemplos verificados:**

- Torre por caballo: ganas 3 y pierdes 5. Resultado: 2 puntos menos.
  `6k1/5ppp/3p4/4n3/8/8/4RPPP/6K1 w - - 0 1`
- Caballo por torre: ganas 5 y pierdes 3. Resultado: 2 puntos más.
  `2b3k1/3r1ppp/8/4N3/8/8/5PPP/6K1 w - - 0 1`

**Errores típicos:**

- Detener la cuenta antes de la recaptura. (cálculo incompleto)
- Rechazar toda captura de una pieza defendida. (mala evaluación; repasar: [Cuánto vale cada pieza](#valor))

**Ejercicios:**

- Decir el resultado en puntos de un intercambio. (posiciones generadas)
- Elegir con cuál de dos piezas capturar. (posiciones generadas; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 8 posiciones nuevas.

<a id="contar"></a>

### Contar atacantes y defensores

**Objetivo:** Decide si conviene capturar en una casilla donde se cruzan varias piezas.

**Prerrequisitos:** [Intercambios](#intercambios)

**Pasos del método que entrena:** calcular, decidir

**Explicación:**

1. Cuenta cuántas piezas atacan la casilla y cuántas la defienden.
2. Si atacas más veces de las que se defiende, la captura puede funcionar. Falta revisar el valor.
3. Imagina la secuencia completa, de la pieza menos valiosa a la más valiosa, y suma en cada paso. Cualquiera puede detenerse cuando le convenga.

**Ejemplos verificados:**

- Dos atacantes contra un defensor en d5: tras las tres capturas, las blancas ganan un peón.
  `6k1/5ppp/5n2/3p4/8/2N5/5PPP/3R2K1 w - - 0 1`
- Con un segundo defensor en e6, la misma secuencia termina mal: 4 puntos menos.
  `6k1/5ppp/4pn2/3p4/8/2N5/5PPP/3R2K1 w - - 0 1`

**Errores típicos:**

- Contar piezas sin fijarse en su valor. (mala evaluación; repasar: [Cuánto vale cada pieza](#valor))
- Olvidar a un defensor. (cálculo incompleto; repasar: [Piezas atacadas, defendidas y colgadas](#defendida))

**Ejercicios:**

- Contar atacantes y defensores de una casilla. (posiciones generadas)
- Decidir: capturar o no, y mostrar la secuencia. (posiciones generadas; con «¿Por qué jugaste eso?»)
- Caballos y peones: gana quien logre 3 puntos de ventaja. (mini-partida)

**Criterio de dominio:** 7 de 8 posiciones nuevas, la mitad en las que no conviene capturar.

<a id="amenaza"></a>

### ¿Qué quiere mi rival?

**Objetivo:** Después de cada jugada rival, nombra su amenaza más seria.

**Prerrequisitos:** [Capturar lo que está colgado](#capturar-gratis), [Intercambios](#intercambios)

**Pasos del método que entrena:** observar

**Términos nuevos:**

- **amenaza**: Lo que el rival haría si pudiera jugar dos veces seguidas.

**Explicación:**

1. Truco: imagina que tú no juegas y al rival le toca otra vez. ¿Qué haría?
2. Busca en orden: jaque mate, capturas de piezas colgadas y ataques a piezas más valiosas.
3. Una amenaza no siempre obliga a defender, pero siempre hay que verla.

**Ejemplos verificados:**

- La dama de f6 y el alfil de c5 apuntan a f2. Si las blancas se distraen, la dama captura en f2 y es mate.
  `rnb1k1nr/pppp1ppp/5q2/2b1p3/4P3/P1N5/1PPP1PPP/R1BQKBNR w KQkq - 1 4`

**Errores típicos:**

- Pensar solo en el plan propio. (amenaza no vista)
- Ver la pieza que se movió, pero no la que quedó con el camino libre detrás. (amenaza no vista; repasar: [Piezas atacadas, defendidas y colgadas](#defendida))

**Ejercicios:**

- Señalar la jugada que el rival amenaza. (base de Lichess)
- Elegir la respuesta que resuelve la amenaza. (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 8 posiciones nuevas, al menos una sin amenaza real.

<a id="evaluar-basico"></a>

### Evaluar: ¿quién está mejor?

**Objetivo:** Da un veredicto de la posición y lo justifica con material, rey y piezas colgadas.

**Prerrequisitos:** [¿Qué quiere mi rival?](#amenaza), [Contar atacantes y defensores](#contar)

**Pasos del método que entrena:** evaluar

**Términos nuevos:**

- **evaluar**: Decir quién está mejor, por cuánto y por qué.

**Explicación:**

1. Evaluar es responder tres preguntas: quién está mejor, por cuánto y por qué.
2. Por ahora usa tres señales, en este orden: ¿algún rey corre peligro inmediato?, ¿hay algo colgado?, ¿quién tiene más material?
3. El orden importa: un mate en camino vale más que cualquier cantidad de puntos.
4. Primero escribe tu veredicto y después compáralo con Stockfish. Así entrenas tu juicio, no tu memoria.

**Ejemplos verificados:**

- Reyes tranquilos, nada colgado y una torre de más: las blancas están claramente mejor.
  `6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1`
- Las blancas tienen un caballo de más, pero juegan las negras y dan mate en d1. El rey manda sobre el material.
  `3r2k1/5ppp/8/8/N7/8/R4PPP/6K1 b - - 0 1`

**Errores típicos:**

- Contar puntos y no mirar al rey. (mala evaluación; repasar: [¿Qué quiere mi rival?](#amenaza))
- Evaluar sin fijarse a quién le toca. (mala evaluación; repasar: [Dos bandos, un turno a la vez](#bandos))

**Ejercicios:**

- Decir qué señal decide la posición: un rey en peligro, algo que se gana capturando o el material. (contenido propio)
- Dar un veredicto en cinco grados y elegir la razón principal. Se compara con Stockfish. (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 8 veredictos nuevos a un grado o menos de Stockfish y con la razón correcta.

<a id="rutina"></a>

### El método: pensar antes de mover

**Objetivo:** Aplica el método completo y evita jugadas que pierden material o permiten mate.

**Prerrequisitos:** [Salvar una pieza atacada](#salvar-pieza), [Evaluar: ¿quién está mejor?](#evaluar-basico)

**Pasos del método que entrena:** observar, evaluar, candidatas, calcular, decidir, revisar

**Términos nuevos:**

- **jugada candidata**: Jugada que vale la pena analizar antes de decidir.

**Explicación:**

1. Observa: ¿qué cambió y qué amenaza el rival?
2. Evalúa: ¿quién está mejor y por qué?
3. Elige dos o tres candidatas. Busca primero jaques, capturas y amenazas, tuyas y del rival.
4. Calcula cada una: ¿cuál es la respuesta más molesta del rival?
5. Decide comparando cómo queda la posición al final de cada una.
6. Revisa antes de soltar la pieza: ¿dejo algo colgado?, ¿permito un mate?
7. Al principio es lento y está bien. Con práctica, varios pasos se vuelven automáticos.

**Ejemplos verificados:**

- El peón de a3 está colgado. Pero si la torre lo captura, deja la primera fila y las negras dan mate en d1. La revisión final lo detecta.
  `3r2k1/5ppp/8/8/8/p7/5PPP/R5K1 w - - 0 1`

**Errores típicos:**

- Enamorarse de la primera jugada y no buscar otra. (candidata omitida)
- Suponer que el rival responderá lo que te conviene. (cálculo incompleto; repasar: [¿Qué quiere mi rival?](#amenaza))
- Olvidar lo que hacía la pieza en su casilla anterior. (amenaza no vista; repasar: [Piezas atacadas, defendidas y colgadas](#defendida))

**Ejercicios:**

- Registrar candidatas, respuesta esperada y razón. La aplicación compara cada paso con el análisis. (base de Lichess; con «¿Por qué jugaste eso?»)
- Partida completa con una pausa en tres momentos, en la que se anota la respuesta esperada del rival. (partida completa; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 9 posiciones nuevas con jugada correcta, y la respuesta principal del rival prevista en al menos seis.

## Etapa 3. Mates básicos

```mermaid
graph TD
  rutina(["Etapa 2: El método: pensar antes de mover"])
  mate_en_uno["Mate en una jugada"]
  mate_apoyado["La dama con apoyo"]
  mate_pasillo["El mate del pasillo"]
  escalera["La escalera con dos torres"]
  mate_dama["Rey y dama contra rey"]
  mate_torre["Rey y torre contra rey"]
  mate_en_dos["Mate en dos: calcular una línea forzada"]
  defender_mate["Defenderse de un mate"]
  mates_tempranos["Mates en las primeras jugadas"]
  rutina --> mate_en_uno
  mate_en_uno --> mate_apoyado
  mate_en_uno --> mate_pasillo
  mate_pasillo --> escalera
  mate_apoyado --> mate_dama
  escalera --> mate_dama
  mate_dama --> mate_torre
  mate_apoyado --> mate_en_dos
  mate_pasillo --> mate_en_dos
  mate_pasillo --> defender_mate
  mate_apoyado --> defender_mate
  defender_mate --> mates_tempranos
```

<a id="mate-en-uno"></a>

### Mate en una jugada

**Objetivo:** Encuentra el mate en una jugada revisando las casillas de escape del rey.

**Prerrequisitos:** [El método: pensar antes de mover](#rutina)

**Pasos del método que entrena:** observar, candidatas

**Términos nuevos:**

- **casilla de escape**: Casilla a la que el rey puede huir.

**Explicación:**

1. Primero mira al rey rival: ¿qué casillas de escape le quedan?
2. Busca un jaque que además cubra todas esas casillas.
3. Antes de jugar, comprueba que nadie pueda capturar tu pieza ni interponerse.

**Ejemplos verificados:**

- El rey blanco cubre g7 y h7. La torre da jaque en a8 y cubre g8: mate.
  `7k/8/6K1/8/8/8/8/R7 w - - 0 1`

**Errores típicos:**

- Dar jaque sin revisar los escapes. (cálculo incompleto; repasar: [El jaque mate](#jaque-mate))
- Conformarse con ganar material cuando había mate. (candidata omitida)

**Ejercicios:**

- Marcar las casillas de escape del rey antes de buscar el mate. (posiciones generadas)
- Encontrar el mate (tema mateIn1). Se acepta cualquier jugada que dé mate. (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 9 de 10 posiciones nuevas con al menos cuatro tipos de pieza que dan mate.

<a id="mate-apoyado"></a>

### La dama con apoyo

**Objetivo:** Da mate con la dama junto al rey rival, defendida por otra pieza.

**Prerrequisitos:** [Mate en una jugada](#mate-en-uno)

**Términos nuevos:**

- **apoyo**: Pieza que defiende a la que da mate para que el rey no la capture.

**Explicación:**

1. Pegada al rey, la dama le quita casi todas las casillas.
2. El rey podría capturarla. Por eso necesita un apoyo: otra pieza que la defienda.
3. Busca una casilla junto al rey que ya esté atacada por otra pieza tuya.

**Ejemplos verificados:**

- La dama entra en g7 apoyada por el peón de f6: mate.
  `5rk1/5p1p/5PpQ/8/8/8/8/K7 w - - 0 1`
- Sin apoyo, el rey captura la dama.
  `5rk1/5ppp/7Q/8/8/8/8/K7 w - - 0 1`

**Errores típicos:**

- Acercar la dama sin apoyo. (cálculo incompleto; repasar: [¿Es segura la casilla?](#casilla-segura))
- No ver que un alfil o un peón lejano ya da apoyo. (candidata omitida; repasar: [Piezas atacadas, defendidas y colgadas](#defendida))

**Ejercicios:**

- Señalar qué pieza da apoyo a la dama, o decir que ninguna. (posiciones generadas)
- Mate en una con dama apoyada. (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 8 posiciones nuevas con tres tipos de apoyo.

<a id="mate-pasillo"></a>

### El mate del pasillo

**Objetivo:** Reconoce y ejecuta el mate en la última fila.

**Prerrequisitos:** [Mate en una jugada](#mate-en-uno)

**Términos nuevos:**

- **mate del pasillo**: Mate de torre o dama en la última fila, con el rey encerrado por sus propios peones.

**Explicación:**

1. Después de enrocar, los tres peones protegen al rey, pero también lo encierran.
2. Si una torre o una dama entra en la última fila y nadie puede capturarla ni interponerse, es mate.
3. Señal de alerta: ninguna pieza vigila la última fila y ningún peón del rey se ha movido.

**Ejemplos verificados:**

- La torre entra en e8: mate.
  `6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1`
- Con una torre negra en b8, la entrada en e8 solo pierde la torre.
  `1r4k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1`

**Errores típicos:**

- No revisar qué pieza defiende la última fila. (cálculo incompleto; repasar: [Contar atacantes y defensores](#contar))
- Olvidar que tu propio rey también puede estar en un pasillo. (amenaza no vista; repasar: [¿Qué quiere mi rival?](#amenaza))

**Ejercicios:**

- Decidir si el pasillo funciona y explicar qué lo impide. (contenido propio; con «¿Por qué jugaste eso?»)
- Mates en una y en dos con el tema backRankMate. (base de Lichess)

**Criterio de dominio:** 7 de 8 posiciones nuevas, dos en las que el pasillo está defendido y no funciona.

<a id="escalera"></a>

### La escalera con dos torres

**Objetivo:** Da mate con dos torres, o dama y torre, contra el rey solo.

**Prerrequisitos:** [El mate del pasillo](#mate-pasillo)

**Pasos del método que entrena:** calcular

**Términos nuevos:**

- **escalera**: Dos torres que se turnan para quitarle filas al rey hasta la orilla.

**Explicación:**

1. Una torre vigila una fila para que el rey no regrese. La otra da jaque en la siguiente.
2. Se turnan y empujan al rey una fila a la vez hasta la orilla. Ahí es mate.
3. Si el rey se acerca a una torre, muévela por la misma fila hasta el otro lado del tablero.

**Ejemplos verificados:**

- Último escalón: una torre cubre la fila 7 y la otra da mate en g8.
  `3k4/7R/6R1/8/8/8/8/K7 w - - 0 1`
- Aunque el rey esté en el centro, con juego correcto hay mate en 10 jugadas o menos.
  `8/8/8/3k4/8/8/7R/K5R1 w - - 0 1`

**Errores típicos:**

- Mover la torre que hacía de barrera. (cálculo incompleto)
- Dejar que el rey capture una torre. (amenaza no vista; repasar: [¿Es segura la casilla?](#casilla-segura))

**Ejercicios:**

- Completar los últimos dos escalones. (posiciones generadas; con «¿Por qué jugaste eso?»)
- Dar mate completo contra Stockfish. (mini-partida)

**Criterio de dominio:** 3 mates completos desde posiciones nuevas, en 15 jugadas o menos y sin perder piezas.

<a id="mate-dama"></a>

### Rey y dama contra rey

**Objetivo:** Da mate con rey y dama desde cualquier posición, sin ahogar.

**Prerrequisitos:** [La dama con apoyo](#mate-apoyado), [La escalera con dos torres](#escalera)

**Pasos del método que entrena:** calcular, revisar

**Términos nuevos:**

- **la caja**: Zona del tablero donde queda encerrado el rey rival.

**Explicación:**

1. La dama sola no puede dar mate: necesita el apoyo de su rey.
2. Paso 1: con la dama, reduce la caja donde vive el rey rival. No hace falta dar jaque.
3. Paso 2: cuando el rey esté en la orilla y conserve alguna jugada, deja la dama y acerca tu rey.
4. Paso 3: da mate con la dama apoyada.
5. En cada jugada revisa que el rey rival tenga adónde ir, salvo que sea mate.

**Ejemplos verificados:**

- El rey blanco cubre a7 y b7. La dama da mate en d8.
  `k7/8/1K6/8/8/8/8/3Q4 w - - 0 1`
- Cuidado: llevar la dama a c7 ahoga al rey y la partida es tablas.
  `k7/8/8/8/8/8/2Q5/K7 w - - 0 1`
- Aunque el rey esté en el centro, con juego correcto hay mate en 10 jugadas o menos.
  `8/8/8/4k3/8/8/Q7/K7 w - - 0 1`

**Errores típicos:**

- Dar jaques sin reducir la caja. (mala evaluación)
- Ahogar al rey en la esquina. (cálculo incompleto; repasar: [El rey ahogado](#ahogado))
- Olvidar acercar el rey. (concepto faltante; repasar: [La dama con apoyo](#mate-apoyado))

**Ejercicios:**

- Elegir la jugada que reduce la caja sin ahogar. (posiciones generadas; con «¿Por qué jugaste eso?»)
- Dar mate completo contra Stockfish. (mini-partida)

**Criterio de dominio:** 3 mates completos desde posiciones nuevas, en 20 jugadas o menos y sin ahogar.

<a id="mate-torre"></a>

### Rey y torre contra rey

**Objetivo:** Da mate con rey y torre usando la oposición y la jugada de espera.

**Prerrequisitos:** [Rey y dama contra rey](#mate-dama)

**Pasos del método que entrena:** calcular, decidir

**Términos nuevos:**

- **oposición**: Reyes frente a frente con una casilla en medio.
- **jugada de espera**: Jugada que no cambia nada y obliga al rival a moverse.

**Explicación:**

1. La torre forma una caja más grande que la dama, así que el rey participa desde el principio.
2. Cuando los reyes quedan en oposición, un jaque de torre obliga al rey rival a retroceder una fila.
3. Si te toca y la posición ya es buena, haz una jugada de espera con la torre: el rival tendrá que ceder.
4. En la orilla, con los reyes en oposición, el jaque es mate.

**Ejemplos verificados:**

- Reyes en oposición y el negro en la orilla: la torre da mate en h8.
  `3k4/8/3K4/8/8/8/8/7R w - - 0 1`
- Aunque el rey esté en el centro, con juego correcto hay mate en 16 jugadas o menos.
  `8/8/8/4k3/8/8/8/R3K3 w - - 0 1`

**Errores típicos:**

- Dar jaque sin oposición y dejar salir al rey de la caja. (cálculo incompleto; repasar: [Rey y dama contra rey](#mate-dama))
- Dejar la torre junto al rey rival sin defensa. (amenaza no vista; repasar: [¿Es segura la casilla?](#casilla-segura))
- Repetir jugadas sin avanzar hasta llegar a tablas. (mala evaluación; repasar: [Otras formas de empatar](#otras-tablas))

**Ejercicios:**

- Decidir entre jaque, acercar el rey y jugada de espera. (posiciones generadas; con «¿Por qué jugaste eso?»)
- Dar mate completo contra Stockfish. (mini-partida)

**Criterio de dominio:** 3 mates completos desde posiciones nuevas, en 30 jugadas o menos.

<a id="mate-en-dos"></a>

### Mate en dos: calcular una línea forzada

**Objetivo:** Calcula mate en dos y anticipa cada respuesta del rival antes de mover.

**Prerrequisitos:** [La dama con apoyo](#mate-apoyado), [El mate del pasillo](#mate-pasillo)

**Pasos del método que entrena:** candidatas, calcular

**Términos nuevos:**

- **jugada forzada**: Respuesta que el rival tiene que hacer porque no hay otra o las demás son mucho peores.
- **línea**: Secuencia de jugadas imaginada, tuyas y del rival.

**Explicación:**

1. Empieza por los jaques: dejan pocas respuestas y son más fáciles de calcular.
2. Para cada jaque, enumera todas las respuestas legales del rival. No solo la que esperas.
3. Contra cada respuesta debe existir un mate. Si falla una, busca otra primera jugada.
4. Calcula hasta el final sin tocar las piezas y mueve solo cuando veas el mate completo.

**Ejemplos verificados:**

- Primera torre a e8 con jaque. La única respuesta es capturarla; la segunda torre recaptura y es mate.
  `2r3k1/5ppp/8/8/8/8/4R3/K3R3 w - - 0 1`

**Errores típicos:**

- Calcular solo la respuesta que te gusta. (cálculo incompleto)
- Descartar una jugada porque entrega material. (candidata omitida)
- Imaginar una pieza donde ya no está. (cálculo incompleto)

**Ejercicios:**

- Mate en dos (tema mateIn2) registrando la respuesta esperada antes de mover. (base de Lichess; con «¿Por qué jugaste eso?»)
- Enumerar todas las respuestas legales a un jaque. (posiciones generadas)

**Criterio de dominio:** 7 de 9 posiciones nuevas al primer intento: dos de contar respuestas y siete mates en dos, con la respuesta del rival prevista en al menos cinco.

<a id="defender-mate"></a>

### Defenderse de un mate

**Objetivo:** Detecta una amenaza de mate y elige una defensa que funcione.

**Prerrequisitos:** [El mate del pasillo](#mate-pasillo), [La dama con apoyo](#mate-apoyado)

**Pasos del método que entrena:** observar, decidir, revisar

**Explicación:**

1. Pregunta siempre: si el rival jugara otra vez, ¿tendría mate?
2. Defensas: cubrir la casilla de mate, capturar la pieza peligrosa, interponer o darle una casilla de escape al rey.
3. Contra el pasillo, avanzar un peón junto al rey le da aire. Hazlo cuando no debilite algo más urgente.
4. Comprueba la defensa como si fueras el rival: busca de nuevo el mate.

**Ejemplos verificados:**

- Las negras amenazan mate en d1. Avanzar el peón a h3 abre un escape en h2.
  `3r2k1/5ppp/8/8/8/8/R4PPP/6K1 w - - 0 1`

**Errores típicos:**

- Seguir con el plan propio. (amenaza no vista; repasar: [¿Qué quiere mi rival?](#amenaza))
- Elegir una defensa que permite el mismo mate. (cálculo incompleto; repasar: [El método: pensar antes de mover](#rutina))

**Ejercicios:**

- Señalar el mate amenazado y elegir la defensa. (base de Lichess; con «¿Por qué jugaste eso?»)
- Clasificar defensas: cubrir, capturar, interponer o abrir un escape. (contenido propio)

**Criterio de dominio:** 7 de 8 posiciones nuevas con los cuatro tipos de defensa.

<a id="mates-tempranos"></a>

### Mates en las primeras jugadas

**Objetivo:** Reconoce los dos mates tempranos más comunes y se defiende de ambos.

**Prerrequisitos:** [Defenderse de un mate](#defender-mate)

**Pasos del método que entrena:** observar

**Términos nuevos:**

- **mate del pastor**: Mate temprano de dama en f7 (o f2) con apoyo del alfil.
- **mate del loco**: Mate más rápido posible, contra quien abre f y g sin cuidado.

**Explicación:**

1. Al inicio, f2 y f7 son puntos delicados: solo los defiende el rey.
2. El mate del pastor junta dama y alfil contra f7. Se evita defendiendo f7 o cerrándole el paso a la dama.
3. El mate del loco castiga mover los peones f y g al principio: la dama entra en diagonal.
4. No lo busques como plan. Si el rival se defiende, tu dama queda expuesta.

**Ejemplos verificados:**

- La dama captura en f7, apoyada por el alfil de c4: mate del pastor.
  `r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4`
- Una jugada antes, las negras se defienden con el peón a g6, que además ataca a la dama.
  `r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3`
- Mate del loco: 1. f3 e5 2. g4 Dh4#.
  `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`

**Errores típicos:**

- Defender otra cosa y olvidar f7. (amenaza no vista; repasar: [¿Qué quiere mi rival?](#amenaza))
- Atacar la dama sin comprobar si aún hay mate. (cálculo incompleto; repasar: [Defenderse de un mate](#defender-mate))

**Ejercicios:**

- Elegir una defensa contra el mate del pastor. (contenido propio; con «¿Por qué jugaste eso?»)
- Partida en la que la computadora intenta el mate del pastor. (partida completa)

**Criterio de dominio:** 6 de 7: seis posiciones nuevas, con ambos colores, y una partida en la que la computadora intenta el mate.

## Etapa 4. Táctica

```mermaid
graph TD
  rutina(["Etapa 2: El método: pensar antes de mover"])
  contar(["Etapa 2: Contar atacantes y defensores"])
  mate_en_dos(["Etapa 3: Mate en dos: calcular una línea forzada"])
  horquilla["La horquilla"]
  clavada["La clavada"]
  enfilada["La enfilada"]
  descubierto["Ataque descubierto y jaque doble"]
  defensor["Eliminar o desviar al defensor"]
  pieza_atrapada["La pieza atrapada"]
  sacrificio["El sacrificio"]
  combinacion["Combinar temas"]
  rutina --> horquilla
  rutina --> clavada
  clavada --> enfilada
  horquilla --> descubierto
  enfilada --> descubierto
  clavada --> defensor
  contar --> defensor
  rutina --> pieza_atrapada
  mate_en_dos --> sacrificio
  defensor --> sacrificio
  descubierto --> combinacion
  sacrificio --> combinacion
```

| Habilidad | Objetivo | Prerrequisitos | Pasos del método |
| --- | --- | --- | --- |
| <a id="horquilla"></a>La horquilla | Ataca dos piezas con una sola jugada. | [El método: pensar antes de mover](#rutina) | candidatas |
| <a id="clavada"></a>La clavada | Reconoce y aprovecha una pieza que no puede moverse. | [El método: pensar antes de mover](#rutina) |  |
| <a id="enfilada"></a>La enfilada | Ataca una pieza valiosa que descubre a otra al moverse. | [La clavada](#clavada) |  |
| <a id="descubierto"></a>Ataque descubierto y jaque doble | Mueve una pieza para abrir el ataque de otra. | [La horquilla](#horquilla), [La enfilada](#enfilada) |  |
| <a id="defensor"></a>Eliminar o desviar al defensor | Encuentra qué pieza sostiene la defensa y la quita de su puesto. | [La clavada](#clavada), [Contar atacantes y defensores](#contar) |  |
| <a id="pieza-atrapada"></a>La pieza atrapada | Gana una pieza que se quedó sin casillas seguras. | [El método: pensar antes de mover](#rutina) |  |
| <a id="sacrificio"></a>El sacrificio | Entrega material cuando el cálculo demuestra lo que recibes. | [Mate en dos: calcular una línea forzada](#mate-en-dos), [Eliminar o desviar al defensor](#defensor) | calcular |
| <a id="combinacion"></a>Combinar temas | Enlaza dos temas tácticos en una sola secuencia. | [Ataque descubierto y jaque doble](#descubierto), [El sacrificio](#sacrificio) | candidatas, calcular |

## Etapa 5. Cálculo

```mermaid
graph TD
  mate_en_dos(["Etapa 3: Mate en dos: calcular una línea forzada"])
  combinacion(["Etapa 4: Combinar temas"])
  visualizar["Ver el tablero sin mover"]
  candidatas_amplias["Buscar candidatas con método"]
  arbol["El árbol de variantes"]
  cuando_parar["Saber cuándo dejar de calcular"]
  mejor_respuesta["Buscar la mejor respuesta del rival"]
  jugada_intermedia["La jugada intermedia"]
  comparar["Comparar y decidir"]
  mate_en_dos --> visualizar
  combinacion --> candidatas_amplias
  visualizar --> arbol
  candidatas_amplias --> arbol
  arbol --> cuando_parar
  arbol --> mejor_respuesta
  mejor_respuesta --> jugada_intermedia
  cuando_parar --> comparar
  mejor_respuesta --> comparar
```

| Habilidad | Objetivo | Prerrequisitos | Pasos del método |
| --- | --- | --- | --- |
| <a id="visualizar"></a>Ver el tablero sin mover | Describe la posición exacta después de varias jugadas imaginadas. | [Mate en dos: calcular una línea forzada](#mate-en-dos) | calcular |
| <a id="candidatas-amplias"></a>Buscar candidatas con método | Enumera candidatas forzadas y tranquilas antes de profundizar en una. | [Combinar temas](#combinacion) | candidatas |
| <a id="arbol"></a>El árbol de variantes | Ordena el cálculo en ramas y vuelve al inicio sin perderse. | [Ver el tablero sin mover](#visualizar), [Buscar candidatas con método](#candidatas-amplias) | calcular |
| <a id="cuando-parar"></a>Saber cuándo dejar de calcular | Detiene cada variante en una posición tranquila que pueda evaluar. | [El árbol de variantes](#arbol) | calcular, evaluar |
| <a id="mejor-respuesta"></a>Buscar la mejor respuesta del rival | Intenta refutar su propia jugada antes de confiar en ella. | [El árbol de variantes](#arbol) | revisar |
| <a id="jugada-intermedia"></a>La jugada intermedia | Considera una jugada más urgente antes de la recaptura esperada. | [Buscar la mejor respuesta del rival](#mejor-respuesta) | calcular |
| <a id="comparar"></a>Comparar y decidir | Compara las posiciones finales de dos candidatas y elige con una razón. | [Saber cuándo dejar de calcular](#cuando-parar), [Buscar la mejor respuesta del rival](#mejor-respuesta) | evaluar, decidir |

## Etapa 6. Finales

```mermaid
graph TD
  mate_torre(["Etapa 3: Rey y torre contra rey"])
  coronacion(["Etapa 1: La coronación"])
  comparar(["Etapa 5: Comparar y decidir"])
  final_rey_peon["Rey y peón contra rey"]
  regla_cuadrado["La carrera del peón"]
  rey_activo["El rey activo"]
  zugzwang["Zugzwang"]
  finales_torre["Finales de torre esenciales"]
  finales_menores["Finales de alfil y caballo"]
  convertir["Convertir una ventaja"]
  mate_torre --> final_rey_peon
  coronacion --> final_rey_peon
  final_rey_peon --> regla_cuadrado
  final_rey_peon --> rey_activo
  final_rey_peon --> zugzwang
  regla_cuadrado --> finales_torre
  rey_activo --> finales_torre
  rey_activo --> finales_menores
  zugzwang --> finales_menores
  finales_torre --> convertir
  comparar --> convertir
```

| Habilidad | Objetivo | Prerrequisitos | Pasos del método |
| --- | --- | --- | --- |
| <a id="final-rey-peon"></a>Rey y peón contra rey | Decide si se gana o se empata y lo demuestra. | [Rey y torre contra rey](#mate-torre), [La coronación](#coronacion) | evaluar, calcular |
| <a id="regla-cuadrado"></a>La carrera del peón | Sabe sin contar jugada por jugada si el rey alcanza un peón pasado. | [Rey y peón contra rey](#final-rey-peon) |  |
| <a id="rey-activo"></a>El rey activo | Usa el rey como pieza de ataque cuando quedan pocas piezas. | [Rey y peón contra rey](#final-rey-peon) | evaluar |
| <a id="zugzwang"></a>Zugzwang | Reconoce cuándo tener el turno es una desventaja. | [Rey y peón contra rey](#final-rey-peon) |  |
| <a id="finales-torre"></a>Finales de torre esenciales | Gana con el puente de Lucena y empata con la defensa de Philidor. | [La carrera del peón](#regla-cuadrado), [El rey activo](#rey-activo) |  |
| <a id="finales-menores"></a>Finales de alfil y caballo | Elige el plan correcto según las piezas y los peones que quedan. | [El rey activo](#rey-activo), [Zugzwang](#zugzwang) |  |
| <a id="convertir"></a>Convertir una ventaja | Simplifica sin riesgo hasta un final ganado. | [Finales de torre esenciales](#finales-torre), [Comparar y decidir](#comparar) | decidir |

## Etapa 7. Principios de apertura

```mermaid
graph TD
  mates_tempranos(["Etapa 3: Mates en las primeras jugadas"])
  rutina(["Etapa 2: El método: pensar antes de mover"])
  combinacion(["Etapa 4: Combinar temas"])
  desarrollo["Desarrollo y tiempo"]
  centro["El centro"]
  seguridad_rey["La seguridad del rey"]
  castigar["Castigar errores de apertura"]
  primer_repertorio["Un primer repertorio"]
  mates_tempranos --> desarrollo
  rutina --> desarrollo
  desarrollo --> centro
  centro --> seguridad_rey
  seguridad_rey --> castigar
  combinacion --> castigar
  castigar --> primer_repertorio
```

| Habilidad | Objetivo | Prerrequisitos | Pasos del método |
| --- | --- | --- | --- |
| <a id="desarrollo"></a>Desarrollo y tiempo | Saca las piezas con propósito sin perder jugadas. | [Mates en las primeras jugadas](#mates-tempranos), [El método: pensar antes de mover](#rutina) | evaluar |
| <a id="centro"></a>El centro | Explica qué bando controla e4, d4, e5 y d5 y cómo disputarlo. | [Desarrollo y tiempo](#desarrollo) | evaluar |
| <a id="seguridad-rey"></a>La seguridad del rey | Decide cuándo y hacia dónde enrocar. | [El centro](#centro) | evaluar, decidir |
| <a id="castigar"></a>Castigar errores de apertura | Encuentra la jugada que aprovecha un desarrollo descuidado. | [La seguridad del rey](#seguridad-rey), [Combinar temas](#combinacion) | candidatas |
| <a id="primer-repertorio"></a>Un primer repertorio | Juega las primeras jugadas por ideas, no de memoria. | [Castigar errores de apertura](#castigar) |  |

## Etapa 8. Estrategia

```mermaid
graph TD
  comparar(["Etapa 5: Comparar y decidir"])
  seguridad_rey(["Etapa 7: La seguridad del rey"])
  rey_activo(["Etapa 6: El rey activo"])
  convertir(["Etapa 6: Convertir una ventaja"])
  evaluar_completo["Evaluar como un jugador fuerte"]
  peor_pieza["Mejorar la peor pieza"]
  columnas_abiertas["Columnas abiertas y séptima fila"]
  casillas_debiles["Casillas débiles"]
  alfil_o_caballo["¿Alfil o caballo?"]
  cambios_estrategicos["Qué intercambiar y qué conservar"]
  prevenir["Prevenir antes de atacar"]
  comparar --> evaluar_completo
  seguridad_rey --> evaluar_completo
  rey_activo --> evaluar_completo
  evaluar_completo --> peor_pieza
  evaluar_completo --> columnas_abiertas
  evaluar_completo --> casillas_debiles
  peor_pieza --> alfil_o_caballo
  alfil_o_caballo --> cambios_estrategicos
  casillas_debiles --> cambios_estrategicos
  convertir --> cambios_estrategicos
  casillas_debiles --> prevenir
  columnas_abiertas --> prevenir
```

| Habilidad | Objetivo | Prerrequisitos | Pasos del método |
| --- | --- | --- | --- |
| <a id="evaluar-completo"></a>Evaluar como un jugador fuerte | Evalúa con cinco factores (rey, material, actividad, peones y espacio) y decide cuál pesa más. | [Comparar y decidir](#comparar), [La seguridad del rey](#seguridad-rey), [El rey activo](#rey-activo) | evaluar |
| <a id="peor-pieza"></a>Mejorar la peor pieza | Identifica su pieza menos útil y le encuentra una ruta. | [Evaluar como un jugador fuerte](#evaluar-completo) | evaluar, candidatas |
| <a id="columnas-abiertas"></a>Columnas abiertas y séptima fila | Coloca las torres donde más trabajan. | [Evaluar como un jugador fuerte](#evaluar-completo) |  |
| <a id="casillas-debiles"></a>Casillas débiles | Detecta una casilla que ningún peón puede defender y la ocupa. | [Evaluar como un jugador fuerte](#evaluar-completo) | observar |
| <a id="alfil-o-caballo"></a>¿Alfil o caballo? | Decide qué pieza conservar según la posición. | [Mejorar la peor pieza](#peor-pieza) | decidir |
| <a id="cambios-estrategicos"></a>Qué intercambiar y qué conservar | Justifica un intercambio por la posición que resulta, no por los puntos. | [¿Alfil o caballo?](#alfil-o-caballo), [Casillas débiles](#casillas-debiles), [Convertir una ventaja](#convertir) | evaluar, decidir |
| <a id="prevenir"></a>Prevenir antes de atacar | Encuentra el plan del rival y lo frena a tiempo. | [Casillas débiles](#casillas-debiles), [Columnas abiertas y séptima fila](#columnas-abiertas) | observar, candidatas |

## Etapa 9. Planes y estructuras de peones

```mermaid
graph TD
  evaluar_completo(["Etapa 8: Evaluar como un jugador fuerte"])
  peor_pieza(["Etapa 8: Mejorar la peor pieza"])
  prevenir(["Etapa 8: Prevenir antes de atacar"])
  combinacion(["Etapa 4: Combinar temas"])
  estructura["Leer una estructura de peones"]
  crear_plan["De la evaluación al plan"]
  rupturas["Rupturas de peones"]
  estructuras_tipicas["Planes por estructura"]
  ataque_rey["Atacar al rey"]
  evaluar_completo --> estructura
  estructura --> crear_plan
  peor_pieza --> crear_plan
  prevenir --> crear_plan
  crear_plan --> rupturas
  rupturas --> estructuras_tipicas
  crear_plan --> ataque_rey
  combinacion --> ataque_rey
```

| Habilidad | Objetivo | Prerrequisitos | Pasos del método |
| --- | --- | --- | --- |
| <a id="estructura"></a>Leer una estructura de peones | Reconoce peones aislados, doblados y retrasados y qué implica cada uno. | [Evaluar como un jugador fuerte](#evaluar-completo) | evaluar |
| <a id="crear-plan"></a>De la evaluación al plan | Convierte la evaluación en un plan de pocas jugadas con un objetivo claro. | [Leer una estructura de peones](#estructura), [Mejorar la peor pieza](#peor-pieza), [Prevenir antes de atacar](#prevenir) | evaluar, decidir |
| <a id="rupturas"></a>Rupturas de peones | Prepara y elige el momento de abrir la posición. | [De la evaluación al plan](#crear-plan) | calcular, decidir |
| <a id="estructuras-tipicas"></a>Planes por estructura | Asocia estructuras frecuentes con los planes de ambos bandos. | [Rupturas de peones](#rupturas) | evaluar |
| <a id="ataque-rey"></a>Atacar al rey | Decide si un ataque está justificado y suma piezas antes de lanzarlo. | [De la evaluación al plan](#crear-plan), [Combinar temas](#combinacion) | evaluar, calcular, decidir |

## Etapa 10. Análisis de partidas

```mermaid
graph TD
  crear_plan(["Etapa 9: De la evaluación al plan"])
  estructuras_tipicas(["Etapa 9: Planes por estructura"])
  analizar_solo["Analizar primero sin computadora"]
  usar_motor["Usar el motor para aprender"]
  patrones_error["Encontrar sus errores repetidos"]
  partidas_modelo["Estudiar partidas modelo"]
  crear_plan --> analizar_solo
  analizar_solo --> usar_motor
  usar_motor --> patrones_error
  usar_motor --> partidas_modelo
  estructuras_tipicas --> partidas_modelo
```

| Habilidad | Objetivo | Prerrequisitos | Pasos del método |
| --- | --- | --- | --- |
| <a id="analizar-solo"></a>Analizar primero sin computadora | Anota qué pensó en cada momento crítico antes de ver a Stockfish. | [De la evaluación al plan](#crear-plan) | revisar |
| <a id="usar-motor"></a>Usar el motor para aprender | Traduce una evaluación numérica a una idea que pueda explicar. | [Analizar primero sin computadora](#analizar-solo) | evaluar, revisar |
| <a id="patrones-error"></a>Encontrar sus errores repetidos | Agrupa sus errores por paso del método y elige qué entrenar. | [Usar el motor para aprender](#usar-motor) | revisar |
| <a id="partidas-modelo"></a>Estudiar partidas modelo | Predice las jugadas de una partida de alto nivel y compara sus razones. | [Usar el motor para aprender](#usar-motor), [Planes por estructura](#estructuras-tipicas) | evaluar, candidatas |

## Etapa 11. Preparación avanzada

```mermaid
graph TD
  partidas_modelo(["Etapa 10: Estudiar partidas modelo"])
  comparar(["Etapa 5: Comparar y decidir"])
  cambios_estrategicos(["Etapa 8: Qué intercambiar y qué conservar"])
  ataque_rey(["Etapa 9: Atacar al rey"])
  prevenir(["Etapa 8: Prevenir antes de atacar"])
  primer_repertorio(["Etapa 7: Un primer repertorio"])
  estructuras_tipicas(["Etapa 9: Planes por estructura"])
  patrones_error(["Etapa 10: Encontrar sus errores repetidos"])
  decidir_incierto["Decidir sin certeza"]
  tiempo_reloj["Administrar el reloj"]
  transformar["Transformar ventajas"]
  compensacion["Compensación e iniciativa"]
  defensa_dificil["Defender posiciones difíciles"]
  repertorio_propio["Repertorio y preparación propia"]
  plan_entrenamiento["Diseñar su propio entrenamiento"]
  partidas_modelo --> decidir_incierto
  comparar --> decidir_incierto
  decidir_incierto --> tiempo_reloj
  decidir_incierto --> transformar
  cambios_estrategicos --> transformar
  transformar --> compensacion
  ataque_rey --> compensacion
  compensacion --> defensa_dificil
  prevenir --> defensa_dificil
  primer_repertorio --> repertorio_propio
  estructuras_tipicas --> repertorio_propio
  patrones_error --> repertorio_propio
  patrones_error --> plan_entrenamiento
  tiempo_reloj --> plan_entrenamiento
```

| Habilidad | Objetivo | Prerrequisitos | Pasos del método |
| --- | --- | --- | --- |
| <a id="decidir-incierto"></a>Decidir sin certeza | Elige con buen criterio cuando no es posible calcularlo todo. | [Estudiar partidas modelo](#partidas-modelo), [Comparar y decidir](#comparar) | decidir |
| <a id="tiempo-reloj"></a>Administrar el reloj | Reserva el cálculo profundo para los momentos críticos. | [Decidir sin certeza](#decidir-incierto) | decidir |
| <a id="transformar"></a>Transformar ventajas | Entrega una ventaja a cambio de otra más duradera. | [Decidir sin certeza](#decidir-incierto), [Qué intercambiar y qué conservar](#cambios-estrategicos) | evaluar, decidir |
| <a id="compensacion"></a>Compensación e iniciativa | Evalúa lo que se recibe a cambio del material. | [Transformar ventajas](#transformar), [Atacar al rey](#ataque-rey) | evaluar |
| <a id="defensa-dificil"></a>Defender posiciones difíciles | Pone el mayor número de obstáculos cuando está peor. | [Compensación e iniciativa](#compensacion), [Prevenir antes de atacar](#prevenir) | candidatas, decidir |
| <a id="repertorio-propio"></a>Repertorio y preparación propia | Construye un repertorio conectado con estructuras que entiende. | [Un primer repertorio](#primer-repertorio), [Planes por estructura](#estructuras-tipicas), [Encontrar sus errores repetidos](#patrones-error) | revisar |
| <a id="plan-entrenamiento"></a>Diseñar su propio entrenamiento | Mantiene un ciclo de juego, análisis y corrección con metas medibles. | [Encontrar sus errores repetidos](#patrones-error), [Administrar el reloj](#tiempo-reloj) | revisar |
