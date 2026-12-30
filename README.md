# Maestro

App web personal para aprender ajedrez desde cero. Nombre provisional.

Va en la fase 2: una sola habilidad, «Capturar lo que está colgado», completa de principio a fin. El plan está en [PLAN.md](PLAN.md) y el currículo en [CURRICULUM.md](CURRICULUM.md).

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

Abre en Safari la dirección «Network». Nada se publica en internet. Si la dirección cambia, Safari la trata como otro sitio y el progreso empieza vacío; para llevarlo, exporta una copia en Ajustes.

Si nunca has jugado, abre primero «Ver cómo se mueven y cuánto valen las piezas» en el inicio.

El repaso toca en días posteriores. Para verlo hoy: Ajustes, «Adelantar un día».

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm test` | Currículo, reglas, contenido, dominio, diagnóstico y guardado |
| `npm run build` | Comprueba tipos y pruebas; si algo falla, no genera la app |
| `npm run e2e` | Recorre la app en un navegador. Necesita Playwright, ver `e2e/flujo.mjs` |
| `npm run validar` | Revisa las posiciones de Lichess con el Stockfish completo |
| `node scripts/import-lichess.ts <archivo>` | Vuelve a elegir posiciones de la base de Lichess. Tarda unos 15 minutos. Después, `npm run validar -- --retirar` |

## Licencia

GPL-3.0-or-later. Componentes y obligaciones en [LICENSES.md](LICENSES.md).
