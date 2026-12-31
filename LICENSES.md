# Licencias

Revisado el 30 de diciembre de 2026. Es una lectura técnica de las licencias, no asesoría legal.

## Conclusión

Todo el código de la app se publica bajo **GPL-3.0-or-later**. El texto está en [LICENSE](LICENSE). Tres piezas centrales usan GPL (Stockfish, chessops y chessground), y chessops y chessground se integran en el mismo programa. Una licencia cerrada o solo MIT para la app no sería compatible.

En la práctica:

- **Uso solo tuyo:** no hay obligación de publicar nada.
- **Si otra persona abre la app desplegada:** su navegador recibe una copia del programa. Debes darle acceso al código fuente correspondiente y a la licencia.
- Se permite cobrar. No se permite impedir que otros copien, modifiquen o compartan el código.
- La GPL no alcanza a tu progreso ni al archivo JSON que exportas.

## Lo que se entrega al navegador

| Componente | Versión | Licencia | Compatible con GPLv3 | Obligación |
| --- | --- | --- | --- | --- |
| Stockfish.js, edición lite de un hilo | 19.0.2 | GPL-3.0 | Sí | Licencia, avisos y código fuente exacto |
| Red neuronal incluida en Stockfish | la del paquete | Se distribuye con Stockfish; datos de entrenamiento de Leela Chess Zero bajo ODbL | Sí | Mencionar el origen |
| chessops | 0.15.2 | GPL-3.0-or-later | Sí | Licencia y código fuente |
| @lichess-org/chessground | 10.1.1 | GPL-3.0-or-later | Sí | Licencia y código fuente |
| Piezas cburnett, de Colin M. L. Burnett | incluidas en chessground | GPL-2.0-or-later | Sí, usando la opción «o posterior» | Atribución y licencia |
| Icono de la app: caballo de cburnett sobre fondo verde | propio de este repositorio | GPL-2.0-or-later, usado como GPL-3.0 | Sí | Atribución y licencia |
| Preact | 11.3.0 | MIT | Sí | Conservar el aviso |
| ts-fsrs (repaso espaciado) | 5.4.2 | MIT | Sí | Conservar el aviso |
| idb | 8.0.4 | ISC | Sí | Conservar el aviso |
| Atkinson Hyperlegible Next, del Braille Institute | 6.0.0 (paquete de Fontsource) | OFL-1.1 | Sí, se distribuye junto a la app | Conservar la licencia; no venderla por separado |
| Iconos Material Symbols (Rounded), de Google | trazos copiados en `src/ui/iconos.ts` | Apache-2.0 | Sí | Conservar la licencia |
| Ejercicios de Lichess | exportación mensual | CC0 | Sí | Ninguna; se dará crédito |
| Posiciones de partidas de torneo difundidas por Lichess | abril a noviembre de 2026 | CC BY-SA 4.0 | Sí, en un solo sentido: lo tomado de ahí puede distribuirse bajo GPLv3 | Atribución, enlace a la licencia y decir que hubo cambios |

## Solo desarrollo

No se entregan al usuario: TypeScript (Apache-2.0), Vite y Vitest (MIT), fake-indexeddb (Apache-2.0), Playwright (Apache-2.0), Wrangler (MIT o Apache-2.0) y chess.js (BSD-2-Clause, para contrastar reglas en pruebas).

El service worker es código propio de este repositorio.

## Servidor opcional

Solo si activas la interpretación de texto libre. `@anthropic-ai/sdk` 1.25.0 (Apache-2.0, compatible con GPLv3) se ejecuta en tu servidor y no llega al navegador. Si compartes el código ya empaquetado de ese servidor, incluye su licencia.

## Cómo se cumple la GPL

1. Archivo `LICENSE` con el texto completo de GPLv3.
2. Pantalla **Acerca de** con licencias, autores y enlace al código fuente. Antes de desplegar, el enlace debe apuntar a la versión exacta y el repositorio debe ser accesible para quien use la app.
3. Los textos de licencia viajan con la app y se pueden leer sin conexión.
4. Se usa el binario de Stockfish sin modificar. Fuente correspondiente: `github.com/nmrugg/stockfish.js`, etiqueta `v19.0.2`, commit `6ab3d63f7fe06d609b113f1caff2eac039542843`.
5. Antes de compartir la app con otras personas, conviene guardar una copia propia de esa fuente. Si el repositorio original desaparece, la obligación sigue siendo tuya.

## Ejercicios de Lichess

- Licencia: CC0. Permite usar, modificar y redistribuir sin pedir permiso.
- Archivo: `lichess_db_puzzle.csv.zst`.
- Columnas actuales: `PuzzleId, FEN, Moves, Rating, RatingDeviation, Popularity, NbPlays, Themes, GameUrl, OpeningTags, DailyDate`.
- El FEN es la posición **antes** de la jugada del rival. La primera jugada de `Moves` es del rival y la solución empieza en la segunda.
- Todas las jugadas de la solución son únicas, salvo en mates en una, donde puede haber varios.
- `Rating` mide la dificultad del ejercicio. La app no lo mostrará como tu Elo.
- La sección **Problemas** usa más de cien mil, escogidos por tema y dificultad. Un proceso propio repasa cada solución con Stockfish antes de publicarla.
- El nombre y el logo de Lichess no se usan como marca.

## Partidas de torneo difundidas por Lichess

- Licencia: CC BY-SA 4.0. Creative Commons declara la GPLv3 compatible con ella, en un solo sentido.
- Archivos: `lichess_db_broadcast_2026-04` a `2026-11`, en `database.lichess.org/#broadcasts`.
- De cada partida se toma una posición, a veces con las cuatro jugadas anteriores. El análisis se rehace con Stockfish y las preguntas son propias.
- Cada posición guarda jugadores, torneo y dirección de la partida. La app los muestra al resolver y **Acerca de** da crédito a la fuente.
- En los ejercicios sobre errores no se guardan los nombres de los jugadores: solo el torneo y la dirección.
- El texto de la licencia viaja con la app en `licencias/cc-by-sa-4.0.txt`.

## Nombres de aperturas

- `lichess-org/chess-openings`, licencia CC0. Los nombres se tradujeron al español en `scripts/nombres-aperturas.ts`.

## Partidas históricas

- Los estudios y «Adivina la jugada» usan partidas jugadas entre el siglo XIX y la actualidad: jugadores, lugar, año, jugadas y resultado. Son hechos, y así los trata la app.
- Se leyeron de colecciones públicas en PGN (`rozim/ChessData` y otras). **No se copió ningún comentario, signo de calificación ni variante** de esas colecciones; los importadores descartan todo lo que no sea una jugada.
- Los comentarios y las variantes de los estudios se escribieron para este proyecto y cada afirmación se comprobó con Stockfish.
- Esas colecciones no declaran una licencia. Si algún país protegiera la compilación como base de datos, el riesgo se reduce porque aquí solo viaja una selección propia y, en el explorador, solo cuentas. Es una valoración del proyecto, no un dictamen legal.

## Tablas de finales

Los resultados exactos de los finales salen de un programa propio (`scripts/tablas/tablas.cpp`). No se usan ni se distribuyen tablas de terceros.

## Piezas descartadas

Varios juegos populares de Lichess (maestro, staunty, cardinal, fresca, california y otros) son CC BY-NC-SA. La restricción no comercial los hace incompatibles con distribuir el conjunto bajo GPL. El juego `staunty` también viene dentro de `cm-chessboard`; hay que evitarlo aunque esa librería sea MIT.

Alternativas compatibles, si no te gusta cburnett: chessnut (Apache-2.0), fantasy (MIT) y rhosgfx (CC0).

## Límites de Cloudflare, plan gratuito

| Límite | Valor | Esta app |
| --- | --- | --- |
| Tamaño por archivo | 25 MiB | Stockfish lite: 1.85 MB |
| Archivos por versión | 20,000 | Se esperan menos de 200 |
| Solicitudes a archivos estáticos | Gratis e ilimitadas | Toda la V1 |
| Solicitudes a código de servidor | 100,000 al día | Cero en V1 |

La versión completa de Stockfish pesa 99 MB y queda descartada.

## Fuentes consultadas

La licencia y el formato de los ejercicios se comprobaron en `database.lichess.org`. El entorno bloquea `developers.cloudflare.com`, así que para Cloudflare revisé el repositorio oficial de su documentación.

- Lichess: `https://database.lichess.org` (6,217,718 ejercicios; archivo de 311 MB) y `lichess-org/database`, `web/index.html.tpl`.
- Piezas: `lichess-org/lila`, `COPYING.md`.
- Stockfish: `official-stockfish/Stockfish`, `README.md`; paquete npm `stockfish@19.0.2`, `README.md` y `Copying.txt`.
- Cloudflare: `cloudflare/cloudflare-docs`, `workers/platform/limits.mdx` y `workers/static-assets/billing-and-limitations.mdx`, revisión del 30 de diciembre de 2026. El límite de 25 MiB coincide con el código de Wrangler 4.177.0.
- Librerías: campo `license` de cada paquete en npm.

## Contenido propio

Las lecciones, explicaciones y posiciones didácticas se escriben para este proyecto. No se copian de Chess.com, libros ni cursos. Los mates y finales elementales son conocimiento común; su redacción es propia.
