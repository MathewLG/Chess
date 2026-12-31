<!-- Archivo generado con "npm run curriculum:render". No editar a mano: la fuente está en src/curriculum/stages. -->

# Currículo

110 habilidades en 11 etapas. Todas tienen lección, práctica, examen y repaso.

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
| 4. Táctica | 7 |  | 16 | 12 | 1 |  |
| 5. Cálculo |  | 2 | 2 | 5 | 2 | 2 |
| 6. Finales |  | 9 | 2 | 10 | 1 |  |
| 7. Principios de apertura | 1 | 4 | 3 | 2 | 1 |  |
| 8. Estrategia | 2 | 3 | 3 |  | 2 |  |
| 9. Planes y estructuras de peones |  | 6 | 2 | 4 | 3 |  |
| 10. Análisis de partidas |  | 2 | 1 |  |  | 3 |
| 11. Preparación avanzada |  | 2 | 1 | 1 | 5 | 2 |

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
  defender_mate(["Etapa 3: Defenderse de un mate"])
  contar(["Etapa 2: Contar atacantes y defensores"])
  mate_en_dos(["Etapa 3: Mate en dos: calcular una línea forzada"])
  coronacion(["Etapa 1: La coronación"])
  mate_apoyado(["Etapa 3: La dama con apoyo"])
  escalera(["Etapa 3: La escalera con dos torres"])
  horquilla["La horquilla"]
  clavada["La clavada"]
  enfilada["La enfilada"]
  descubierto["Ataque descubierto y jaque doble"]
  defensor["Eliminar o desviar al defensor"]
  pieza_atrapada["La pieza atrapada"]
  sacrificio["El sacrificio"]
  combinacion["Combinar temas"]
  atraccion["La atracción"]
  interferencia["La interferencia"]
  despeje["El despeje"]
  rayos_x["Los rayos X"]
  peon_corona["El peón que corona"]
  mate_coz["El mate de la coz"]
  mate_torre_alfil["Mates de torre y alfil"]
  mate_torre_caballo["Mates de torre y caballo"]
  mate_alfiles["Mates de dos alfiles"]
  mate_dama_figuras["Figuras de mate con la dama"]
  mate_septima["Dos torres en la fila de los peones"]
  rutina --> horquilla
  defender_mate --> horquilla
  rutina --> clavada
  defender_mate --> clavada
  clavada --> enfilada
  horquilla --> descubierto
  enfilada --> descubierto
  clavada --> defensor
  contar --> defensor
  rutina --> pieza_atrapada
  defender_mate --> pieza_atrapada
  mate_en_dos --> sacrificio
  defensor --> sacrificio
  descubierto --> combinacion
  sacrificio --> combinacion
  pieza_atrapada --> combinacion
  sacrificio --> atraccion
  descubierto --> atraccion
  atraccion --> interferencia
  atraccion --> despeje
  sacrificio --> rayos_x
  contar --> rayos_x
  sacrificio --> peon_corona
  coronacion --> peon_corona
  sacrificio --> mate_coz
  descubierto --> mate_coz
  mate_coz --> mate_torre_alfil
  mate_apoyado --> mate_torre_alfil
  mate_torre_alfil --> mate_torre_caballo
  mate_torre_alfil --> mate_alfiles
  mate_coz --> mate_dama_figuras
  mate_apoyado --> mate_dama_figuras
  mate_coz --> mate_septima
  escalera --> mate_septima
```

<a id="horquilla"></a>

### La horquilla

**Objetivo:** Ataca dos piezas con una sola jugada.

**Prerrequisitos:** [El método: pensar antes de mover](#rutina), [Defenderse de un mate](#defender-mate)

**Pasos del método que entrena:** candidatas

**Términos nuevos:**

- **horquilla**: Una sola pieza ataca dos cosas a la vez. El rival salva una y pierde la otra.

**Explicación:**

1. El rival solo tiene una jugada por turno. Si atacas dos cosas, no puede atender las dos.
2. Cuando una de las dos es el rey, está obligado a atenderlo y la otra cae.
3. El caballo es el que más horquillas hace: ataca sin que lo ataquen de vuelta. También las hacen los peones, la dama y hasta el rey.
4. Para encontrarlas, busca piezas sin defensa y reyes expuestos. Después pregunta desde qué casilla se atacan juntos.
5. Antes de jugarla, comprueba que no puedan capturar la pieza que ataca.

**Ejemplos verificados:**

- El caballo va a c7: jaque al rey y ataque a la torre de a8. El rey se mueve y la torre cae.
  `r3k3/8/8/3N4/8/8/5PPP/6K1 w - - 0 1`
- El peón avanza a d4 y ataca al caballo y a la torre. Vale tan poco que cualquiera de los dos es ganancia.
  `6k1/5ppp/8/2n1r3/8/3P3P/5PP1/5RK1 w - - 0 1`

**Errores típicos:**

- Hacer la horquilla en una casilla donde capturan la pieza. (cálculo incompleto; repasar: [¿Es segura la casilla?](#casilla-segura))
- Atacar dos piezas que están defendidas y valen menos. (mala evaluación; repasar: [Contar atacantes y defensores](#contar))
- No mirar los saltos del caballo que dan jaque. (candidata omitida)

**Ejercicios:**

- Encontrar la horquilla y decir qué dos piezas ataca. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar la secuencia completa hasta ganar la pieza. (base de Lichess)

**Criterio de dominio:** 7 de 8 posiciones nuevas al primer intento, con horquillas de caballo, dama y peón.

<a id="clavada"></a>

### La clavada

**Objetivo:** Reconoce y aprovecha una pieza que no puede moverse.

**Prerrequisitos:** [El método: pensar antes de mover](#rutina), [Defenderse de un mate](#defender-mate)

**Pasos del método que entrena:** observar

**Términos nuevos:**

- **clavada**: Una pieza que no puede apartarse porque detrás, en la misma línea, hay algo más valioso.

**Explicación:**

1. Solo clavan las piezas que recorren líneas: alfil, torre y dama.
2. Si detrás está el rey, moverse es ilegal. Si detrás hay una dama o una torre, moverse es legal pero cuesta caro.
3. Una pieza clavada defiende mal: a menudo no puede recapturar. Lo que parecía defendido queda colgado.
4. Contra una pieza clavada, lo mejor suele ser atacarla otra vez, sobre todo con un peón.
5. Cuidado con la clavada contra una dama: la pieza sí puede moverse si al hacerlo gana algo mayor, por ejemplo con mate.

**Ejemplos verificados:**

- El caballo de e5 está clavado contra su rey. El peón avanza a d4, lo ataca y no puede escapar.
  `4k3/8/3p4/4n3/8/3P4/8/4R1K1 w - - 0 1`
- El caballo no tiene ninguna jugada legal: apartarse dejaría a su rey en jaque.
  `4k3/8/3p4/4n3/3P4/8/8/4R1K1 b - - 0 1`
- Aquí detrás del caballo está la dama. Puede moverse, pero el alfil se la lleva.
  `q5k1/5ppp/2n5/8/8/5B2/5PPP/6K1 b - - 0 1`

**Errores típicos:**

- Contar como defensora a una pieza clavada. (cálculo incompleto; repasar: [Contar atacantes y defensores](#contar))
- Capturar enseguida la pieza clavada en vez de atacarla otra vez. (candidata omitida)
- Creer que toda pieza clavada es ilegal de mover. (regla)

**Ejercicios:**

- Señalar la pieza clavada y decir contra quién. (base de Lichess; con «¿Por qué jugaste eso?»)
- Clavar una pieza o aprovechar una ya clavada. (base de Lichess)

**Criterio de dominio:** 7 de 8 posiciones nuevas al primer intento: dos de reconocer y seis de aprovechar.

<a id="enfilada"></a>

### La enfilada

**Objetivo:** Ataca una pieza valiosa que descubre a otra al moverse.

**Prerrequisitos:** [La clavada](#clavada)

**Pasos del método que entrena:** candidatas

**Términos nuevos:**

- **enfilada**: Ataque en línea a una pieza valiosa que, al apartarse, deja sin protección a la de atrás.

**Explicación:**

1. Es la clavada al revés: la pieza más valiosa va delante y tiene que moverse.
2. La más común es un jaque: el rey se aparta y cae lo que estaba detrás.
3. Búscala cuando el rey rival y otra pieza compartan fila, columna o diagonal.
4. La pieza de atrás debe quedar sin defensa o valer más que la tuya.

**Ejemplos verificados:**

- La torre da jaque en e1. El rey se aparta y la torre de e8 queda a su alcance.
  `4r3/8/8/4k3/8/8/8/R5K1 w - - 0 1`

**Errores típicos:**

- Dar el jaque desde una casilla donde capturan la pieza. (cálculo incompleto; repasar: [¿Es segura la casilla?](#casilla-segura))
- No ver que el rey, al moverse, defiende a la de atrás. (cálculo incompleto)

**Ejercicios:**

- Encontrar la enfilada y decir qué cae después. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar la secuencia completa. (base de Lichess)

**Criterio de dominio:** 6 de 7 posiciones nuevas al primer intento, mezcladas con clavadas.

<a id="descubierto"></a>

### Ataque descubierto y jaque doble

**Objetivo:** Mueve una pieza para abrir el ataque de otra.

**Prerrequisitos:** [La horquilla](#horquilla), [La enfilada](#enfilada)

**Pasos del método que entrena:** candidatas

**Términos nuevos:**

- **ataque descubierto**: Una pieza se aparta y deja libre la línea de otra que estaba detrás. Son dos ataques en una jugada.
- **jaque doble**: Dos piezas dan jaque a la vez. El rey tiene que moverse: no se puede capturar ni tapar a las dos.

**Explicación:**

1. Busca una torre, un alfil o una dama tuya que apunte a algo importante, con otra pieza tuya en medio.
2. La pieza de en medio se mueve con libertad. Elige adónde: capturar, amenazar mate o atacar la dama.
3. Si lo que se abre es un jaque, el rival no tiene tiempo de atender la otra amenaza.
4. Contra un jaque doble solo sirve mover al rey. Por eso funciona aunque tus dos piezas estén atacadas.

**Ejemplos verificados:**

- El caballo salta a c3: la torre da jaque y el caballo ataca la dama. El rey se mueve y la dama cae.
  `4k3/8/8/1q6/4N3/8/5PPP/4R1K1 w - - 0 1`
- El caballo de f6 y la torre de e1 dan jaque al mismo tiempo.
  `4k3/8/5N2/8/8/8/5PPP/4R1K1 b - - 0 1`

**Errores típicos:**

- Mover la pieza de en medio a cualquier lado y desperdiciar uno de los dos ataques. (candidata omitida)
- Buscar cómo tapar un jaque doble. (regla; repasar: [El jaque](#jaque))

**Ejercicios:**

- Encontrar la mejor casilla para la pieza que se aparta. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar jaques dobles hasta el final. (base de Lichess)

**Criterio de dominio:** 7 de 8 posiciones nuevas al primer intento: jaques descubiertos, ataques a otra pieza y jaques dobles.

<a id="defensor"></a>

### Eliminar o desviar al defensor

**Objetivo:** Encuentra qué pieza sostiene la defensa y la quita de su puesto.

**Prerrequisitos:** [La clavada](#clavada), [Contar atacantes y defensores](#contar)

**Pasos del método que entrena:** observar, candidatas

**Términos nuevos:**

- **desviación**: Obligar a una pieza a dejar la casilla o la línea que estaba cuidando.

**Explicación:**

1. Cuando algo está defendido, pregunta quién lo defiende. Si es una sola pieza, el blanco es ella.
2. Primera manera: capturar al defensor, aunque sea un intercambio parejo. Lo que cuidaba queda colgado.
3. Segunda manera: desviarlo con una entrega o un jaque que lo obligue a irse.
4. Una pieza con dos tareas está sobrecargada: exígele una y descuidará la otra.

**Ejemplos verificados:**

- El caballo de c6 es el único que defiende al alfil de d4. Lo captura el alfil blanco, recapturan, y la torre se lleva el alfil.
  `6k1/1p3ppp/2n5/8/B2b4/8/5PPP/3R2K1 w - - 0 1`
- El rey es quien defiende a su dama. La torre se entrega en h8: si el rey la captura, deja sola a la dama.
  `5qk1/5pp1/8/8/8/Q5P1/5P2/6KR w - - 0 1`

**Errores típicos:**

- Contar puntos de una captura sin ver qué deja de estar defendido. (mala evaluación; repasar: [Contar atacantes y defensores](#contar))
- Desviar a una pieza que tenía ayuda de otra. (cálculo incompleto; repasar: [Piezas atacadas, defendidas y colgadas](#defendida))

**Ejercicios:**

- Marcar a todos los que defienden una casilla. (base de Lichess)
- Capturar o desviar al defensor y cobrar después. (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 8 posiciones nuevas al primer intento, con las dos maneras.

<a id="pieza-atrapada"></a>

### La pieza atrapada

**Objetivo:** Gana una pieza que se quedó sin casillas seguras.

**Prerrequisitos:** [El método: pensar antes de mover](#rutina), [Defenderse de un mate](#defender-mate)

**Pasos del método que entrena:** observar, candidatas

**Explicación:**

1. Una pieza está perdida si la atacan y todas sus casillas de salida también son malas.
2. Pasa sobre todo con alfiles y caballos en las orillas, y con damas que se metieron a capturar peones.
3. No siempre conviene atacarla primero. A veces la mejor jugada le quita la última salida.
4. Para no caer tú: antes de capturar un peón lejano, comprueba por dónde regresa tu pieza.

**Ejemplos verificados:**

- El alfil captura el peón de a2, las blancas avanzan b3 y le cierran la salida. Después el rey lo captura.
  `6k1/5pp1/4b2p/8/8/8/PPP2PPP/2KR4 b - - 0 1`

**Errores típicos:**

- Atacar la pieza sin fijarse en la casilla por la que escapa. (cálculo incompleto; repasar: [¿Es segura la casilla?](#casilla-segura))
- Capturar un peón lejano sin revisar el regreso. (amenaza no vista; repasar: [¿Qué quiere mi rival?](#amenaza))

**Ejercicios:**

- Señalar qué pieza se quedó sin salida. (base de Lichess)
- Encontrar la jugada que encierra una pieza y decir cuál. (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 6 de 7 posiciones nuevas al primer intento.

<a id="sacrificio"></a>

### El sacrificio

**Objetivo:** Entrega material cuando el cálculo demuestra lo que recibes.

**Prerrequisitos:** [Mate en dos: calcular una línea forzada](#mate-en-dos), [Eliminar o desviar al defensor](#defensor)

**Pasos del método que entrena:** calcular, decidir

**Términos nuevos:**

- **sacrificio**: Entregar material a propósito a cambio de algo mayor: mate, una pieza más valiosa o una posición ganada.

**Explicación:**

1. Un sacrificio no es valentía, es una cuenta. Si no puedes decir qué recibes, no lo hagas.
2. Busca los que obligan: con jaque o con amenaza de mate el rival tiene pocas respuestas y puedes calcularlas todas.
3. Calcula también qué pasa si el rival no acepta la pieza.
4. La mayoría de las entregas posibles son malas. Descartarlas bien vale tanto como encontrar la buena.

**Ejemplos verificados:**

- La dama se entrega en g8. La torre tiene que capturarla y encierra a su propio rey: el caballo da mate en f7.
  `r4r1k/6pp/7N/8/8/1Q6/6PP/7K w - - 0 1`

**Errores típicos:**

- Sacrificar porque se ve peligroso para el rival, sin línea concreta. (cálculo incompleto; repasar: [Mate en dos: calcular una línea forzada](#mate-en-dos))
- Descartar una entrega sin calcularla. (candidata omitida)

**Ejercicios:**

- Decidir si una entrega funciona y por qué. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar el sacrificio completo hasta el mate o la ganancia. (base de Lichess)

**Criterio de dominio:** 7 de 8 posiciones nuevas al primer intento, incluidas entregas que no funcionan.

<a id="combinacion"></a>

### Combinar temas

**Objetivo:** Enlaza dos temas tácticos en una sola secuencia.

**Prerrequisitos:** [Ataque descubierto y jaque doble](#descubierto), [El sacrificio](#sacrificio), [La pieza atrapada](#pieza-atrapada)

**Pasos del método que entrena:** observar, candidatas, calcular

**Términos nuevos:**

- **combinación**: Secuencia obligada que enlaza varios temas y termina en ganancia.

**Explicación:**

1. En una partida nadie te dice qué tema hay. Primero busca señales: piezas sin defensa, reyes expuestos, piezas en la misma línea, defensores con dos tareas.
2. Si ves una buena idea que falla por un detalle, busca la jugada que arregla ese detalle y va antes.
3. Suele empezar con una entrega o un intercambio que coloca las piezas del rival donde te conviene.
4. Calcula hasta que ya no queden jaques ni capturas importantes y cuenta el material.

**Ejemplos verificados:**

- Jaque doble del caballo en h6, el rey va a h8, sacrificio de dama en g8 y mate del caballo en f7. Dos temas en cadena.
  `r4rk1/5Npp/8/8/8/1Q6/6PP/7K w - - 0 1`

**Errores típicos:**

- Probar jugadas al azar sin buscar señales. (candidata omitida)
- Detenerse cuando la primera idea falla, sin cambiar el orden. (cálculo incompleto)

**Ejercicios:**

- Resolver sin saber el tema y nombrarlo después. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar combinaciones de tres jugadas o más. (base de Lichess)

**Criterio de dominio:** 7 de 9 posiciones nuevas con temas mezclados y sin avisar cuál es. Aquí es normal fallar más.

<a id="atraccion"></a>

### La atracción

**Objetivo:** Obliga a una pieza rival a ir a la casilla donde te conviene.

**Prerrequisitos:** [El sacrificio](#sacrificio), [Ataque descubierto y jaque doble](#descubierto)

**Pasos del método que entrena:** candidatas, calcular

**Términos nuevos:**

- **atracción**: Entregar algo para que una pieza rival tenga que ir a una casilla mala para ella.

**Explicación:**

1. Muchas ideas fallan solo porque el rey o una pieza del rival está a un paso de donde te conviene.
2. En vez de descartar la idea, busca una entrega que la lleve ahí. Casi siempre es un jaque que solo se puede contestar capturando.
3. El rey es la pieza que más se atrae, porque un jaque deja pocas respuestas. También se atrae a la dama o a una torre.
4. Antes de entregar, calcula la línea completa: si el rival puede no aceptar, la idea cambia.

**Ejemplos verificados:**

- La torre se entrega en h8. El rey la captura y el caballo ataca rey y dama desde f7.
  `3q2k1/6p1/8/4N3/8/8/5PP1/6KR w - - 0 1`
- La misma idea con la dama en d6.
  `6k1/6p1/3q4/4N3/8/8/5PP1/6KR w - - 0 1`
- Réti contra Tartakower, Viena 1910: la dama se entrega en d8 para dar jaque doble al rey.
  `rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 1`

**Errores típicos:**

- Descartar una idea porque el rey no está en el lugar exacto. (candidata omitida)
- Entregar sin revisar qué pasa si el rival no captura. (cálculo incompleto; repasar: [El sacrificio](#sacrificio))

**Ejercicios:**

- Encontrar la entrega y decir qué pieza se atrajo. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar la línea completa. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="interferencia"></a>

### La interferencia

**Objetivo:** Corta la línea entre un defensor lejano y lo que cuida.

**Prerrequisitos:** [La atracción](#atraccion)

**Pasos del método que entrena:** observar, candidatas

**Términos nuevos:**

- **interferencia**: Poner una pieza en medio de la línea entre un defensor y lo que cuidaba.

**Explicación:**

1. Las torres, los alfiles y las damas defienden desde lejos. Su defensa depende de que la línea esté libre.
2. Si te pones en medio con una jugada que obliga, el defensor deja de servir por un turno. Con eso basta.
3. Es de los temas más difíciles de ver, porque la pieza se coloca en una casilla vacía donde muchas veces la pueden capturar.
4. Para encontrarla, haz la lista de lo que el rival cuida desde lejos y recorre las casillas que hay en medio.

**Ejemplos verificados:**

- El caballo salta a d5 con jaque y tapa la línea de la torre. El caballo de h5 queda sin defensa, y si la torre captura en d5 la recaptura el peón.
  `8/4kpp1/8/r6n/4P3/2N5/5PP1/6KR w - - 0 1`

**Errores típicos:**

- Creer que una pieza está defendida sin mirar si la línea se puede cortar. (candidata omitida; repasar: [Piezas atacadas, defendidas y colgadas](#defendida))
- Atravesarse con una jugada que no obliga a nada. (cálculo incompleto)

**Ejercicios:**

- Encontrar dónde ponerse en medio y decir a quién se le cortó la línea. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar la línea y cobrar. (base de Lichess)

**Criterio de dominio:** 5 de 7 posiciones nuevas al primer intento.

<a id="despeje"></a>

### El despeje

**Objetivo:** Quita una pieza propia que estorba a otra, sin regalarle un turno al rival.

**Prerrequisitos:** [La atracción](#atraccion)

**Pasos del método que entrena:** observar, candidatas, calcular

**Términos nuevos:**

- **despeje**: Mover una pieza propia para dejarle a otra su casilla o su línea.

**Explicación:**

1. A veces lo que impide ganar no es el rival, sino una pieza tuya parada en el lugar equivocado.
2. La solución es quitarla con una jugada que obligue: un jaque, una captura o una amenaza. Incluso vale entregarla.
3. Hay dos formas: dejar libre una casilla que otra pieza va a ocupar, o dejar libre una línea por la que va a pasar.

**Ejemplos verificados:**

- La torre se entrega en h8 para dejarle la columna a la dama. Este mate se estudia desde hace más de 500 años.
  `5rk1/6p1/6P1/8/8/8/1PK5/3Q3R w - - 0 1`

**Errores típicos:**

- Descartar un ataque porque una pieza propia está en medio. (candidata omitida)
- Quitarla despacio y darle un turno al rival. (cálculo incompleto)

**Ejercicios:**

- Encontrar la pieza que estorba y decir quién aprovecha el lugar. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar la línea completa. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="rayos-x"></a>

### Los rayos X

**Objetivo:** Cuenta los apoyos que atraviesan una pieza rival.

**Prerrequisitos:** [El sacrificio](#sacrificio), [Contar atacantes y defensores](#contar)

**Pasos del método que entrena:** observar, calcular

**Términos nuevos:**

- **rayos X**: Apoyo de una torre, un alfil o una dama a través de una pieza que está en medio y que va a moverse.

**Explicación:**

1. Cuando cuentas atacantes y defensores de una casilla, la línea no termina en la primera pieza.
2. Si la pieza rival que está en medio captura en esa casilla, deja libre el paso y la tuya recaptura.
3. Por eso una captura que parece regalar la dama puede ser correcta. También funciona en tu contra.

**Ejemplos verificados:**

- La dama captura en d8. La dama negra recaptura y la torre de d1 da mate.
  `3r2k1/5ppp/2p5/3q4/7Q/8/5PPP/3R2K1 w - - 0 1`
- La misma idea en la columna b.
  `1r4k1/5ppp/2p5/1q6/5Q2/8/5PPP/1R4K1 w - - 0 1`

**Errores típicos:**

- Contar solo las piezas que tocan la casilla de forma directa. (cálculo incompleto; repasar: [Contar atacantes y defensores](#contar))
- Creer que toda captura con la dama es un regalo. (candidata omitida)

**Ejercicios:**

- Señalar la pieza que apoya a través de una rival. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar la línea que lo aprovecha. (base de Lichess)

**Criterio de dominio:** 5 de 7 posiciones nuevas al primer intento.

<a id="peon-corona"></a>

### El peón que corona

**Objetivo:** Usa un peón avanzado para ganar y elige bien en qué se convierte.

**Prerrequisitos:** [El sacrificio](#sacrificio), [La coronación](#coronacion)

**Pasos del método que entrena:** candidatas, calcular

**Explicación:**

1. Un peón cerca del final obliga al rival a vigilarlo todo el tiempo. Esa obligación crea tácticas.
2. Las tres formas de ayudarlo: avanzar, capturar hacia una casilla libre y quitar a la pieza que lo bloquea.
3. Casi siempre conviene la dama. Las excepciones son un caballo que da un jaque decisivo, y una torre o un alfil para no dejar ahogado al rey.
4. Cuenta qué pieza del rival puede capturar el peón convertido. Aun así puede valer la pena si gastó una torre en ello.

**Ejemplos verificados:**

- La torre se entrega en e8. Al capturarla, la torre negra deja que el peón capture, corone y dé mate.
  `3r2k1/3P1ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1`
- La misma idea del otro lado.
  `2r3k1/2P2ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1`
- Convertirse en caballo da jaque y ataca la dama.
  `8/4P1k1/3q4/8/8/8/5PP1/6K1 w - - 0 1`
- Otra vez el caballo gana la dama.
  `8/1k1P4/4q3/8/8/8/5PP1/6K1 w - - 0 1`

**Errores típicos:**

- Elegir la dama sin mirar si el caballo hace algo mejor. (candidata omitida)
- Avanzar el peón cuando todavía lo pueden bloquear o capturar. (cálculo incompleto; repasar: [¿Es segura la casilla?](#casilla-segura))

**Ejercicios:**

- Encontrar cómo llega el peón y en qué se convierte. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar la línea completa. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="mate-coz"></a>

### El mate de la coz

**Objetivo:** Reconoce y prepara el mate de caballo a un rey encerrado por los suyos.

**Prerrequisitos:** [El sacrificio](#sacrificio), [Ataque descubierto y jaque doble](#descubierto)

**Pasos del método que entrena:** candidatas, calcular

**Términos nuevos:**

- **mate de la coz**: Mate de caballo a un rey rodeado por sus propias piezas.

**Explicación:**

1. Los jugadores fuertes no calculan cada mate desde cero: reconocen figuras que ya vieron muchas veces. Esta es la primera.
2. La señal es un rey en el rincón con una torre y peones propios a su lado, y un caballo tuyo cerca.
3. Si todavía le queda una salida, busca cómo obligar a sus piezas a taparla. La entrega de la dama junto al rey es la forma clásica.

**Ejemplos verificados:**

- El caballo da mate en f7: la torre y los peones encierran a su rey.
  `6rk/6pp/7N/8/8/8/6PP/7K w - - 0 1`
- El mismo mate desde g5.
  `1n4rk/6pp/8/6N1/8/8/6PP/7K w - - 0 1`
- Jaque doble, el rey al rincón, la dama se entrega en g1 y el caballo termina.
  `7k/6pp/1q6/8/8/8/5nPP/R4RK1 b - - 0 1`

**Errores típicos:**

- No considerar la entrega de la dama porque parece absurda. (candidata omitida)
- Dar el jaque de caballo cuando el rey todavía tiene una casilla. (cálculo incompleto; repasar: [Mate en una jugada](#mate-en-uno))

**Ejercicios:**

- Dar el mate y decir por qué el rey no puede huir. (base de Lichess; con «¿Por qué jugaste eso?»)
- Preparar la figura en dos o tres jugadas. (base de Lichess)

**Criterio de dominio:** 5 de 7 posiciones nuevas al primer intento.

<a id="mate-torre-alfil"></a>

### Mates de torre y alfil

**Objetivo:** Reconoce las figuras de la ópera, de Morphy y de Pillsbury.

**Prerrequisitos:** [El mate de la coz](#mate-coz), [La dama con apoyo](#mate-apoyado)

**Pasos del método que entrena:** candidatas, calcular

**Términos nuevos:**

- **mate de la ópera**: La torre da mate junto al rey en su última fila, protegida por un alfil.
- **mate de Morphy**: El alfil da jaque al rey del rincón y la torre le cierra la columna de al lado.
- **mate de Pillsbury**: La torre da jaque por la columna del rey y el alfil le quita el rincón.

**Explicación:**

1. La torre domina columnas y filas; el alfil, diagonales. Juntos cierran todas las salidas de un rey en la orilla.
2. En la figura de la ópera la torre toca al rey y el alfil la protege.
3. En las otras dos falta el peón que cubría la columna. La torre la ocupa y el alfil apunta al rincón. Cambia solo quién da el jaque.
4. La señal para buscarlas: una columna libre hacia el rey y un alfil en una diagonal larga.

**Ejemplos verificados:**

- La torre da mate en d8 con apoyo del alfil.
  `4k3/5ppp/8/6B1/8/8/5PPP/3R2K1 w - - 0 1`
- Morphy, París 1858: la dama se entrega en b8 y la torre da mate en d8.
  `4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1`
- El alfil da mate desde c3 y la torre cierra la columna g.
  `7k/7p/8/5p2/8/8/3B1P1P/6RK w - - 0 1`
- La torre da mate desde g1 y el alfil cubre h8.
  `5rk1/5p1p/8/8/8/2B5/5P2/R6K w - - 0 1`

**Errores típicos:**

- Ver la columna libre y olvidar la diagonal. (candidata omitida)
- No revisar si el rival puede poner una pieza en medio. (cálculo incompleto; repasar: [La dama con apoyo](#mate-apoyado))

**Ejercicios:**

- Dar el mate y nombrar la figura. (base de Lichess; con «¿Por qué jugaste eso?»)
- Llegar a la figura en dos o tres jugadas. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="mate-torre-caballo"></a>

### Mates de torre y caballo

**Objetivo:** Reconoce el mate árabe, el de Anastasia y el del gancho.

**Prerrequisitos:** [Mates de torre y alfil](#mate-torre-alfil)

**Pasos del método que entrena:** candidatas, calcular

**Términos nuevos:**

- **mate árabe**: La torre toca al rey del rincón y un caballo la protege.
- **mate de Anastasia**: La torre da jaque por la orilla y un caballo le quita al rey las casillas de al lado.
- **mate del gancho**: La torre toca al rey, el caballo la protege y un peón protege al caballo.

**Explicación:**

1. El caballo hace dos trabajos a la vez: protege a la torre y quita casillas que ella no alcanza.
2. En el mate árabe el caballo está a dos pasos en diagonal del rey, que está en el rincón.
3. En el de Anastasia el rey está en la orilla y el caballo en su misma fila, a tres casillas.
4. Mira siempre dónde está el caballo antes de dar jaque con la torre: a veces primero hay que traerlo.

**Ejemplos verificados:**

- Mate árabe: la torre llega a h7 y el caballo la protege.
  `7k/R7/5N2/8/8/8/5PPP/6K1 w - - 0 1`
- El mismo mate en el otro rincón.
  `k7/7R/2N5/8/8/8/5PPP/6K1 w - - 0 1`
- Mate de Anastasia: la torre da jaque desde h4.
  `8/4N1pk/8/8/R7/8/5PP1/6K1 w - - 0 1`
- El mismo mate en la otra orilla.
  `8/kp1N4/8/8/7R/8/5PP1/6K1 w - - 0 1`
- Mate del gancho: torre, caballo y peón en cadena.
  `5k2/5pp1/5N2/6P1/8/8/8/4R1K1 w - - 0 1`

**Errores típicos:**

- Dar jaque con la torre donde el rey puede capturarla. (cálculo incompleto; repasar: [La dama con apoyo](#mate-apoyado))
- No notar que el caballo ya cubre la salida. (candidata omitida)

**Ejercicios:**

- Dar el mate y nombrar la figura. (base de Lichess; con «¿Por qué jugaste eso?»)
- Llegar a la figura en dos o tres jugadas. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="mate-alfiles"></a>

### Mates de dos alfiles

**Objetivo:** Reconoce los mates en diagonales cruzadas y vecinas.

**Prerrequisitos:** [Mates de torre y alfil](#mate-torre-alfil)

**Pasos del método que entrena:** candidatas, calcular

**Términos nuevos:**

- **mate de Boden**: Dos alfiles dan mate en diagonales que se cruzan.
- **mate de los alfiles vecinos**: Dos alfiles dan mate en diagonales pegadas una a la otra.

**Explicación:**

1. Un alfil solo cubre un color. Dos alfiles cubren los dos, y juntos forman un muro que el rey no cruza.
2. El de Boden aparece mucho contra el enroque largo: un alfil apunta a las casillas junto al rey y el otro entra por la orilla.
3. Suele prepararse entregando la dama para que un peón abra la diagonal.

**Ejemplos verificados:**

- Mate de Boden: el alfil entra en a6.
  `2kr4/p2p4/8/8/5B2/8/4BPPP/6K1 w - - 0 1`
- El mismo mate en el lado corto.
  `4rk2/4p2p/8/8/2B5/8/PPPB4/1K6 w - - 0 1`
- Diagonales vecinas: el alfil da mate desde c3.
  `6bk/8/8/8/8/3B4/3B1PPP/6K1 w - - 0 1`

**Errores típicos:**

- Olvidar que un alfil lejano también quita casillas. (candidata omitida)
- No ver que un peón propio del rey le tapa la salida. (cálculo incompleto)

**Ejercicios:**

- Dar el mate y nombrar la figura. (base de Lichess; con «¿Por qué jugaste eso?»)
- Llegar a la figura en dos o tres jugadas. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="mate-dama-figuras"></a>

### Figuras de mate con la dama

**Objetivo:** Reconoce las charreteras, la cola de paloma y la golondrina.

**Prerrequisitos:** [El mate de la coz](#mate-coz), [La dama con apoyo](#mate-apoyado)

**Pasos del método que entrena:** candidatas, calcular

**Términos nuevos:**

- **mate de las charreteras**: Dos piezas propias tapan los costados del rey y el jaque llega de frente.
- **mate de la cola de paloma**: La dama da mate pegada en diagonal y dos piezas propias del rey tapan lo que ella no alcanza.
- **mate de la golondrina**: La dama da mate pegada de frente y dos piezas propias del rey tapan las casillas de atrás.

**Explicación:**

1. La dama pegada al rey le quita casi todas las casillas. Siempre le faltan las mismas dos.
2. Si esas dos están ocupadas por piezas del propio rey, es mate.
3. Por eso, cuando el rey rival está rodeado de sus piezas, no está más seguro: tiene menos salidas.
4. La dama pegada al rey necesita protección. De lejos, no.

**Ejemplos verificados:**

- Charreteras: la dama da mate desde e6.
  `3rkr2/8/8/8/6Q1/8/5PPP/6K1 w - - 0 1`
- El mismo mate, con la dama desde el otro lado.
  `3rkr2/8/8/8/2Q5/8/5PPP/6K1 w - - 0 1`
- Cola de paloma: la dama en e6, protegida por el peón.
  `5b2/5kp1/8/3P4/4Q3/8/5PPP/6K1 w - - 0 1`
- Golondrina: la dama de frente en e6 y las torres tapan d8 y f8.
  `3r1r2/4k3/8/3P4/6Q1/8/5PPP/6K1 w - - 0 1`

**Errores típicos:**

- Acercar la dama sin protección. (cálculo incompleto; repasar: [La dama con apoyo](#mate-apoyado))
- Pensar que un rey rodeado de piezas está seguro. (mala evaluación)

**Ejercicios:**

- Dar el mate y nombrar la figura. (base de Lichess; con «¿Por qué jugaste eso?»)
- Llegar a la figura en dos o tres jugadas. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="mate-septima"></a>

### Dos torres en la fila de los peones

**Objetivo:** Da mate o gana con dos torres en la fila de los peones rivales.

**Prerrequisitos:** [El mate de la coz](#mate-coz), [La escalera con dos torres](#escalera)

**Pasos del método que entrena:** candidatas, calcular

**Términos nuevos:**

- **mate de las dos torres**: Dos torres juntas en la fila donde empezaron los peones rivales: una da el jaque y la otra la protege.

**Explicación:**

1. Una torre en la fila de los peones rivales los ataca a todos y encierra al rey en su última fila.
2. Dos torres ahí suelen decidir la partida: hay mate o jaques sin fin.
3. El orden importa. Da jaque con la torre más cercana al rey y conserva la otra en la fila.

**Ejemplos verificados:**

- Tres jaques en la fila de los peones y mate. La torre de b7 llega al final a proteger.
  `5rk1/1R1R4/8/8/8/8/5PPP/6K1 w - - 0 1`
- La torre de h7 protege a la que da mate en g7.
  `5rk1/1R5R/8/8/8/8/5PPP/6K1 w - - 0 1`

**Errores típicos:**

- Dar jaque con la torre equivocada y perder la fila. (cálculo incompleto)
- Capturar peones cuando había mate. (candidata omitida; repasar: [Mate en dos: calcular una línea forzada](#mate-en-dos))

**Ejercicios:**

- Dar el mate y decir quién protege a la torre. (base de Lichess; con «¿Por qué jugaste eso?»)
- Llegar al mate en dos o tres jugadas. (base de Lichess)

**Criterio de dominio:** 5 de 7 posiciones nuevas al primer intento.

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
  calculo_largo["Calcular líneas largas"]
  mate_en_dos --> visualizar
  combinacion --> visualizar
  combinacion --> candidatas_amplias
  visualizar --> arbol
  candidatas_amplias --> arbol
  arbol --> cuando_parar
  arbol --> mejor_respuesta
  mejor_respuesta --> jugada_intermedia
  cuando_parar --> comparar
  mejor_respuesta --> comparar
  comparar --> calculo_largo
  jugada_intermedia --> calculo_largo
```

<a id="visualizar"></a>

### Ver el tablero sin mover

**Objetivo:** Describe la posición exacta después de varias jugadas imaginadas.

**Prerrequisitos:** [Mate en dos: calcular una línea forzada](#mate-en-dos), [Combinar temas](#combinacion)

**Pasos del método que entrena:** calcular

**Términos nuevos:**

- **visualizar**: Ver en la mente cómo queda el tablero después de unas jugadas, sin tocar nada.

**Explicación:**

1. Calcular es imaginar posiciones. Si la imagen es borrosa, la conclusión también.
2. Los errores más comunes son dos: seguir viendo una pieza donde ya no está y olvidar una que ya fue capturada.
3. Avanza jugada por jugada y dilo con palabras: qué pieza salió, a dónde llegó y qué línea dejó abierta.
4. Al terminar, haz un inventario: dónde quedó la pieza que movió, qué ataca y si hay jaque.

**Ejemplos verificados:**

- Imagina Cc7+, Rd7 y Cxa8. El caballo termina en a8 y la torre negra ya no existe.
  `r3k3/8/8/3N4/8/8/5PPP/6K1 w - - 0 1`

**Errores típicos:**

- Contar con una pieza que ya había sido capturada en la línea. (cálculo incompleto)
- Olvidar que una jugada anterior abrió o cerró una línea. (cálculo incompleto; repasar: [Ataque descubierto y jaque doble](#descubierto))

**Ejercicios:**

- Tras dos o tres jugadas imaginadas, señalar qué ataca una pieza. (base de Lichess)
- Contar el material al final de una secuencia sin moverla, y decir en qué casilla quedó la última pieza. (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 6 de 8 secuencias nuevas al primer intento, sin ver las piezas moverse.

<a id="candidatas-amplias"></a>

### Buscar candidatas con método

**Objetivo:** Enumera candidatas forzadas y tranquilas antes de profundizar en una.

**Prerrequisitos:** [Combinar temas](#combinacion)

**Pasos del método que entrena:** candidatas

**Explicación:**

1. Primero haz la lista, después calcula. Si te lanzas con la primera idea, nunca sabrás que había otra mejor.
2. La lista empieza por lo que más obliga: todos los jaques y todas las capturas, incluso los que parecen absurdos.
3. Luego agrega amenazas y jugadas tranquilas que mejoran algo o quitan una salida al rival.
4. Muchas jugadas ganadoras no capturan ni dan jaque. Son las que más se pasan por alto.

**Ejemplos verificados:**

- Aquí hay dos jaques que terminan la partida: la dama en d8 y la torre en a8.
  `6k1/5ppp/8/8/8/8/5PPP/R2Q2K1 w - - 0 1`

**Errores típicos:**

- Descartar un jaque o una captura sin mirarla porque pierde una pieza. (candidata omitida; repasar: [El sacrificio](#sacrificio))
- Buscar solo jaques y capturas y no ver la jugada tranquila. (candidata omitida)

**Ejercicios:**

- Marcar todos los jaques o todas las capturas de una posición. (base de Lichess)
- Anotar candidatas y elegir la mejor, sea forzada o tranquila. (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento, con jugadas forzadas y tranquilas mezcladas.

<a id="arbol"></a>

### El árbol de variantes

**Objetivo:** Ordena el cálculo en ramas y vuelve al inicio sin perderse.

**Prerrequisitos:** [Ver el tablero sin mover](#visualizar), [Buscar candidatas con método](#candidatas-amplias)

**Pasos del método que entrena:** calcular

**Términos nuevos:**

- **variante**: Una secuencia posible de jugadas a partir de la posición. De cada respuesta del rival nace otra.

**Explicación:**

1. Cada jugada tuya abre tantas ramas como respuestas tenga el rival. Tu jugada es buena solo si funciona en todas.
2. Por eso convienen las jugadas forzadas: dejan pocas ramas.
3. Recorre una rama hasta el final, guarda la conclusión en una frase y regresa a la posición inicial antes de empezar la siguiente.
4. No vuelvas a calcular la misma rama. Si ya tienes su conclusión, confía en ella.

**Ejemplos verificados:**

- Rf7 deja al rey negro una sola respuesta, h7. Una rama y se acabó: la torre da mate en h1.
  `7k/8/5K2/8/8/8/8/R7 w - - 0 1`

**Errores típicos:**

- Calcular solo la respuesta que te conviene. (cálculo incompleto)
- Mezclar posiciones de dos ramas distintas. (cálculo incompleto; repasar: [Ver el tablero sin mover](#visualizar))

**Ejercicios:**

- Encontrar el remate que corresponde a cada respuesta del rival. (base de Lichess)
- Dar mate en dos o tres jugadas revisando todas las ramas y prever la defensa. (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="cuando-parar"></a>

### Saber cuándo dejar de calcular

**Objetivo:** Detiene cada variante en una posición tranquila que pueda evaluar.

**Prerrequisitos:** [El árbol de variantes](#arbol)

**Pasos del método que entrena:** calcular, evaluar

**Términos nuevos:**

- **posición tranquila**: Posición sin jaques peligrosos ni capturas con ganancia pendientes para ningún bando. Ya se puede evaluar.

**Explicación:**

1. Parar antes de tiempo es el error más caro: cuentas el material justo antes de que te recapturen.
2. Antes de parar, revisa los dos bandos: ¿queda algún jaque fuerte?, ¿alguna captura que gane?, ¿alguna pieza atacada?
3. Si la respuesta es sí, sigue una jugada más. Si es no, detente y evalúa: seguir solo cansa.
4. La evaluación final son las mismas señales de siempre: reyes, piezas en peligro y material.

**Ejemplos verificados:**

- Si paras después de Txd5 creerás que ganaste un caballo. Falta la recaptura del peón.
  `6k1/5ppp/2p5/3n4/8/8/5PPP/3R2K1 w - - 0 1`

**Errores típicos:**

- Evaluar en medio de un intercambio. (cálculo incompleto; repasar: [Contar atacantes y defensores](#contar))
- Seguir calculando cuando ya no pasa nada forzado. (mala evaluación)

**Ejercicios:**

- Decidir si una posición es tranquila o hay que seguir. (base de Lichess; con «¿Por qué jugaste eso?»)
- Decir qué falta calcular o cómo quedó el material. (base de Lichess)

**Criterio de dominio:** 7 de 8 posiciones nuevas al primer intento.

<a id="mejor-respuesta"></a>

### Buscar la mejor respuesta del rival

**Objetivo:** Intenta refutar su propia jugada antes de confiar en ella.

**Prerrequisitos:** [El árbol de variantes](#arbol)

**Pasos del método que entrena:** revisar

**Términos nuevos:**

- **refutar**: Encontrar la respuesta que demuestra que una jugada es mala.

**Explicación:**

1. Antes de jugar, cambia de bando. Tu trabajo ahora es demostrar que tu jugada es mala.
2. Busca los jaques, capturas y amenazas del rival en la posición nueva, no en la que ves.
3. Fíjate en lo que tu jugada dejó: la casilla que abandonaste, la pieza que ya no defiendes, la línea que abriste.
4. Si no logras refutarla con un esfuerzo honesto, juégala. Si la refutas, acabas de ahorrarte una derrota.

**Ejemplos verificados:**

- El peón de d4 parece gratis. Pero desde la posición nueva se ve que la torre negra lo defendía de lejos: Txd4 y las blancas perdieron la torre.
  `3r2k1/5ppp/8/8/3p4/8/5PPP/3R2K1 w - - 0 1`

**Errores típicos:**

- Suponer que el rival contestará lo que esperas. (cálculo incompleto)
- Buscar la respuesta en la posición actual y no en la que resulta. (cálculo incompleto; repasar: [Ver el tablero sin mover](#visualizar))

**Ejercicios:**

- Ponerse en el lugar del rival y refutar una jugada real. (base de Lichess)
- Decidir si una jugada se sostiene. (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 8 posiciones nuevas al primer intento.

<a id="jugada-intermedia"></a>

### La jugada intermedia

**Objetivo:** Considera una jugada más urgente antes de la recaptura esperada.

**Prerrequisitos:** [Buscar la mejor respuesta del rival](#mejor-respuesta)

**Pasos del método que entrena:** calcular

**Términos nuevos:**

- **jugada intermedia**: Jugada con una amenaza más fuerte que se hace antes de la recaptura que todos esperan.

**Explicación:**

1. Cuando te capturan algo, la mano va sola a recapturar. Detente: la pieza seguramente seguirá ahí dentro de una jugada.
2. Pregunta si tienes un jaque o una amenaza mayor que el rival deba atender primero.
3. Funciona solo si tu amenaza es más grande que lo que el rival puede salvar o ganar mientras tanto.
4. También el rival puede hacerlo. Cuando cuentes con una recaptura suya, revisa si tiene algo antes.

**Ejemplos verificados:**

- El caballo negro acaba de capturar en c3 y ataca la torre. El peón puede recapturar, pero antes hay algo mejor: la torre da mate en d8.
  `6k1/5ppp/8/8/8/2n5/1P3PPP/3R2K1 w - - 0 1`

**Errores típicos:**

- Recapturar por reflejo. (candidata omitida; repasar: [Buscar candidatas con método](#candidatas-amplias))
- Hacer una jugada intermedia que el rival puede ignorar. (cálculo incompleto)

**Ejercicios:**

- Encontrar la jugada que va antes de la recaptura y decir qué la hace urgente. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar la secuencia completa. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="comparar"></a>

### Comparar y decidir

**Objetivo:** Compara las posiciones finales de dos candidatas y elige con una razón.

**Prerrequisitos:** [Saber cuándo dejar de calcular](#cuando-parar), [Buscar la mejor respuesta del rival](#mejor-respuesta)

**Pasos del método que entrena:** evaluar, decidir

**Explicación:**

1. No se comparan jugadas: se comparan las posiciones a las que llevan.
2. Lleva cada candidata hasta una posición tranquila y descríbela en una frase. Después compara las frases.
3. Si las dos son buenas, elige la que deja menos trabajo al rival para equivocarte a ti: la más simple y segura.
4. Cuando una pierde algo concreto y la otra no, ya terminaste. No busques más.

**Ejemplos verificados:**

- Dos capturas. Txd5 termina con la recaptura del peón: pierdes 2 puntos. Txa1 gana un alfil y nadie recaptura. Comparadas al final, no hay duda.
  `6k1/5ppp/2p5/3n4/8/8/5PPP/b2R2K1 w - - 0 1`

**Errores típicos:**

- Comparar la primera jugada de cada línea y no el final. (mala evaluación; repasar: [Saber cuándo dejar de calcular](#cuando-parar))
- Calcular mucho una candidata y casi nada la otra. (cálculo incompleto)

**Ejercicios:**

- Elegir entre dos jugadas que se consideraron en partidas reales. (base de Lichess; con «¿Por qué jugaste eso?»)
- Anotar candidatas, prever la respuesta y jugar. (base de Lichess)

**Criterio de dominio:** 7 de 9 posiciones nuevas al primer intento.

<a id="calculo-largo"></a>

### Calcular líneas largas

**Objetivo:** Resuelve secuencias de tres jugadas propias o más sin que nadie anuncie el tema.

**Prerrequisitos:** [Comparar y decidir](#comparar), [La jugada intermedia](#jugada-intermedia)

**Pasos del método que entrena:** candidatas, calcular, revisar, decidir

**Explicación:**

1. Aquí se junta todo: candidatas, ramas, mejor respuesta y parar a tiempo.
2. Usa escalones: cuando llegues a una posición importante de la línea, fíjala bien en la mente y sigue desde ahí.
3. Si te pierdes, regresa al último escalón, no al principio.
4. Tómate el tiempo que haga falta. En estos ejercicios importa ver toda la línea, no la rapidez.

**Ejemplos verificados:**

- Tres jugadas propias: caballo a h6, dama a g8 y caballo a f7. El escalón es la posición con el rey en h8.
  `r4rk1/5Npp/8/8/8/1Q6/6PP/7K w - - 0 1`

**Errores típicos:**

- Mover en cuanto la primera jugada parece buena. (cálculo incompleto)
- Detenerse una jugada antes de la ganancia y descartar la línea. (cálculo incompleto; repasar: [Saber cuándo dejar de calcular](#cuando-parar))

**Ejercicios:**

- Anotar candidatas, jugar la línea completa y prever la defensa. (base de Lichess; con «¿Por qué jugaste eso?»)
- Resolver posiciones difíciles de partidas reales. (base de Lichess)

**Criterio de dominio:** 5 de 8 líneas nuevas al primer intento. Son difíciles a propósito.

## Etapa 6. Finales

```mermaid
graph TD
  mate_torre(["Etapa 3: Rey y torre contra rey"])
  mate_dama(["Etapa 3: Rey y dama contra rey"])
  coronacion(["Etapa 1: La coronación"])
  rutina(["Etapa 2: El método: pensar antes de mover"])
  comparar(["Etapa 5: Comparar y decidir"])
  calculo_largo(["Etapa 5: Calcular líneas largas"])
  final_rey_peon["Rey y peón contra rey"]
  regla_cuadrado["La carrera del peón"]
  rey_activo["El rey activo"]
  zugzwang["Zugzwang"]
  finales_torre["Finales de torre esenciales"]
  finales_menores["Finales de alfil y caballo"]
  convertir["Convertir una ventaja"]
  finales_peones["Finales de peones de partidas reales"]
  finales_torres["Finales de torres de partidas reales"]
  finales_alfiles["Finales de alfiles de partidas reales"]
  finales_caballos["Finales de caballos de partidas reales"]
  finales_damas["Finales de damas de partidas reales"]
  mate_torre --> final_rey_peon
  mate_dama --> final_rey_peon
  coronacion --> final_rey_peon
  rutina --> final_rey_peon
  final_rey_peon --> regla_cuadrado
  final_rey_peon --> rey_activo
  comparar --> rey_activo
  final_rey_peon --> zugzwang
  regla_cuadrado --> zugzwang
  regla_cuadrado --> finales_torre
  rey_activo --> finales_torre
  rey_activo --> finales_menores
  zugzwang --> finales_menores
  finales_torre --> convertir
  finales_menores --> convertir
  comparar --> convertir
  convertir --> finales_peones
  calculo_largo --> finales_peones
  convertir --> finales_torres
  finales_torre --> finales_torres
  convertir --> finales_alfiles
  finales_menores --> finales_alfiles
  convertir --> finales_caballos
  finales_menores --> finales_caballos
  convertir --> finales_damas
```

<a id="final-rey-peon"></a>

### Rey y peón contra rey

**Objetivo:** Decide si se gana o se empata y lo demuestra.

**Prerrequisitos:** [Rey y torre contra rey](#mate-torre), [Rey y dama contra rey](#mate-dama), [La coronación](#coronacion), [El método: pensar antes de mover](#rutina)

**Pasos del método que entrena:** evaluar, calcular

**Términos nuevos:**

- **final**: Parte de la partida en la que quedan pocas piezas y los peones buscan coronar.
- **casilla clave**: Casilla que, si la ocupa el rey del bando con peón, asegura que el peón corone.

**Explicación:**

1. El peón solo no llega: necesita que su rey le abra camino. Regla general: el rey va delante del peón, no detrás.
2. Mientras el peón no pasa de la mitad del tablero, sus casillas clave son tres: dos filas por delante, en su columna y en las vecinas. Si tu rey ocupa una, ganas sin importar a quién le toque.
3. Cuando los reyes quedan frente a frente, gana la batalla quien no tiene que mover. Es la oposición que ya conoces de los mates.
4. El que defiende se pone delante del peón, retrocede en línea recta y busca la oposición. Con eso empata muchas veces.
5. Con peón de la orilla casi siempre es empate: basta con que el rey defensor llegue al rincón.

**Ejemplos verificados:**

- El rey blanco está en una casilla clave, dos filas delante del peón. Gana aunque les toque a las negras.
  `4k3/8/4K3/8/4P3/8/8/8 b - - 0 1`
- Los reyes están frente a frente y les toca a las blancas. Tienen que ceder el paso: empate.
  `8/8/8/4k3/8/4K3/4P3/8 w - - 0 1`

**Errores típicos:**

- Avanzar el peón primero y dejar atrás al rey. (mala evaluación)
- Defender retrocediendo en diagonal y perder la oposición. (cálculo incompleto; repasar: [Rey y torre contra rey](#mate-torre))
- Dejar ahogado al rey rival en la última fila. (cálculo incompleto; repasar: [El rey ahogado](#ahogado))

**Ejercicios:**

- Decidir si se gana o se empata, y por qué. (posiciones generadas; con «¿Por qué jugaste eso?»)
- Encontrar la única jugada que conserva el resultado. (posiciones generadas)
- Ganar y empatar el final completo contra Stockfish. (mini-partida)

**Criterio de dominio:** 7 de 8 al primer intento, incluidas dos partidas completas: una ganada y una defendida.

<a id="regla-cuadrado"></a>

### La carrera del peón

**Objetivo:** Sabe sin contar jugada por jugada si el rey alcanza un peón pasado.

**Prerrequisitos:** [Rey y peón contra rey](#final-rey-peon)

**Pasos del método que entrena:** calcular

**Términos nuevos:**

- **peón pasado**: Peón que ya no tiene peones rivales delante, ni en su columna ni en las vecinas. Ninguno lo puede frenar.
- **cuadrado del peón**: Zona entre el peón y su casilla de coronación, tan ancha como larga. Si el rey rival entra en ella, lo alcanza.

**Explicación:**

1. Dibuja un cuadrado desde el peón hasta la última fila, igual de ancho que de largo.
2. Si el rey rival está dentro, o entra en su turno, alcanza al peón. Si no, el peón corona.
3. Si el peón sigue en su casilla inicial, dibuja el cuadrado como si ya hubiera avanzado una: puede salir de dos en dos.
4. En una carrera de dos peones cuenta jugadas y fíjate en dos cosas: quién corona primero y si corona con jaque.

**Ejemplos verificados:**

- El cuadrado del peón va de a5 a d8. El rey negro está justo afuera, pero le toca: entra en él y lo alcanza.
  `8/8/8/P3k3/8/8/8/6K1 b - - 0 1`
- La misma posición, pero juegan las blancas: el peón corona.
  `8/8/8/P3k3/8/8/8/6K1 w - - 0 1`

**Errores típicos:**

- Olvidar de quién es el turno al dibujar el cuadrado. (cálculo incompleto)
- No ver que un peón corona con jaque y gana la carrera. (cálculo incompleto; repasar: [La coronación](#coronacion))

**Ejercicios:**

- Decidir de un vistazo si el rey alcanza al peón y por qué. (posiciones generadas; con «¿Por qué jugaste eso?»)
- Jugar la única jugada correcta en carreras de dos peones. (posiciones generadas)

**Criterio de dominio:** 7 de 8 posiciones nuevas al primer intento.

<a id="rey-activo"></a>

### El rey activo

**Objetivo:** Usa el rey como pieza de ataque cuando quedan pocas piezas.

**Prerrequisitos:** [Rey y peón contra rey](#final-rey-peon), [Comparar y decidir](#comparar)

**Pasos del método que entrena:** evaluar, candidatas

**Términos nuevos:**

- **actividad**: Cuánto trabaja una pieza: cuántas casillas útiles alcanza y qué ataca o defiende desde ahí.

**Explicación:**

1. Con damas en el tablero el rey se esconde. Cuando desaparecen, el peligro baja y el rey vale como una pieza más.
2. Llévalo al centro: desde ahí llega rápido a cualquier lado.
3. Un rey activo ataca peones, abre camino a los suyos y le quita casillas al otro rey.
4. En muchos finales la diferencia entre ganar y empatar es una sola jugada de rey.

**Ejemplos verificados:**

- El rey blanco va delante de su peón y controla el camino. Un rey activo gana solo.
  `8/5k2/8/3K4/8/4P3/8/8 b - - 0 1`

**Errores típicos:**

- Mover peones mientras el rey sigue escondido. (candidata omitida)
- Acercar el rey a un peón propio que no corre peligro. (mala evaluación)

**Ejercicios:**

- Encontrar la mejor jugada de rey y decir qué busca. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar la secuencia completa. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="zugzwang"></a>

### Zugzwang

**Objetivo:** Reconoce cuándo tener el turno es una desventaja.

**Prerrequisitos:** [Rey y peón contra rey](#final-rey-peon), [La carrera del peón](#regla-cuadrado)

**Pasos del método que entrena:** calcular

**Términos nuevos:**

- **zugzwang**: Situación en la que cualquier jugada empeora tu posición. Querrías pasar, pero no se puede.

**Explicación:**

1. En ajedrez no se puede pasar el turno. Casi siempre mover ayuda. En los finales, a veces perjudica.
2. La prueba es simple: imagina que te saltas el turno. Si estarías mejor así, estás en zugzwang.
3. Para ponerlo al rival, quítale las jugadas buenas y pásale el turno con una jugada de espera.
4. Guarda jugadas de peón que no cambien nada: sirven para perder un turno en el momento justo.

**Ejemplos verificados:**

- Aquí las negras tendrían que mover y no tienen jugada legal: ahogado. No siempre basta con dejar al rival sin jugadas buenas.
  `3k4/3P4/3K4/8/8/8/8/8 b - - 0 1`
- La única jugada negra es f7, y entonces el rey blanco entra en d7 y el peón corona. Si pudieran pasar, no perderían.
  `4k3/4P3/3K4/8/8/8/8/8 b - - 0 1`

**Errores típicos:**

- Hacer la jugada fuerte demasiado pronto y quedarse sin espera. (cálculo incompleto)
- Confundir zugzwang con ahogado. (concepto faltante; repasar: [El rey ahogado](#ahogado))

**Ejercicios:**

- Decidir si a quien le toca le convendría pasar. (posiciones generadas; con «¿Por qué jugaste eso?»)
- Encontrar la jugada que deja al rival en zugzwang. (posiciones generadas)

**Criterio de dominio:** 7 de 8 posiciones nuevas al primer intento.

<a id="finales-torre"></a>

### Finales de torre esenciales

**Objetivo:** Gana con el puente de Lucena y empata con la defensa de Philidor.

**Prerrequisitos:** [La carrera del peón](#regla-cuadrado), [El rey activo](#rey-activo)

**Pasos del método que entrena:** evaluar, calcular

**Términos nuevos:**

- **posición de Lucena**: Rey delante de su peón en la última fila, con torres. Se gana construyendo un puente con la torre.
- **defensa de Philidor**: La torre que defiende vigila la fila por la que quiere pasar el rey rival. Cuando el peón avanza, se va atrás a dar jaques.

**Explicación:**

1. Son los finales más comunes. Con un peón de diferencia, casi todo depende de dos posiciones.
2. Lucena se gana: tu rey está delante del peón y necesita salir. Sube tu torre a la cuarta fila, saca el rey y usa la torre como puente para tapar los jaques.
3. Philidor se empata: tu rey se queda delante del peón y tu torre controla la fila que está justo delante del peón rival. No la muevas de ahí.
4. Cuando el peón rival avanza a esa fila, su rey pierde el escondite. Tu torre se va hasta la primera fila y da jaques desde lejos.
5. Regla general: torres activas y lejos del rey rival. Una torre pasiva pierde finales que eran empate.

**Ejemplos verificados:**

- Lucena. La torre da jaque en d1 para alejar al rey y después sube a la cuarta fila a construir el puente.
  `1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1`
- Philidor. La torre negra en la sexta fila no deja pasar al rey blanco. Es empate.
  `4k3/R7/7r/4P3/4K3/8/8/8 b - - 0 1`

**Errores típicos:**

- Dar jaques desde cerca, donde el rey se acerca a la torre. (mala evaluación)
- Dejar la sexta fila demasiado pronto en la defensa. (cálculo incompleto)
- Sacar al rey en Lucena sin preparar el puente. (cálculo incompleto)

**Ejercicios:**

- Decidir si se gana o se empata. (posiciones generadas; con «¿Por qué jugaste eso?»)
- Encontrar la única jugada que gana o que salva. (posiciones generadas)
- Ganar Lucena y defender Philidor completas. (mini-partida)

**Criterio de dominio:** 7 de 9 al primer intento, incluidas las dos partidas completas.

<a id="finales-menores"></a>

### Finales de alfil y caballo

**Objetivo:** Elige el plan correcto según las piezas y los peones que quedan.

**Prerrequisitos:** [El rey activo](#rey-activo), [Zugzwang](#zugzwang)

**Pasos del método que entrena:** evaluar, calcular

**Términos nuevos:**

- **alfiles de distinto color**: Uno recorre casillas claras y el otro oscuras. Nunca se tocan ni se disputan una casilla.

**Explicación:**

1. Alfil y peón de la orilla: solo se gana si el alfil controla la casilla donde corona el peón. Si es del otro color, el rey defensor se mete al rincón y es empate.
2. Con alfiles de distinto color, el que defiende bloquea al peón en una casilla que el alfil rival no puede atacar. Suele ser empate aunque falte un peón.
3. Con alfiles del mismo color sí se puede expulsar al que defiende, y la ventaja pesa más.
4. El caballo es lento: es bueno cuando todo ocurre en una zona y malo cuando hay peones en los dos lados.

**Ejemplos verificados:**

- El alfil va por casillas oscuras y a8 es clara. El rey negro no puede ser expulsado del rincón: empate, aunque sobran alfil y peón.
  `k7/8/1K6/P7/8/8/8/2B5 w - - 0 1`
- Ahora el alfil va por casillas claras, el color de a8. Se gana.
  `1k6/8/1K6/P7/8/8/8/5B2 w - - 0 1`

**Errores típicos:**

- Entrar en un final con alfil del color equivocado. (mala evaluación)
- Contar solo el material con alfiles de distinto color. (mala evaluación; repasar: [Evaluar: ¿quién está mejor?](#evaluar-basico))

**Ejercicios:**

- Decidir el resultado según el color del alfil. (posiciones generadas; con «¿Por qué jugaste eso?»)
- Encontrar la única jugada que gana o empata. (posiciones generadas)

**Criterio de dominio:** 7 de 8 posiciones nuevas al primer intento.

<a id="convertir"></a>

### Convertir una ventaja

**Objetivo:** Simplifica sin riesgo hasta un final ganado.

**Prerrequisitos:** [Finales de torre esenciales](#finales-torre), [Finales de alfil y caballo](#finales-menores), [Comparar y decidir](#comparar)

**Pasos del método que entrena:** decidir

**Términos nuevos:**

- **simplificar**: Intercambiar piezas para llegar a una posición más sencilla en la que tu ventaja decide.

**Explicación:**

1. Con ventaja de material, cada intercambio de piezas acerca la victoria: hay menos con qué defenderse y tu peón de más pesa más.
2. Intercambia piezas, no peones. Sin peones ya no hay qué coronar.
3. Antes de simplificar, evalúa el final al que llegas. Algunos se empatan aunque tengas más: torre y peón, alfil del color equivocado, alfiles de distinto color.
4. No tengas prisa. Primero quítale al rival toda su actividad y después avanza.

**Ejemplos verificados:**

- Las blancas tienen un peón de más, y además dos juntos y pasados. Intercambian torres: el rey recaptura y queda un final de peones ganado.
  `3r4/4kpp1/7p/8/8/8/PP3PP1/3R2K1 w - - 0 1`

**Errores típicos:**

- Simplificar a un final empatado. (mala evaluación; repasar: [Finales de torre esenciales](#finales-torre))
- Evitar intercambios cuando se va ganando. (mala evaluación)

**Ejercicios:**

- Encontrar el intercambio que lleva a un final ganado. (base de Lichess; con «¿Por qué jugaste eso?»)
- Ganar contra Stockfish un final con ventaja. (mini-partida)

**Criterio de dominio:** 7 de 8 al primer intento, incluida una partida completa.

<a id="finales-peones"></a>

### Finales de peones de partidas reales

**Objetivo:** Calcula finales con varios peones hasta el resultado.

**Prerrequisitos:** [Convertir una ventaja](#convertir), [Calcular líneas largas](#calculo-largo)

**Pasos del método que entrena:** calcular, evaluar

**Explicación:**

1. Los finales de peones no perdonan: casi siempre hay una sola jugada buena y se puede calcular hasta el final.
2. Entregar peones para que otro pase es un recurso normal cuando los reyes están lejos.
3. Antes de cambiar la última pieza, calcula el final de peones que queda. Es irreversible.
4. Cuenta los movimientos de espera de cada lado: quien se queda sin ellos tiene que mover el rey.

**Ejemplos verificados:**

- El rey negro está más cerca. Aun así, el peón de en medio se entrega y al final nadie alcanza al de la orilla.
  `8/ppp5/8/PPP5/5k2/8/8/7K w - - 0 1`

**Errores típicos:**

- Jugar por intuición en lugar de contar. (cálculo incompleto; repasar: [La carrera del peón](#regla-cuadrado))
- No considerar la entrega de un peón. (candidata omitida)

**Ejercicios:**

- Encontrar la jugada y decir cómo queda la posición. (base de Lichess; con «¿Por qué jugaste eso?»)
- Decidir si se gana o se salva, y jugar la línea. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="finales-torres"></a>

### Finales de torres de partidas reales

**Objetivo:** Pone la torre a trabajar y decide entre atacar, defender o avanzar.

**Prerrequisitos:** [Convertir una ventaja](#convertir), [Finales de torre esenciales](#finales-torre)

**Pasos del método que entrena:** evaluar, candidatas, calcular

**Explicación:**

1. Son los finales que más aparecen. Con material casi igual, decide quién tiene la torre y el rey con más trabajo.
2. La torre va detrás del peón pasado, sea tuyo o del rival.
3. Entregar un peón por actividad suele ser mejor que quedarse defendiendo.
4. Desde lejos la torre da jaques sin que el rey se le acerque. Déjale distancia.

**Ejemplos verificados:**

- La torre se pone detrás del peón pasado.
  `6k1/5pp1/7p/P7/8/2r5/5PPP/3R2K1 w - - 0 1`

**Errores típicos:**

- Poner la torre delante de su propio peón. (concepto faltante; repasar: [Finales de torre esenciales](#finales-torre))
- Defender un peón de forma pasiva cuando se podía contraatacar. (mala evaluación)

**Ejercicios:**

- Encontrar la jugada y decir cómo queda la posición. (base de Lichess; con «¿Por qué jugaste eso?»)
- Decidir si se gana o se salva, y jugar la línea. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="finales-alfiles"></a>

### Finales de alfiles de partidas reales

**Objetivo:** Usa los colores de las casillas y los peones lejanos a tu favor.

**Prerrequisitos:** [Convertir una ventaja](#convertir), [Finales de alfil y caballo](#finales-menores)

**Pasos del método que entrena:** evaluar, calcular

**Explicación:**

1. El alfil trabaja en los dos lados del tablero a la vez. Un peón pasado lejano le da ventaja.
2. Con alfiles del mismo color, pon tus peones en el color contrario y ataca los que el rival dejó en el tuyo.
3. Con alfiles de distinto color, un peón o dos de más muchas veces no bastan.

**Ejemplos verificados:**

- Los dos alfiles van por el mismo color. El peón libre está lejos y el alfil blanco lo acompaña desde el otro lado.
  `6k1/5pp1/3b3p/8/P7/4B3/5PPP/6K1 w - - 0 1`
- Alfiles de distinto color: las blancas tienen un peón de más y no basta.
  `8/8/3k4/3p1b2/3P1P2/3KB3/8/8 w - - 0 1`

**Errores típicos:**

- Poner los peones en el color de tu propio alfil. (concepto faltante; repasar: [Finales de alfil y caballo](#finales-menores))
- Dar por ganado un final de distinto color. (mala evaluación)

**Ejercicios:**

- Encontrar la jugada y decir cómo queda la posición. (base de Lichess; con «¿Por qué jugaste eso?»)
- Decidir si se gana o se salva, y jugar la línea. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="finales-caballos"></a>

### Finales de caballos de partidas reales

**Objetivo:** Aprovecha que el caballo es lento y que sus jaques ganan piezas.

**Prerrequisitos:** [Convertir una ventaja](#convertir), [Finales de alfil y caballo](#finales-menores)

**Pasos del método que entrena:** calcular, evaluar

**Explicación:**

1. Se juegan casi como finales de peones: importan el rey activo y el peón pasado lejano.
2. El peón de la orilla es el que más le cuesta detener al caballo.
3. Con tan pocas piezas, una horquilla decide. Revísala antes de cada jugada de rey, para los dos bandos.

**Ejemplos verificados:**

- El peón avanza a a6 y el caballo negro no llega a detenerlo.
  `6k1/5pp1/6n1/P7/8/1N6/5PP1/6K1 w - - 0 1`

**Errores típicos:**

- Mover el rey a una casilla donde recibe una horquilla. (amenaza no vista; repasar: [La horquilla](#horquilla))
- Creer que el caballo alcanza cualquier peón. (mala evaluación)

**Ejercicios:**

- Encontrar la jugada y decir cómo queda la posición. (base de Lichess; con «¿Por qué jugaste eso?»)
- Decidir si se gana o se salva, y jugar la línea. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="finales-damas"></a>

### Finales de damas de partidas reales

**Objetivo:** Avanza un peón pasado sin caer en jaques sin fin.

**Prerrequisitos:** [Convertir una ventaja](#convertir)

**Pasos del método que entrena:** evaluar, calcular

**Explicación:**

1. Un peón muy avanzado vale más que varios peones atrasados.
2. La dama puede acompañar sola al peón, porque cubre muchas casillas a la vez.
3. La defensa es el jaque sin fin. Quien gana necesita un refugio para su rey; quien pierde busca abrirlo.
4. Ofrecer el cambio de damas es un arma: si el rival tiene que evitarlo, gasta un turno.

**Ejemplos verificados:**

- Las negras tienen más peones, pero el blanco de a6 está a dos pasos.
  `6k1/5pp1/P2q3p/4p3/4p3/1Q5P/5PP1/6K1 w - - 0 1`

**Errores típicos:**

- Contar peones en vez de ver cuál está más cerca. (mala evaluación)
- Avanzar sin pensar en los jaques del rival. (amenaza no vista; repasar: [¿Qué quiere mi rival?](#amenaza))

**Ejercicios:**

- Encontrar la jugada y decir cómo queda la posición. (base de Lichess; con «¿Por qué jugaste eso?»)
- Decidir si se gana o se salva, y jugar la línea. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

## Etapa 7. Principios de apertura

```mermaid
graph TD
  mates_tempranos(["Etapa 3: Mates en las primeras jugadas"])
  rutina(["Etapa 2: El método: pensar antes de mover"])
  enroque(["Etapa 1: El enroque"])
  combinacion(["Etapa 4: Combinar temas"])
  desarrollo["Desarrollo y tiempo"]
  centro["El centro"]
  seguridad_rey["La seguridad del rey"]
  castigar["Castigar errores de apertura"]
  primer_repertorio["Un primer repertorio"]
  punto_debil["El peón que solo cuida el rey"]
  rey_centro["El rey que se quedó en el centro"]
  mates_tempranos --> desarrollo
  rutina --> desarrollo
  desarrollo --> centro
  centro --> seguridad_rey
  enroque --> seguridad_rey
  seguridad_rey --> castigar
  combinacion --> castigar
  castigar --> primer_repertorio
  castigar --> punto_debil
  punto_debil --> rey_centro
  seguridad_rey --> rey_centro
```

<a id="desarrollo"></a>

### Desarrollo y tiempo

**Objetivo:** Saca las piezas con propósito sin perder jugadas.

**Prerrequisitos:** [Mates en las primeras jugadas](#mates-tempranos), [El método: pensar antes de mover](#rutina)

**Pasos del método que entrena:** evaluar

**Términos nuevos:**

- **desarrollo**: Sacar las piezas de su casilla inicial a lugares donde trabajen.
- **tiempo**: En ajedrez, una jugada. Ganas un tiempo si obligas al rival a gastar la suya.

**Explicación:**

1. Al empezar, casi todas tus piezas están encerradas. Cada jugada que saca una pieza nueva te acerca a poder atacar y defender.
2. Primero salen caballos y alfiles, después enrocas y al final conectas las torres. La dama espera: si sale temprano, la atacan y pierdes tiempos.
3. No muevas dos veces la misma pieza sin una razón concreta. Una razón es capturar algo, evitar una pérdida o aprovechar un error.
4. Si desarrollas atacando algo, ganas un tiempo: tú sacas una pieza y el rival solo se defiende.

**Ejemplos verificados:**

- Cf3 saca un caballo y ataca el peón de e5. Desarrolla y crea una amenaza en la misma jugada.
  `rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2`

**Errores típicos:**

- Sacar la dama en las primeras jugadas para buscar un mate rápido. (mala evaluación; repasar: [Mates en las primeras jugadas](#mates-tempranos))
- Mover muchos peones de los lados mientras las piezas siguen en casa. (mala evaluación)

**Ejercicios:**

- Contar qué bando tiene más piezas desarrolladas. (partidas de torneo)
- Encontrar la jugada de desarrollo que eligió un jugador fuerte y decir qué consigue. (partidas de torneo; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="centro"></a>

### El centro

**Objetivo:** Explica qué bando controla e4, d4, e5 y d5 y cómo disputarlo.

**Prerrequisitos:** [Desarrollo y tiempo](#desarrollo)

**Pasos del método que entrena:** evaluar

**Términos nuevos:**

- **control del centro**: Ocupar o atacar las cuatro casillas de en medio: e4, d4, e5 y d5.

**Explicación:**

1. Una pieza en el centro alcanza más casillas y llega rápido a los dos lados. Por eso las primeras jugadas pelean por esas cuatro casillas.
2. Hay dos formas de pelear: ocupar con un peón o atacar desde lejos con peones y piezas.
3. Si el rival ocupa el centro con peones, atácalo con los tuyos. Un peón que ataca a otro obliga a decidir: capturar, avanzar o defender.
4. Antes de avanzar, comprueba que puedes sostener el peón. Un centro que se cae vale menos que uno pequeño y firme.

**Ejemplos verificados:**

- Hay un peón de cada bando en el centro. Los caballos y el alfil lo vigilan desde lejos. Nadie manda todavía.
  `r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R b KQkq - 0 4`

**Errores típicos:**

- Avanzar un peón central que el rival gana en pocas jugadas. (cálculo incompleto; repasar: [Contar atacantes y defensores](#contar))
- Dejar que el rival ocupe todo el centro sin atacarlo. (candidata omitida)

**Ejercicios:**

- Decidir quién controla una casilla central contando atacantes. (partidas de torneo)
- Encontrar el avance central correcto y decir si ocupa o disputa. (partidas de torneo; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="seguridad-rey"></a>

### La seguridad del rey

**Objetivo:** Decide cuándo y hacia dónde enrocar.

**Prerrequisitos:** [El centro](#centro), [El enroque](#enroque)

**Pasos del método que entrena:** evaluar, decidir

**Términos nuevos:**

- **seguridad del rey**: Qué tan difícil es atacar a un rey: peones delante, piezas cerca y pocas líneas abiertas hacia él.
- **peones del enroque**: Los peones que quedan delante del rey enrocado. Lo protegen mientras no se mueven.

**Explicación:**

1. El centro se abre pronto. Un rey que se queda ahí recibe jaques por todos lados.
2. El enroque corto es más rápido y deja al rey más cubierto. El largo lleva la torre al centro, pero el rey queda más expuesto.
3. Antes de elegir lado, mira tres cosas: dónde están completos tus peones, hacia dónde apuntan las piezas rivales y qué columnas están abiertas.
4. Después de enrocar, no muevas los peones del enroque sin motivo: cada avance deja casillas que ya no puedes cuidar.

**Ejemplos verificados:**

- Las blancas ya pueden enrocar corto. Los tres peones de ese lado siguen en su lugar.
  `r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQ - 0 6`

**Errores típicos:**

- Aplazar el enroque para capturar un peón. (mala evaluación)
- Enrocar hacia un lado donde el rival ya tiene piezas apuntando. (amenaza no vista)

**Ejercicios:**

- Decidir si conviene enrocar corto o largo, y por qué. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Comparar qué rey está más seguro. (partidas de torneo)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="castigar"></a>

### Castigar errores de apertura

**Objetivo:** Encuentra la jugada que aprovecha un desarrollo descuidado.

**Prerrequisitos:** [La seguridad del rey](#seguridad-rey), [Combinar temas](#combinacion)

**Pasos del método que entrena:** candidatas

**Términos nuevos:**

- **apertura**: Las primeras jugadas de la partida, mientras los dos bandos sacan sus piezas.

**Explicación:**

1. Los errores de apertura tienen señales: rey en el centro, piezas sin defensa, dama expuesta, casilla junto al rey defendida solo por él.
2. Busca primero jaques y capturas. Con tantas piezas en casa, el rival tiene pocas defensas.
3. Si no hay nada forzado, no inventes. El castigo a una jugada lenta suele ser seguir desarrollando.

**Ejemplos verificados:**

- La casilla f7 solo la defiende el rey. Dxf7 es jaque mate.
  `r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4`

**Errores típicos:**

- Atacar con dos piezas mientras las demás siguen en casa. (mala evaluación)
- Seguir desarrollando de memoria cuando el rival acaba de dejar algo sin defensa. (amenaza no vista)

**Ejercicios:**

- Aprovechar el error y decir qué señal lo delataba. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar el castigo completo contra las mejores respuestas. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="primer-repertorio"></a>

### Un primer repertorio

**Objetivo:** Juega las primeras jugadas por ideas, no de memoria.

**Prerrequisitos:** [Castigar errores de apertura](#castigar)

**Términos nuevos:**

- **repertorio**: Las aperturas que decides jugar siempre, para conocer bien las posiciones que salen de ellas.

**Explicación:**

1. No necesitas saber muchas aperturas. Necesitas pocas y entender para qué sirve cada jugada.
2. Con blancas empezamos con el peón de rey y desarrollo rápido. Con negras respondemos en el centro: peón de rey contra peón de rey, peón de dama contra peón de dama.
3. Si el rival juega algo que no conoces, vuelve a los principios: centro, desarrollo, rey seguro. Y pregunta qué dejó sin defensa.
4. Los nombres sirven para buscar partidas, no para jugar mejor. Aprende primero la idea.

**Ejemplos verificados:**

- La italiana. El peón de c3 prepara avanzar otro peón a d4 y ocupar el centro.
  `r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq - 0 4`

**Errores típicos:**

- Repetir la jugada memorizada cuando el rival cambió la suya. (amenaza no vista; repasar: [Castigar errores de apertura](#castigar))
- Jugar muchas aperturas distintas sin entender ninguna. (concepto faltante)

**Ejercicios:**

- Jugar la siguiente jugada del repertorio y decir qué consigue. (contenido propio; con «¿Por qué jugaste eso?»)
- Responder cuando el rival se sale de la línea con un error. (contenido propio)
- Jugar una línea completa. (contenido propio)

**Criterio de dominio:** 7 de 9 posiciones al primer intento, con los dos colores.

<a id="punto-debil"></a>

### El peón que solo cuida el rey

**Objetivo:** Aprovecha la debilidad de f7 o f2 y protege la tuya.

**Prerrequisitos:** [Castigar errores de apertura](#castigar)

**Pasos del método que entrena:** observar, candidatas, calcular

**Explicación:**

1. En la posición inicial, f7 y f2 son los únicos peones que solo cuida el rey.
2. Un alfil y un caballo apuntando ahí ya son una amenaza seria. Con la dama, más.
3. Entregar una pieza en ese punto solo sirve si recuperas material o si el rey queda expuesto a jaques que puedes calcular.
4. Para no sufrirlo tú: desarrolla, enrócate pronto y cuenta cuántas piezas apuntan a tu peón.

**Ejemplos verificados:**

- El alfil se entrega en f7, el caballo da jaque desde g5 y la dama recupera el alfil.
  `r2qkbnr/ppp1pppp/2np4/8/2B1P1b1/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1`

**Errores típicos:**

- Entregar en f7 sin nada que recuperar. (cálculo incompleto; repasar: [El sacrificio](#sacrificio))
- No contar quién apunta a tu propio peón. (amenaza no vista; repasar: [¿Qué quiere mi rival?](#amenaza))

**Ejercicios:**

- Señalar quién lo cuida y encontrar cómo empieza el ataque. (base de Lichess; con «¿Por qué jugaste eso?»)
- Jugar la línea hasta cobrar. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="rey-centro"></a>

### El rey que se quedó en el centro

**Objetivo:** Abre líneas y suma piezas contra un rey sin enrocar.

**Prerrequisitos:** [El peón que solo cuida el rey](#punto-debil), [La seguridad del rey](#seguridad-rey)

**Pasos del método que entrena:** evaluar, candidatas, calcular

**Explicación:**

1. Un rey en el centro divide sus propias torres y queda en el camino de las columnas que se abren.
2. Contra él, el tiempo vale más que el material. Abrir una columna puede valer un peón o una pieza.
3. Pregunta siempre qué pieza tuya todavía no ataca. Sumarla suele ser más fuerte que un jaque apresurado.

**Ejemplos verificados:**

- Morphy, París 1858: la torre se entrega en d7 y la otra ocupa su lugar.
  `3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 0 1`

**Errores típicos:**

- Cambiar piezas y dejar que el rey se escape. (mala evaluación)
- Atacar con pocas piezas mientras las demás duermen. (candidata omitida; repasar: [Desarrollo y tiempo](#desarrollo))

**Ejercicios:**

- Encontrar cómo empieza el ataque y qué consigue. (base de Lichess; con «¿Por qué jugaste eso?»)
- Llevarlo hasta el final. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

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
  columnas_abiertas --> alfil_o_caballo
  alfil_o_caballo --> cambios_estrategicos
  casillas_debiles --> cambios_estrategicos
  convertir --> cambios_estrategicos
  casillas_debiles --> prevenir
  columnas_abiertas --> prevenir
```

<a id="evaluar-completo"></a>

### Evaluar como un jugador fuerte

**Objetivo:** Evalúa con cinco factores (rey, material, actividad, peones y espacio) y decide cuál pesa más.

**Prerrequisitos:** [Comparar y decidir](#comparar), [La seguridad del rey](#seguridad-rey), [El rey activo](#rey-activo)

**Pasos del método que entrena:** evaluar

**Términos nuevos:**

- **espacio**: Terreno que controlan tus peones avanzados. Quien tiene más, mueve sus piezas con más libertad.

**Explicación:**

1. Recorre siempre la misma lista: seguridad de los reyes, material, actividad de las piezas, peones y espacio.
2. En cada punto anota quién está mejor, o si están iguales. No busques un número todavía.
3. Luego decide cuál pesa más aquí. Con damas y líneas abiertas, el rey manda. En un final, mandan los peones y el rey activo.
4. Las ventajas duran distinto: un ataque se acaba en pocas jugadas; un peón débil puede durar toda la partida.

**Ejemplos verificados:**

- Reyes seguros, peones iguales, y las blancas tienen un caballo de más. El factor que decide es el material.
  `6k1/5ppp/8/8/3N4/8/5PPP/6K1 w - - 0 1`

**Errores típicos:**

- Contar solo las piezas y olvidar lo demás. (mala evaluación; repasar: [Evaluar: ¿quién está mejor?](#evaluar-basico))
- Dar el mismo peso a todos los factores. (mala evaluación)

**Ejercicios:**

- Decir quién está mejor y qué factor lo explica. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Comparar un solo factor entre los dos bandos. (partidas de torneo)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="peor-pieza"></a>

### Mejorar la peor pieza

**Objetivo:** Identifica su pieza menos útil y le encuentra una ruta.

**Prerrequisitos:** [Evaluar como un jugador fuerte](#evaluar-completo)

**Pasos del método que entrena:** evaluar, candidatas

**Términos nuevos:**

- **peor pieza**: La que menos hace en tu posición: tiene pocas casillas útiles y no ataca ni defiende nada importante.

**Explicación:**

1. Cuando no sepas qué jugar, pregunta cuál es tu peor pieza y búscale un lugar mejor. Muchas veces esa es la jugada correcta.
2. Para encontrarla, mira cuántas casillas útiles alcanza cada una. No cuentes las que controla un peón rival.
3. Busca la ruta completa, no solo el primer salto. Un caballo puede necesitar dos o tres jugadas para llegar a donde sirve.
4. Antes de empezar el paseo, comprueba que el rival no tenga nada urgente.

**Ejemplos verificados:**

- El caballo del rincón solo alcanza dos casillas. Cualquier plan empieza por sacarlo de ahí.
  `6k1/5ppp/8/8/8/8/5PPP/N5K1 w - - 0 1`

**Errores típicos:**

- Mover otra vez la pieza que ya estaba bien colocada. (candidata omitida)
- Empezar una maniobra larga con una amenaza rival pendiente. (amenaza no vista; repasar: [El método: pensar antes de mover](#rutina))

**Ejercicios:**

- Señalar la pieza que menos hace. (partidas de torneo)
- Encontrar la jugada que la mejora y decir qué gana. (partidas de torneo; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="columnas-abiertas"></a>

### Columnas abiertas y séptima fila

**Objetivo:** Coloca las torres donde más trabajan.

**Prerrequisitos:** [Evaluar como un jugador fuerte](#evaluar-completo)

**Pasos del método que entrena:** candidatas

**Términos nuevos:**

- **columna abierta**: Columna sin peones de ningún bando. Por ahí entran las torres.
- **columna semiabierta**: Columna donde solo quedan peones del rival. Tu torre los presiona desde lejos.
- **séptima fila**: La segunda fila del rival, donde suelen estar sus peones. Una torre ahí los ataca y encierra al rey.

**Explicación:**

1. Una torre detrás de sus propios peones no hace nada. Necesita una columna libre.
2. Si hay una columna abierta, llega primero. Si los dos la disputan, dobla las torres: una detrás de la otra.
3. La meta es entrar: la séptima fila suele tener peones sin defensa y deja al rey contra el borde.
4. Una columna que no lleva a ninguna casilla de entrada vale poco, aunque esté abierta.

**Ejemplos verificados:**

- La columna c está abierta y la torre la controla. Puede entrar en la séptima fila con Tc7.
  `6k1/pp3pp1/7p/8/8/8/PP3PPP/2R3K1 w - - 0 1`

**Errores típicos:**

- Mover una torre por costumbre a la casilla de al lado del rey. (candidata omitida)
- Intercambiar la única torre activa sin recibir nada. (mala evaluación)

**Ejercicios:**

- Marcar las columnas abiertas y semiabiertas. (partidas de torneo)
- Encontrar la mejor jugada de torre y decir qué consigue. (partidas de torneo; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="casillas-debiles"></a>

### Casillas débiles

**Objetivo:** Detecta una casilla que ningún peón puede defender y la ocupa.

**Prerrequisitos:** [Evaluar como un jugador fuerte](#evaluar-completo)

**Pasos del método que entrena:** observar

**Términos nuevos:**

- **casilla débil**: Casilla que ya ningún peón de ese bando puede defender.
- **puesto avanzado**: Casilla débil del rival donde tu pieza se instala apoyada por un peón tuyo.

**Explicación:**

1. Los peones no retroceden. Cada avance deja atrás casillas que ese peón ya no defenderá.
2. Para saber si una casilla es débil, mira las dos columnas vecinas: ¿queda algún peón rival que pueda llegar a atacarla?
3. Un caballo en un puesto avanzado, apoyado por un peón, puede valer tanto como una torre. Nadie lo echa sin entregar algo.
4. Cuida las tuyas: antes de avanzar un peón, mira qué deja sin defensa.

**Ejemplos verificados:**

- Ningún peón negro puede defender d5: no hay en la columna c y el de e ya pasó. El caballo entra ahí apoyado por el peón de e4.
  `6k1/5ppp/p2p4/4p3/4P3/2N5/PP3PPP/6K1 w - - 0 1`

**Errores típicos:**

- Llamar débil a una casilla que un peón todavía puede defender. (concepto faltante)
- Avanzar los peones junto al propio rey sin necesidad. (mala evaluación; repasar: [La seguridad del rey](#seguridad-rey))

**Ejercicios:**

- Decidir si una casilla es débil y por qué. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Llevar una pieza al puesto avanzado. (partidas de torneo)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="alfil-o-caballo"></a>

### ¿Alfil o caballo?

**Objetivo:** Decide qué pieza conservar según la posición.

**Prerrequisitos:** [Mejorar la peor pieza](#peor-pieza), [Columnas abiertas y séptima fila](#columnas-abiertas)

**Pasos del método que entrena:** decidir

**Términos nuevos:**

- **pieza menor**: Un alfil o un caballo. Valen casi lo mismo, pero trabajan distinto.

**Explicación:**

1. El alfil es mejor con líneas abiertas y peones en los dos lados. El caballo, con posiciones cerradas y un puesto fijo.
2. Un alfil detrás de peones propios fijos en su color es malo: no puede pasar por ellos.
3. Dos alfiles juntos cubren los dos colores y suelen valer un poco más que otra pareja. No los entregues gratis.
4. La pregunta no es cuál vale más en general, sino cuál trabaja más en esta posición y en la que viene.

**Ejemplos verificados:**

- El alfil va por casillas oscuras y sus propios peones de c3, d4 y e5 están en ese color. Es un alfil malo.
  `6k1/6pp/4p3/3pP3/2pP4/2P5/5BPP/6K1 w - - 0 1`

**Errores típicos:**

- Cambiar siempre el caballo por el alfil, o al revés, por costumbre. (mala evaluación)
- No ver que el intercambio le abre una columna al rival. (cálculo incompleto; repasar: [Columnas abiertas y séptima fila](#columnas-abiertas))

**Ejercicios:**

- Decidir si conviene intercambiar alfil por caballo. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Encontrar la mejor jugada cuando ese intercambio es posible. (partidas de torneo)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="cambios-estrategicos"></a>

### Qué intercambiar y qué conservar

**Objetivo:** Justifica un intercambio por la posición que resulta, no por los puntos.

**Prerrequisitos:** [¿Alfil o caballo?](#alfil-o-caballo), [Casillas débiles](#casillas-debiles), [Convertir una ventaja](#convertir)

**Pasos del método que entrena:** evaluar, decidir

**Términos nuevos:**

- **intercambio favorable**: Intercambio parejo en puntos que te deja una posición mejor que la de antes.

**Explicación:**

1. En un intercambio parejo desaparecen dos piezas iguales. La pregunta es cuál trabajaba más.
2. Intercambia tu pieza mala por una buena del rival. Conserva la que ataca y elimina la que defiende.
3. Si tienes menos espacio, intercambiar te libera. Si tienes más, evítalo: las piezas rivales se estorban entre ellas.
4. Si te atacan, busca intercambiar damas o las piezas que apuntan a tu rey.

**Ejemplos verificados:**

- Las torres se miran, pero aquí no hay intercambio: Txd8 es jaque mate. Antes de pensar en lo que queda, revisa si hay algo inmediato.
  `3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1`

**Errores típicos:**

- Intercambiar solo para simplificar cuando no se tiene ventaja. (mala evaluación)
- Evitar un intercambio que quita la única pieza activa del rival. (candidata omitida)

**Ejercicios:**

- Decidir si intercambiar o conservar, y por qué. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Encontrar la mejor jugada cuando el intercambio no conviene. (partidas de torneo)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="prevenir"></a>

### Prevenir antes de atacar

**Objetivo:** Encuentra el plan del rival y lo frena a tiempo.

**Prerrequisitos:** [Casillas débiles](#casillas-debiles), [Columnas abiertas y séptima fila](#columnas-abiertas)

**Pasos del método que entrena:** observar, candidatas

**Términos nuevos:**

- **profilaxis**: Jugada que frena lo que el rival quiere hacer, antes de que lo haga.

**Explicación:**

1. Imagina que le regalas un turno al rival. ¿Qué jugaría? Eso es lo que quiere.
2. Si esa jugada mejora mucho su posición, frénala. Si no, sigue con lo tuyo.
3. La mejor prevención también hace algo por ti: defiende y activa una pieza al mismo tiempo.
4. No se trata de tener miedo. Se trata de quitar la única idea buena del rival y dejarlo sin plan.

**Ejemplos verificados:**

- Las blancas amenazan Tb8 mate. Una jugada como h6 da una casilla de escape y quita la amenaza.
  `6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1`

**Errores típicos:**

- Pensar solo en el plan propio. (amenaza no vista; repasar: [El método: pensar antes de mover](#rutina))
- Gastar una jugada en frenar algo que no era peligroso. (mala evaluación)

**Ejercicios:**

- Decir qué jugaría el rival si le tocara otra vez. (partidas de torneo)
- Encontrar la jugada que lo frena y decir cómo. (partidas de torneo; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

## Etapa 9. Planes y estructuras de peones

```mermaid
graph TD
  evaluar_completo(["Etapa 8: Evaluar como un jugador fuerte"])
  columnas_abiertas(["Etapa 8: Columnas abiertas y séptima fila"])
  peor_pieza(["Etapa 8: Mejorar la peor pieza"])
  prevenir(["Etapa 8: Prevenir antes de atacar"])
  castigar(["Etapa 7: Castigar errores de apertura"])
  cambios_estrategicos(["Etapa 8: Qué intercambiar y qué conservar"])
  combinacion(["Etapa 4: Combinar temas"])
  mate_torre_alfil(["Etapa 4: Mates de torre y alfil"])
  mate_alfiles(["Etapa 4: Mates de dos alfiles"])
  estructura["Leer una estructura de peones"]
  crear_plan["De la evaluación al plan"]
  rupturas["Rupturas de peones"]
  estructuras_tipicas["Planes por estructura"]
  ataque_rey["Atacar al rey"]
  ataque_enroque_corto["Contra el enroque corto"]
  ataque_enroque_largo["Contra el enroque largo"]
  evaluar_completo --> estructura
  columnas_abiertas --> estructura
  estructura --> crear_plan
  peor_pieza --> crear_plan
  prevenir --> crear_plan
  crear_plan --> rupturas
  rupturas --> estructuras_tipicas
  castigar --> estructuras_tipicas
  cambios_estrategicos --> estructuras_tipicas
  crear_plan --> ataque_rey
  combinacion --> ataque_rey
  ataque_rey --> ataque_enroque_corto
  mate_torre_alfil --> ataque_enroque_corto
  ataque_enroque_corto --> ataque_enroque_largo
  mate_alfiles --> ataque_enroque_largo
```

<a id="estructura"></a>

### Leer una estructura de peones

**Objetivo:** Reconoce peones aislados, doblados y retrasados y qué implica cada uno.

**Prerrequisitos:** [Evaluar como un jugador fuerte](#evaluar-completo), [Columnas abiertas y séptima fila](#columnas-abiertas)

**Pasos del método que entrena:** evaluar

**Términos nuevos:**

- **estructura de peones**: El dibujo que forman los peones de los dos bandos. Cambia despacio y decide los planes.
- **peón aislado**: Peón sin compañeros en las columnas vecinas. Ningún peón lo puede defender.
- **peones doblados**: Dos peones del mismo bando en la misma columna. Se estorban al avanzar.
- **peón retrasado**: Peón que se quedó atrás de sus vecinos y no puede avanzar sin que un peón rival lo capture.

**Explicación:**

1. Las piezas van y vienen. Los peones se quedan. Por eso su dibujo dice qué planes tienen sentido.
2. Un peón aislado obliga a defenderlo con piezas. A cambio, suele dejar columnas abiertas a los lados.
3. Dos peones doblados avanzan mal y protegen menos. A veces compensan con una columna abierta.
4. Un peón retrasado es un blanco fijo, y la casilla delante de él es débil.
5. Una debilidad solo importa si el rival puede atacarla. Pregunta siempre: ¿con qué la van a presionar?

**Ejemplos verificados:**

- El peón de d5 está aislado: no hay peones negros en las columnas c ni e.
  `6k1/pp3ppp/8/3p4/8/8/PP2PPPP/6K1 w - - 0 1`

**Errores típicos:**

- Llamar aislado a un peón que tiene un compañero en la columna vecina. (concepto faltante)
- Aceptar una debilidad sin recibir actividad a cambio. (mala evaluación)

**Ejercicios:**

- Marcar los peones débiles de un bando. (partidas de torneo)
- Decir qué debilidad tiene una posición y qué implica. (partidas de torneo; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 8 posiciones nuevas al primer intento.

<a id="crear-plan"></a>

### De la evaluación al plan

**Objetivo:** Convierte la evaluación en un plan de pocas jugadas con un objetivo claro.

**Prerrequisitos:** [Leer una estructura de peones](#estructura), [Mejorar la peor pieza](#peor-pieza), [Prevenir antes de atacar](#prevenir)

**Pasos del método que entrena:** evaluar, decidir

**Términos nuevos:**

- **plan**: Una meta concreta y las dos o tres jugadas que te acercan a ella.

**Explicación:**

1. Un plan de pocas jugadas responde tres preguntas: qué quiero, con qué pieza y qué hará el rival mientras tanto.
2. Sale de la evaluación. Si tu ventaja es una columna, ocúpala. Si es una casilla, lleva una pieza. Si no hay ventaja, mejora tu peor pieza.
3. No hace falta ver veinte jugadas. Basta con una meta y la primera jugada correcta. Después vuelves a evaluar.
4. Si el rival cambia la posición, cambia el plan. Aferrarse a uno viejo es un error común.

**Ejemplos verificados:**

- Evaluación: tienes una torre de más y una columna abierta. Plan: entrar en la séptima fila y capturar peones.
  `6k1/pp3pp1/7p/8/8/8/PP3PPP/3R2K1 w - - 0 1`

**Errores típicos:**

- Jugar movimientos sueltos que no apuntan a la misma meta. (mala evaluación)
- Seguir un plan sin mirar qué cambió con la última jugada. (amenaza no vista; repasar: [El método: pensar antes de mover](#rutina))

**Ejercicios:**

- Elegir la meta que corresponde a la posición y su primera jugada. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Mezclar todas las ideas de estrategia sin saber cuál toca. (partidas de torneo)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento, mezcladas.

<a id="rupturas"></a>

### Rupturas de peones

**Objetivo:** Prepara y elige el momento de abrir la posición.

**Prerrequisitos:** [De la evaluación al plan](#crear-plan)

**Pasos del método que entrena:** calcular, decidir

**Términos nuevos:**

- **ruptura**: Avance de peón que ataca a un peón rival para abrir líneas o cambiar la estructura.

**Explicación:**

1. Cuando las posiciones se cierran, las piezas no pasan. Solo un peón puede abrir camino: eso es una ruptura.
2. Busca qué peones rivales puede atacar un peón tuyo. Suelen ser dos o tres posibilidades en cada posición.
3. Prepárala: coloca antes las piezas que aprovecharán las líneas que se abren.
4. Abre la posición cuando tus piezas estén mejor colocadas o el rey rival esté en peligro. Si no, espera.
5. Calcula las tres respuestas: que capture, que avance y que no haga nada.

**Ejemplos verificados:**

- El avance a5 no ataca ningún peón: no es ruptura. El rival no tiene que decidir nada.
  `6k1/1p3ppp/p2p4/3P4/P7/8/1P3PPP/6K1 w - - 0 1`

**Errores típicos:**

- Romper antes de terminar el desarrollo. (mala evaluación; repasar: [Desarrollo y tiempo](#desarrollo))
- Calcular solo la captura y no el avance rival. (cálculo incompleto)

**Ejercicios:**

- Encontrar la ruptura correcta y decir a qué peón ataca. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Marcar los avances que serían una ruptura. (partidas de torneo)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="estructuras-tipicas"></a>

### Planes por estructura

**Objetivo:** Asocia estructuras frecuentes con los planes de ambos bandos.

**Prerrequisitos:** [Rupturas de peones](#rupturas), [Castigar errores de apertura](#castigar), [Qué intercambiar y qué conservar](#cambios-estrategicos)

**Pasos del método que entrena:** evaluar

**Términos nuevos:**

- **estructura de Carlsbad**: Peón blanco en d4 y peones negros en c6 y d5, con la columna c semiabierta para las blancas y la e para las negras.
- **peones colgantes**: Dos peones vecinos en c4 y d4, sin compañeros a los lados.
- **erizo**: Peones rivales en c4 y e4 contra una posición replegada y sin peón en la columna c.

**Explicación:**

1. Muchas aperturas distintas terminan en el mismo dibujo de peones. Si conoces el dibujo, conoces los planes.
2. Peón de dama aislado: quien lo tiene busca actividad y ataque. El rival lo bloquea y cambia piezas.
3. Carlsbad: las blancas avanzan peones en el lado de dama para crear un peón débil en c6. Las negras buscan el centro y el lado de rey.
4. Peones colgantes: avanzados y apoyados controlan mucho; si los detienen, son dos blancos.
5. Centro cerrado: cada bando juega en el lado hacia donde apuntan sus peones.
6. Erizo: las blancas tienen espacio. Las negras esperan el momento de avanzar el peón de b o el de d.

**Ejemplos verificados:**

- Estructura de Carlsbad. El avance del peón blanco de b hasta b5 ataca el peón de c6.
  `6k1/pp3ppp/2p5/3p4/3P4/4P3/PP3PPP/6K1 w - - 0 1`

**Errores típicos:**

- Jugar el plan de una estructura en otra que solo se parece. (mala evaluación)
- Cambiar piezas cuando se tiene el peón aislado. (mala evaluación; repasar: [Qué intercambiar y qué conservar](#cambios-estrategicos))

**Ejercicios:**

- Reconocer la estructura y elegir el plan de quien juega. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Encontrar la mejor jugada en cada estructura. (partidas de torneo)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="ataque-rey"></a>

### Atacar al rey

**Objetivo:** Decide si un ataque está justificado y suma piezas antes de lanzarlo.

**Prerrequisitos:** [De la evaluación al plan](#crear-plan), [Combinar temas](#combinacion)

**Pasos del método que entrena:** evaluar, calcular, decidir

**Términos nuevos:**

- **mayoría de atacantes**: Tener más piezas apuntando a la zona del rey que las que el rival tiene para defenderla.

**Explicación:**

1. Un ataque se justifica con números: cuenta tus piezas que llegan a la zona del rey y las que la defienden. Sin mayoría de atacantes, primero trae más.
2. Busca la señal en el rey: peones avanzados, líneas abiertas, un defensor importante que puedes eliminar.
3. Si los reyes están en lados distintos, los peones también atacan. Gana quien llega primero.
4. Un centro cerrado favorece al que ataca por un lado. Si el centro se abre, el rival contraataca por ahí.
5. Los sacrificios funcionan cuando cada jugada siguiente es forzada. Calcula hasta el final.

**Ejemplos verificados:**

- Dama, alfil y caballo apuntan al rey y nadie lo ayuda. Hay mayoría de atacantes.
  `6k1/5ppp/8/6NQ/8/3B4/5PPP/6K1 w - - 0 1`

**Errores típicos:**

- Atacar con dos piezas contra tres defensores. (mala evaluación)
- Sacrificar sin ver la jugada tranquila que defiende. (cálculo incompleto; repasar: [El sacrificio](#sacrificio))

**Ejercicios:**

- Encontrar la jugada que empieza el ataque y contar atacantes. (base de Lichess; con «¿Por qué jugaste eso?»)
- Decidir si un ataque funciona o tiene defensa. (base de Lichess)
- Llevar el ataque hasta el final. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="ataque-enroque-corto"></a>

### Contra el enroque corto

**Objetivo:** Encuentra el punto de entrada contra un rey enrocado corto.

**Prerrequisitos:** [Atacar al rey](#ataque-rey), [Mates de torre y alfil](#mate-torre-alfil)

**Pasos del método que entrena:** evaluar, candidatas, calcular

**Explicación:**

1. Los puntos de entrada se repiten: h7, g7 y f7. Cada uno pide piezas distintas.
2. El caballo que está delante del rey es su mejor guardián. Sin él, h7 queda débil.
3. Cada peón que el rival movió junto a su rey deja casillas que ya no puede cuidar.
4. La entrega del alfil en h7 es la más conocida. Solo funciona si el caballo y la dama llegan de inmediato.

**Ejemplos verificados:**

- El alfil se entrega en h7. El caballo y la dama llegan antes que los defensores.
  `rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1`

**Errores típicos:**

- Entregar en h7 de memoria, sin calcular a dónde va el rey. (cálculo incompleto)
- Olvidar que el rival contraataca en el centro. (amenaza no vista; repasar: [Atacar al rey](#ataque-rey))

**Ejercicios:**

- Encontrar cómo empieza el ataque y qué consigue. (base de Lichess; con «¿Por qué jugaste eso?»)
- Llevarlo hasta el final. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="ataque-enroque-largo"></a>

### Contra el enroque largo

**Objetivo:** Encuentra el punto de entrada contra un rey enrocado largo.

**Prerrequisitos:** [Contra el enroque corto](#ataque-enroque-corto), [Mates de dos alfiles](#mate-alfiles)

**Pasos del método que entrena:** evaluar, candidatas, calcular

**Explicación:**

1. Después de enrocar largo, el rey deja sin cuidado el peón de la orilla. Muchos jugadores gastan un turno en acercarse a él.
2. La columna c y las dos diagonales hacia el rey son los caminos más frecuentes.
3. Con enroques en lados distintos, los dos atacan. Cuenta turnos: si vas un paso atrás, primero frena al rival.

**Ejemplos verificados:**

- La dama se entrega en c6 para abrir la diagonal y el alfil da mate en a6.
  `2kr3r/pp1n1p1q/2p5/8/5B2/2Q5/4BPPP/6K1 w - - 0 1`

**Errores típicos:**

- Atacar sin contar cuánto tarda el ataque del rival. (amenaza no vista)
- No considerar la entrega que abre la diagonal. (candidata omitida; repasar: [Mates de dos alfiles](#mate-alfiles))

**Ejercicios:**

- Encontrar cómo empieza el ataque y qué consigue. (base de Lichess; con «¿Por qué jugaste eso?»)
- Llevarlo hasta el final. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

## Etapa 10. Análisis de partidas

```mermaid
graph TD
  crear_plan(["Etapa 9: De la evaluación al plan"])
  comparar(["Etapa 5: Comparar y decidir"])
  primer_repertorio(["Etapa 7: Un primer repertorio"])
  estructuras_tipicas(["Etapa 9: Planes por estructura"])
  analizar_solo["Analizar primero sin computadora"]
  usar_motor["Usar el motor para aprender"]
  patrones_error["Encontrar sus errores repetidos"]
  partidas_modelo["Estudiar partidas modelo"]
  crear_plan --> analizar_solo
  comparar --> analizar_solo
  analizar_solo --> usar_motor
  usar_motor --> patrones_error
  primer_repertorio --> patrones_error
  usar_motor --> partidas_modelo
  estructuras_tipicas --> partidas_modelo
```

<a id="analizar-solo"></a>

### Analizar primero sin computadora

**Objetivo:** Anota qué pensó en cada momento crítico antes de ver a Stockfish.

**Prerrequisitos:** [De la evaluación al plan](#crear-plan), [Comparar y decidir](#comparar)

**Pasos del método que entrena:** revisar

**Términos nuevos:**

- **momento crítico**: Punto de la partida donde una sola decisión cambia quién está mejor.

**Explicación:**

1. Una partida tiene muchas jugadas y pocos momentos críticos. Aprendes más de tres momentos bien estudiados que de cuarenta jugadas revisadas a la carrera.
2. Primero trabaja sin ayuda. Recorre la partida y marca dónde cambió la situación, dónde dudaste y dónde te sorprendió el rival.
3. En cada momento anota lo que pensaste entonces: qué candidatas viste, qué respuesta esperabas y por qué elegiste.
4. Solo después compara con la computadora. Lo valioso no es la jugada correcta, sino saber qué parte de tu pensamiento falló.

**Ejemplos verificados:**

- Momento crítico: las blancas amenazan mate. Una jugada que no lo atienda pierde de inmediato.
  `6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1`

**Errores típicos:**

- Abrir la computadora antes de haber pensado. (concepto faltante)
- Revisar solo la última jugada de la derrota, cuando el error vino antes. (mala evaluación)

**Ejercicios:**

- Señalar en un tramo de partida la jugada que cambió el resultado. (partidas de torneo)
- Anotar candidatas y encontrar lo que debió jugarse. (partidas de torneo; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 6 de 8 tramos nuevos al primer intento.

<a id="usar-motor"></a>

### Usar el motor para aprender

**Objetivo:** Traduce una evaluación numérica a una idea que pueda explicar.

**Prerrequisitos:** [Analizar primero sin computadora](#analizar-solo)

**Pasos del método que entrena:** evaluar, revisar

**Términos nuevos:**

- **motor**: Programa que calcula jugadas. Stockfish es un motor.

**Explicación:**

1. El motor da un número: positivo si están mejor las blancas, negativo si están mejor las negras. Uno equivale más o menos a un peón.
2. El número no explica nada. Tu trabajo es traducirlo: ¿qué factor lo causa?, ¿qué plan sale de ahí?
3. Las diferencias pequeñas no importan. Dos jugadas separadas por unas décimas son iguales para una persona: elige la que entiendes.
4. Cuando no entiendas una jugada del motor, juega contra ella: haz tu respuesta y mira cómo te castiga.

**Ejemplos verificados:**

- El motor da una ventaja decisiva a las blancas. Traducción: tienen un caballo de más y nadie lo compensa.
  `6k1/5ppp/8/8/3N4/8/5PPP/6K1 w - - 0 1`

**Errores típicos:**

- Memorizar la jugada del motor sin saber qué idea tiene. (concepto faltante)
- Tratar como error una jugada casi igual de buena. (mala evaluación)

**Ejercicios:**

- Traducir el número a palabras y decir qué factor lo explica. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Decidir si una diferencia merece atención. (partidas de torneo)
- Explicar la idea de una jugada recomendada. (partidas de torneo)

**Criterio de dominio:** 7 de 9 posiciones nuevas al primer intento.

<a id="patrones-error"></a>

### Encontrar sus errores repetidos

**Objetivo:** Agrupa sus errores por paso del método y elige qué entrenar.

**Prerrequisitos:** [Usar el motor para aprender](#usar-motor), [Un primer repertorio](#primer-repertorio)

**Pasos del método que entrena:** revisar

**Términos nuevos:**

- **error repetido**: La misma clase de fallo en varias partidas, aunque las posiciones sean distintas.

**Explicación:**

1. Dos errores en posiciones distintas pueden tener la misma causa. Si arreglas la causa, desaparecen los dos.
2. Clasifica cada error por el paso que falló: no viste una amenaza, dejaste algo sin defensa al mover, no viste tu oportunidad, o juzgaste mal la posición.
3. Con diez errores ya se ve un error repetido. Entrena ese, no todos a la vez.
4. La causa que más puntos cuesta va primero, aunque otra te parezca más interesante.

**Ejemplos verificados:**

- El alfil está clavado contra el rey y la torre lo ataca. Quien pierde piezas así una y otra vez no necesita más aperturas: necesita mirar amenazas.
  `4k3/8/8/3r4/8/8/3B4/3K4 w - - 0 1`

**Errores típicos:**

- Culpar a la apertura de una pieza perdida en la jugada treinta. (mala evaluación)
- Cambiar de tema de estudio cada semana. (concepto faltante)

**Ejercicios:**

- Clasificar un error real por el paso que falló. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Leer una lista de errores y elegir qué entrenar primero. (contenido propio)

**Criterio de dominio:** 7 de 8 casos nuevos al primer intento.

<a id="partidas-modelo"></a>

### Estudiar partidas modelo

**Objetivo:** Predice las jugadas de una partida de alto nivel y compara sus razones.

**Prerrequisitos:** [Usar el motor para aprender](#usar-motor), [Planes por estructura](#estructuras-tipicas)

**Pasos del método que entrena:** evaluar, candidatas

**Términos nuevos:**

- **partida modelo**: Partida bien jugada que muestra con claridad cómo se lleva un plan de principio a fin.

**Explicación:**

1. Mirar una partida pasando jugadas enseña poco. Predecir cada jugada antes de verla enseña mucho, porque te obliga a decidir.
2. Tapa la continuación, decide en serio y anota tu razón. Después mira qué jugó el maestro.
3. Si acertaste, compara las razones. Si no, busca qué vio que tú no viste.
4. Elige partidas con estructuras que tú juegas. Así cada plan te servirá pronto.

**Ejemplos verificados:**

- Antes de mirar la respuesta pregunta: ¿qué pieza trabaja más y a dónde puede entrar?
  `6k1/pp3pp1/7p/8/8/8/PP3PPP/2R3K1 w - - 0 1`

**Errores típicos:**

- Pasar las jugadas rápido y creer que se entendieron. (concepto faltante)
- Copiar un plan en una estructura distinta. (mala evaluación; repasar: [Planes por estructura](#estructuras-tipicas))

**Ejercicios:**

- Predecir la jugada de quien ganó en el momento decisivo. (partidas de torneo)
- Decir qué clase de decisión fue y por qué. (partidas de torneo; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 5 de 8 predicciones nuevas al primer intento. También cuentan las jugadas igual de buenas.

## Etapa 11. Preparación avanzada

```mermaid
graph TD
  partidas_modelo(["Etapa 10: Estudiar partidas modelo"])
  comparar(["Etapa 5: Comparar y decidir"])
  cambios_estrategicos(["Etapa 8: Qué intercambiar y qué conservar"])
  ataque_rey(["Etapa 9: Atacar al rey"])
  prevenir(["Etapa 8: Prevenir antes de atacar"])
  calculo_largo(["Etapa 5: Calcular líneas largas"])
  primer_repertorio(["Etapa 7: Un primer repertorio"])
  estructuras_tipicas(["Etapa 9: Planes por estructura"])
  patrones_error(["Etapa 10: Encontrar sus errores repetidos"])
  decidir_incierto["Decidir sin certeza"]
  tiempo_reloj["Administrar el reloj"]
  transformar["Transformar ventajas"]
  compensacion["Compensación e iniciativa"]
  defensa_dificil["Defender posiciones difíciles"]
  calculo_maestro["Cálculo de nivel maestro"]
  repertorio_propio["Repertorio y preparación propia"]
  plan_entrenamiento["Diseñar tu propio entrenamiento"]
  partidas_modelo --> decidir_incierto
  comparar --> decidir_incierto
  decidir_incierto --> tiempo_reloj
  decidir_incierto --> transformar
  cambios_estrategicos --> transformar
  transformar --> compensacion
  ataque_rey --> compensacion
  compensacion --> defensa_dificil
  prevenir --> defensa_dificil
  calculo_largo --> calculo_maestro
  defensa_dificil --> calculo_maestro
  primer_repertorio --> repertorio_propio
  estructuras_tipicas --> repertorio_propio
  patrones_error --> repertorio_propio
  patrones_error --> plan_entrenamiento
  tiempo_reloj --> plan_entrenamiento
  repertorio_propio --> plan_entrenamiento
  calculo_maestro --> plan_entrenamiento
```

<a id="decidir-incierto"></a>

### Decidir sin certeza

**Objetivo:** Elige con buen criterio cuando no es posible calcularlo todo.

**Prerrequisitos:** [Estudiar partidas modelo](#partidas-modelo), [Comparar y decidir](#comparar)

**Pasos del método que entrena:** decidir

**Términos nuevos:**

- **intuición**: Juicio rápido que nace de haber visto muchas posiciones parecidas. Propone jugadas; el cálculo las revisa.

**Explicación:**

1. Muchas veces hay varias jugadas buenas. Buscar la perfecta gasta tiempo y no cambia el resultado.
2. Usa un orden fijo: tu intuición propone dos o tres, el cálculo descarta las que tienen un problema concreto y tú eliges entre las que quedan.
3. Descartar es más fácil que elegir. Una jugada se descarta con una sola respuesta fuerte del rival.
4. Entre dos que sobreviven, prefiere la que mejora una pieza y te deja opciones.

**Ejemplos verificados:**

- Varias jugadas de desarrollo mantienen el equilibrio. No hay una única respuesta.
  `r1bq1rk1/pp2bppp/2n1pn2/3p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 9`

**Errores típicos:**

- Gastar mucho tiempo entre dos jugadas iguales. (mala evaluación)
- Seguir la intuición sin revisar la respuesta más fuerte. (cálculo incompleto; repasar: [Buscar la mejor respuesta del rival](#mejor-respuesta))

**Ejercicios:**

- Descartar la jugada que tiene un problema concreto y decir cuál. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Elegir una buena jugada cuando hay varias. (partidas de torneo)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="tiempo-reloj"></a>

### Administrar el reloj

**Objetivo:** Reserva el cálculo profundo para los momentos críticos.

**Prerrequisitos:** [Decidir sin certeza](#decidir-incierto)

**Pasos del método que entrena:** decidir

**Términos nuevos:**

- **reloj**: En las partidas con tiempo, cada bando tiene una cantidad fija para todas sus jugadas. Si se te acaba, pierdes.

**Explicación:**

1. El tiempo es un recurso, como el material. Gastarlo donde no hace falta te deja sin él cuando importa.
2. Juega pronto si solo hay una jugada razonable, como una recaptura, o si varias valen lo mismo.
3. Detente cuando una sola jugada mantiene la posición, cuando puedes entregar material o cuando la estructura va a cambiar para siempre.
4. Una guía sencilla: guarda la mitad del tiempo para los momentos críticos y reparte la otra mitad entre las jugadas normales.

**Ejemplos verificados:**

- Hay amenaza de mate: aquí sí conviene detenerse.
  `6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1`

**Errores típicos:**

- Pensar diez minutos una recaptura obligada. (mala evaluación)
- Jugar al instante cuando el rival acaba de crear una amenaza. (amenaza no vista; repasar: [El método: pensar antes de mover](#rutina))

**Ejercicios:**

- Decidir si la posición pide pensar mucho o poco, y por qué. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Repartir el tiempo que queda. (contenido propio)
- Resolver los momentos que sí merecían tiempo. (partidas de torneo)

**Criterio de dominio:** 6 de 8 casos nuevos al primer intento.

<a id="transformar"></a>

### Transformar ventajas

**Objetivo:** Entrega una ventaja a cambio de otra más duradera.

**Prerrequisitos:** [Decidir sin certeza](#decidir-incierto), [Qué intercambiar y qué conservar](#cambios-estrategicos)

**Pasos del método que entrena:** evaluar, decidir

**Términos nuevos:**

- **transformar una ventaja**: Cambiar la ventaja que tienes por otra que dure más o sea más fácil de usar.

**Explicación:**

1. Las ventajas no se guardan: se usan. Un ataque que se frena puede convertirse en un peón de más o en un final ganado.
2. A veces conviene devolver material. Si tienes una pieza de más y te atacan, entrega algo para quitar el ataque y quédate con lo suficiente.
3. Antes de transformar, compara las dos posiciones: la de ahora y la que queda. Solo hazlo si la nueva es más fácil de ganar.
4. Quien quiere conservarlo todo suele perderlo todo.

**Ejemplos verificados:**

- Las blancas intercambian torres. Pierden actividad, pero ganan un final de peones sencillo.
  `3r4/4kpp1/7p/8/8/8/PP3PP1/3R2K1 w - - 0 1`

**Errores típicos:**

- Aferrarse al material extra mientras el rival ataca. (mala evaluación)
- Simplificar a un final que ya no se gana. (mala evaluación; repasar: [Convertir una ventaja](#convertir))

**Ejercicios:**

- Encontrar la jugada que transforma la ventaja y decir qué se entrega. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Decidir si un intercambio ayuda o ayuda al rival. (partidas de torneo)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="compensacion"></a>

### Compensación e iniciativa

**Objetivo:** Evalúa lo que se recibe a cambio del material.

**Prerrequisitos:** [Transformar ventajas](#transformar), [Atacar al rey](#ataque-rey)

**Pasos del método que entrena:** evaluar

**Términos nuevos:**

- **compensación**: Lo que recibes a cambio de tener menos material: ataque, actividad, espacio o debilidades del rival.
- **iniciativa**: Llevar el mando: cada jugada tuya crea una amenaza y el rival solo contesta.

**Explicación:**

1. Tener menos material no siempre es estar peor. Pregunta qué recibes: rey rival expuesto, piezas más activas, espacio o peones débiles.
2. La iniciativa se gasta. Si dejas de crear amenazas, el rival termina de ordenarse y el material cuenta de nuevo.
3. Comprueba la compensación con una pregunta: si el rival tuviera dos jugadas tranquilas, ¿qué te quedaría?
4. Si no puedes señalar nada concreto, no hay compensación: hay un peón menos.

**Ejemplos verificados:**

- Las negras tienen una torre menos y nada a cambio. No hay compensación.
  `6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1`

**Errores típicos:**

- Llamar compensación a una esperanza. (mala evaluación)
- Recuperar el material demasiado pronto y perder la iniciativa. (candidata omitida)

**Ejercicios:**

- Decidir si hay compensación y en qué consiste. (partidas de torneo; con «¿Por qué jugaste eso?»)
- Mantener la iniciativa hasta cobrar. (base de Lichess)

**Criterio de dominio:** 6 de 8 posiciones nuevas al primer intento.

<a id="defensa-dificil"></a>

### Defender posiciones difíciles

**Objetivo:** Pone el mayor número de obstáculos cuando está peor.

**Prerrequisitos:** [Compensación e iniciativa](#compensacion), [Prevenir antes de atacar](#prevenir)

**Pasos del método que entrena:** candidatas, decidir

**Términos nuevos:**

- **recurso defensivo**: Jugada que salva o complica una posición difícil: un contragolpe, un jaque continuo, un bloqueo o un intercambio.

**Explicación:**

1. Estar peor no es estar perdido. El rival todavía tiene que encontrar cada jugada.
2. Pregunta primero qué amenaza exactamente. Muchas veces solo hay una amenaza y una jugada la resuelve.
3. Busca recursos defensivos en este orden: contragolpe con jaque, intercambiar a los atacantes, jaque continuo, bloqueo.
4. Si vas a perder algo, elige qué. Entregar un peón a tiempo puede salvar la partida.

**Ejemplos verificados:**

- La amenaza es una sola: mate en la última fila. Resuelta, la posición es pareja.
  `6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1`

**Errores típicos:**

- Rendirse por dentro y jugar rápido. (mala evaluación)
- Defender todo a la vez y no resolver la amenaza principal. (amenaza no vista)

**Ejercicios:**

- Encontrar la única jugada que salva y decir qué recurso usa. (base de Lichess; con «¿Por qué jugaste eso?»)
- Sostener la defensa durante varias jugadas. (base de Lichess)

**Criterio de dominio:** 5 de 8 posiciones nuevas al primer intento.

<a id="calculo-maestro"></a>

### Cálculo de nivel maestro

**Objetivo:** Resuelve líneas largas con ramas sin mover las piezas.

**Prerrequisitos:** [Calcular líneas largas](#calculo-largo), [Defender posiciones difíciles](#defensa-dificil)

**Pasos del método que entrena:** calcular, decidir

**Términos nuevos:**

- **segunda revisión**: Recorrer otra vez la línea elegida buscando la respuesta que se pasó por alto, antes de mover.

**Explicación:**

1. Son los ejercicios más difíciles del curso. Es normal necesitar diez o quince minutos en uno.
2. Trabaja por capas: candidatas, línea principal de cada una, respuestas que la rompen y comparación.
3. Haz siempre una segunda revisión. Muchos errores de jugadores fuertes no son de profundidad: son de una respuesta omitida en la jugada dos.
4. Pocos y completos valen más que muchos a medias.

**Ejemplos verificados:**

- Caballo con jaque doble, dama entregada y caballo otra vez. La línea entera cabe en la mente si guardas cada posición.
  `r4rk1/5Npp/8/8/8/1Q6/6PP/7K w - - 0 1`

**Errores típicos:**

- Mover en cuanto la primera jugada se ve fuerte. (cálculo incompleto; repasar: [Calcular líneas largas](#calculo-largo))
- No regresar a las otras candidatas cuando la favorita falla. (candidata omitida; repasar: [Buscar candidatas con método](#candidatas-amplias))

**Ejercicios:**

- Resolver la línea completa contra las mejores respuestas. (base de Lichess)
- Encontrar la primera jugada y la respuesta más dura del rival. (base de Lichess; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 5 de 8 posiciones nuevas al primer intento.

<a id="repertorio-propio"></a>

### Repertorio y preparación propia

**Objetivo:** Construye un repertorio conectado con estructuras que entiende.

**Prerrequisitos:** [Un primer repertorio](#primer-repertorio), [Planes por estructura](#estructuras-tipicas), [Encontrar sus errores repetidos](#patrones-error)

**Pasos del método que entrena:** revisar

**Términos nuevos:**

- **preparación**: Trabajo que haces antes de la partida: qué vas a jugar, qué suele responder el rival y qué plan sigue.

**Explicación:**

1. Un repertorio no es una lista de jugadas. Es una lista de posiciones que sabes jugar.
2. Para cada apertura escribe tres cosas: la línea principal, la estructura que resulta y el plan de los dos bandos.
3. Amplía donde pierdes, no donde te diviertes. Tus partidas dicen qué respuesta te falta.
4. Repasa con posiciones, no leyendo. Si no recuerdas una jugada, reconstruye la idea.

**Ejemplos verificados:**

- A esta estructura se llega desde el gambito de dama y desde la Caro-Kann. Estudiarla una vez sirve para las dos.
  `6k1/pp3ppp/2p5/3p4/3P4/4P3/PP3PPP/6K1 w - - 0 1`

**Errores típicos:**

- Estudiar veinte jugadas de una línea que casi nadie juega. (mala evaluación)
- Cambiar de apertura después de cada derrota. (concepto faltante; repasar: [Encontrar sus errores repetidos](#patrones-error))

**Ejercicios:**

- Al terminar una línea, elegir el plan que sigue. (contenido propio)
- Elegir qué parte del repertorio ampliar según los resultados. (contenido propio)
- Jugar las líneas completas y responder a las sorpresas, y decir para qué sirve cada jugada. (contenido propio; con «¿Por qué jugaste eso?»)

**Criterio de dominio:** 7 de 9 al primer intento.

<a id="plan-entrenamiento"></a>

### Diseñar tu propio entrenamiento

**Objetivo:** Mantiene un ciclo de juego, análisis y corrección con metas medibles.

**Prerrequisitos:** [Encontrar sus errores repetidos](#patrones-error), [Administrar el reloj](#tiempo-reloj), [Repertorio y preparación propia](#repertorio-propio), [Cálculo de nivel maestro](#calculo-maestro)

**Pasos del método que entrena:** revisar

**Términos nuevos:**

- **ciclo de entrenamiento**: Jugar, analizar, elegir un error, practicarlo y volver a jugar para ver si cambió.

**Explicación:**

1. El curso termina, pero el entrenamiento no. Desde aquí lo diriges tú con un ciclo de entrenamiento: jugar, analizar, practicar y comprobar.
2. Una meta sirve si se puede medir: cuánto, de qué y para cuándo. «Mejorar en finales» no se puede comprobar.
3. Si cumples la meta, pasa al siguiente error. Si te quedas cerca, sigue. Si estás lejos, baja la dificultad: el material no era para tu nivel.
4. Practica mezclado y espaciado. Cuesta más y se recuerda mejor que repetir lo mismo muchas veces en un día.
5. Llegar a nivel de maestro toma años de juego y análisis contra rivales fuertes. Este curso te da el método; las partidas ponen lo demás.

**Ejemplos verificados:**

- Meta medible: dar este mate en una jugada, diez veces de diez, en menos de un minuto.
  `6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1`

**Errores típicos:**

- Practicar solo lo que ya sale bien. (mala evaluación)
- Jugar muchas partidas rápidas sin analizar ninguna. (concepto faltante; repasar: [Analizar primero sin computadora](#analizar-solo))

**Ejercicios:**

- Reconocer una meta medible y decir por qué lo es. (contenido propio; con «¿Por qué jugaste eso?»)
- Decidir el siguiente paso según el resultado de la práctica. (contenido propio)
- Resolver posiciones mezcladas de todo el curso. (partidas de torneo)

**Criterio de dominio:** 7 de 9 al primer intento, con posiciones mezcladas de las etapas anteriores.
