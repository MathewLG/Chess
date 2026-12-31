# Maestro

App web personal para aprender ajedrez desde cero. Nombre provisional.

Incluye 110 lecciones en once etapas, de las reglas a la preparación avanzada, con diagnóstico inicial y repaso espaciado. Además tiene más de cien mil problemas con dificultad que se ajusta, estudios a fondo, partidas históricas para adivinar la jugada, un explorador de aperturas y partidas contra Stockfish con evaluación y calificación de cada jugada. También se puede jugar libremente, con reloj y nivel a elegir, contra la computadora o entre dos personas en el mismo dispositivo. Funciona sin cuenta, sin servidor y sin conexión después de la primera visita. El plan está en [PLAN.md](PLAN.md), el curso en [CURRICULUM.md](CURRICULUM.md) y las decisiones en [DECISIONS.md](DECISIONS.md).

## Probarla

Necesitas Node 22.19 o posterior.

```sh
npm install
npm run dev
```

Abre la dirección «Local» que aparece en la terminal.

En el iPhone, con el teléfono y la computadora en la misma red wifi:

```sh
npm run dev -- --host
```

Abre en Safari la dirección «Network». Si la dirección cambia, Safari la trata como otro sitio y el progreso empieza vacío; para llevarlo, exporta una copia en Ajustes.

Instalarla en la pantalla de inicio y usarla sin conexión requiere un sitio con HTTPS: en el iPhone, usa la versión publicada. En la computadora también funciona con `npm run build && npm run preview`.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm test` | Currículo, reglas, lecciones, contenido, dominio, diagnóstico y guardado |
| `npm run build` | Comprueba tipos y pruebas; si algo falla, no genera la app |
| `npm run e2e` | Recorre la app en un navegador. Necesita Playwright, ver `e2e/flujo.mjs` |
| `node e2e/flujo.mjs curso:torre` | Recorre una sola habilidad de principio a fin, con la app ya compilada |
| `npm run validar` | Revisa las posiciones de «Capturar lo que está colgado» con el Stockfish completo |
| `npm run validar:etapas` | Lo mismo con las posiciones reales de todo el curso. Tarda alrededor de una hora; acepta nombres de grupos para revisar solo algunos. Con `-- --nuevas` revisa solo las que no están en el último commit y con `-- --retirar` quita las que no pasen |
| `npm run curriculum:render` | Vuelve a escribir CURRICULUM.md desde los datos |

Para volver a elegir contenido, con la [base de ejercicios de Lichess](https://database.lichess.org/#puzzles) descargada:

| Comando | Contenido |
| --- | --- |
| `node scripts/import-lichess.ts <archivo>` | «Capturar lo que está colgado» |
| `node scripts/importa-reales.ts <archivo> [lote...]` | Posiciones reales de las etapas 2 y 3 |
| `node scripts/genera-contadas.ts` | Intercambios y conteo |
| `node scripts/genera-finales.ts` | Finales básicos |
| `node scripts/genera-tempranos.ts` | Mates de las primeras jugadas |
| `node scripts/importa-avanzadas.ts <archivo> [lote...]` | Táctica, cálculo, ataque y defensa |
| `node scripts/importa-partidas.ts <carpeta> [lote...]` | Estrategia, planes y análisis, desde las [partidas de torneo](https://database.lichess.org/#broadcasts) |
| `node scripts/importa-problemas.ts <archivo> <carpeta de trabajo>` | Todos los problemas. Va después de los demás importadores: aparta los que ya usan las lecciones |
| `node scripts/compila-estudios.ts <carpeta de trabajo>` | Comprueba los estudios de `src/estudios/contenido` y los publica solo si no hay ninguna falla |
| `node scripts/importa-adivina.ts <carpeta de trabajo> <carpeta con PGN>` | «Adivina la jugada» |
| `node scripts/valida-adivina.ts <archivo de avance> --retirar` | Segunda revisión de «Adivina la jugada» |
| `node scripts/importa-aperturas.ts <carpeta con nombres> <archivos PGN>` | Explorador de aperturas |
| `node scripts/genera-repertorio.ts` | Repertorio y sus sorpresas |
| `node scripts/genera-tablas.ts <programa> <carpeta>` | Finales exactos. El programa se compila desde `scripts/tablas/tablas.cpp` |

Los que eligen posiciones para las lecciones aceptan `AGREGA=40`: suman hasta 40 por grupo al final de cada lista, sin mover las publicadas.

Los importadores usan un Stockfish instalado en la computadora (`STOCKFISH=<ruta>`); la validación usa otro, el del paquete.

Después de importar, ejecuta la validación correspondiente.

## Publicarla

Está en <https://chess.mathewlopezg.workers.dev/>. Cloudflare la compila y la publica cada vez que se sube un cambio a la rama principal del repositorio, así que las pruebas van antes de subir.

Para recorrer la versión publicada:

```sh
SITIO=https://chess.mathewlopezg.workers.dev/ node e2e/flujo.mjs sin-conexion principiante
```

Quien abra la app recibe una copia del programa, así que debe poder leer el código fuente. Ver [LICENSES.md](LICENSES.md).

## Opcional: explicar tu razón con tus palabras

Está apagado y la app no lo necesita. Al activarlo, puedes escribir tu razón y un modelo de Anthropic indica a cuál de las opciones existentes se parece. No opina sobre la posición. La clave vive solo en el servidor.

```sh
VITE_TEXTO_LIBRE=si npm run build
npx wrangler secret put ANTHROPIC_API_KEY -c wrangler.ia.jsonc
npx wrangler secret put CODIGO_ACCESO -c wrangler.ia.jsonc
npx wrangler deploy -c wrangler.ia.jsonc
```

`CODIGO_ACCESO` es una contraseña que tú inventas; se escribe una vez en Ajustes y evita que otra persona gaste tu saldo. Lo que escribes se envía a Anthropic. El modelo configurado en `worker/index.ts` exige que la cuenta permita conservar los datos 30 días; si rechaza una petición, responde otro modelo de Anthropic.

## Licencia

GPL-3.0-or-later. Componentes y obligaciones en [LICENSES.md](LICENSES.md).
