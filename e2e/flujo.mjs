/**
 * Recorre la app compilada en un navegador real.
 *
 *   npm run build && node e2e/flujo.mjs [escenario...]
 *
 * Necesita Playwright 1.63: `npm i --no-save playwright@1.63.0 && npx playwright install chromium`.
 */
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { preview } from 'vite';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.CAPTURAS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const positions = Object.values(JSON.parse(readFileSync(new URL('../src/content/capturar-gratis.json', import.meta.url)))).flat();
const guided = JSON.parse(readFileSync(new URL('../src/content/guiada.json', import.meta.url)));

/** Controla la app como lo haría una persona. `input` decide si toca, arrastra o usa el teclado. */
class User {
  constructor(page, input, name) {
    Object.assign(this, { page, input, name, problems: [], shots: 0 });
    page.setDefaultTimeout(8000);
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && this.problems.push(m.text()));
    page.on('pageerror', (e) => this.problems.push(e.message));
  }
  heading() { return this.page.locator('h1').innerText(); }
  async sees(text) { await this.page.getByText(text).first().waitFor(); }
  /** Con palabras, ninguna pantalla debe mostrar casillas ni jugadas en notación, tampoco al lector de pantalla. */
  async noNotation() {
    if (this.notation) return;
    const text = await this.page.evaluate(() => [document.body.innerText, ...[...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')), ...[...document.querySelectorAll('coords')].map((e) => `coordenadas ${e.textContent}`)].join('\n'));
    assert.doesNotMatch(text, /\b[a-h][1-8]\b|x[a-h][1-8]|O-O|coordenadas/);
  }
  async press(name) {
    await this.noNotation();
    const target = this.page.getByRole('button', { name }).or(this.page.getByRole('link', { name })).first();
    if (this.input === 'teclado') {
      await target.waitFor();
      await this.tabTo(await target.elementHandle());
      await this.page.keyboard.press('Enter');
    } else if (this.input === 'tocar') await target.tap();
    else await target.click();
  }
  /** Avanza con Tab, como una persona sin ratón, hasta llegar al control. */
  async tabTo(handle) {
    for (let i = 0; i < 40; i++) {
      if (await handle.evaluate((e) => e === document.activeElement)) {
        const outline = await handle.evaluate((e) => getComputedStyle(e).outlineStyle);
        assert.notEqual(outline, 'none', 'el control enfocado no se distingue');
        return;
      }
      await this.page.keyboard.press('Tab');
    }
    throw new Error('No se llega al control con Tab');
  }
  board() { return this.page.locator('dialog .tablero').or(this.page.locator('main .tablero')).last(); }
  async center(square) {
    const box = await this.board().boundingBox();
    const whiteBelow = (await this.board().locator('[role=gridcell]').first().getAttribute('data-casilla')) === 'a8';
    const [x, y] = ['abcdefgh'.indexOf(square[0]), 8 - Number(square[1])];
    const at = (n) => ((whiteBelow ? n : 7 - n) + 0.5) / 8;
    return [box.x + at(x) * box.width, box.y + at(y) * box.height];
  }
  async pick(square) {
    if (this.input === 'teclado') {
      const cell = this.board().locator('[role=gridcell][tabindex="0"]');
      await this.tabTo(await cell.elementHandle());
      const from = await cell.getAttribute('data-casilla');
      const flip = (await this.board().locator('[role=gridcell]').first().getAttribute('data-casilla')) === 'a8' ? 1 : -1;
      const dx = (square.charCodeAt(0) - from.charCodeAt(0)) * flip;
      const dy = (Number(square[1]) - Number(from[1])) * flip;
      for (let i = Math.abs(dx); i > 0; i--) await this.page.keyboard.press(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
      for (let i = Math.abs(dy); i > 0; i--) await this.page.keyboard.press(dy > 0 ? 'ArrowUp' : 'ArrowDown');
      return this.page.keyboard.press('Enter');
    }
    await this.board().scrollIntoViewIfNeeded();
    const [x, y] = await this.center(square);
    return this.input === 'tocar' ? this.page.touchscreen.tap(x, y) : this.page.mouse.click(x, y);
  }
  async move(uci) {
    if (this.input === 'arrastrar') {
      await this.board().scrollIntoViewIfNeeded();
      await this.page.mouse.move(...(await this.center(uci.slice(0, 2))));
      await this.page.mouse.down();
      await this.page.mouse.move(...(await this.center(uci.slice(2, 4))), { steps: 6 });
      return this.page.mouse.up();
    }
    await this.pick(uci.slice(0, 2));
    await this.pick(uci.slice(2, 4));
  }
  async shot(name) {
    await this.noNotation();
    const overflow = await this.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(overflow <= 0, `${name}: se desborda ${overflow}px`);
    if (!SHOTS) return;
    await this.page.waitForTimeout(350);
    await this.page.screenshot({ path: `${SHOTS}/${this.name}-${String(this.shots++).padStart(2, '0')}-${name}.png` });
  }
  async state() {
    await this.page.waitForTimeout(150); // El guardado es asíncrono.
    return this.page.evaluate(() => new Promise((resolve, reject) => {
      const open = indexedDB.open('maestro');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const get = open.result.transaction('estado').objectStore('estado').get('actual');
        get.onsuccess = () => { open.result.close(); resolve(get.result); };
      };
    }));
  }
  async progress() { return (await this.state()).habilidades['capturar-gratis']; }

  async lesson() {
    await this.press('Empezar la lección');
    await this.shot('intento');
    await this.move('c3d5');
    await this.press('Comprobar mi idea');
    await this.sees(this.notation ? 'lo defienden el caballo de b6 y el peón de c6' : 'lo defienden el caballo y un peón');
    await this.pick('g4');
    await this.sees('nadie lo defiende. Está colgado');
    await this.shot('concepto');
    await this.press('Ver cómo se usa');
    await this.press('Revisar la siguiente pieza');
    await this.shot('ejemplo');
    await this.move('c3d5');
    await this.press('Nadie defiende esa pieza');
    await this.sees('El alfil era gratis');
    await this.press('Comparar dos capturas');
    await this.shot('contraste');
    await this.press('Posición 1');
    await this.pick('a7');
    await this.sees('Esa pieza también está en la posición 2');
    await this.pick('d6');
    await this.sees('Un solo peón cambia la respuesta');
    await this.shot('contraste-fin');
    await this.press('Practicar con ayuda');
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (j === 0) await this.shot(`guiada-${i + 1}`);
        await this.press('Sin ataque');
        await this.press(/Revisar la siguiente pieza|Hacer la captura/);
      }
      await this.sees('Ahora captura la que está');
      const pieces = await this.board().locator('[role=gridcell]').evaluateAll((cells) => cells.map((c) => `${c.dataset.casilla}, ${c.getAttribute('aria-label').split(', ').at(-1)}`).join('|'));
      const position = guided.find((g) => describe(g.fen) === pieces);
      await this.move(position.mejor);
      await this.press(i === 2 ? 'Practicar sin ayuda' : 'Pasar a otra posición');
    }
  }

  /** Responde un bloque completo. `wrong` son los lugares que falla a propósito. */
  async block(kind, wrong = []) {
    let p = await this.waitBlock(kind);
    for (let i = p.bloque.intentos.length; i < p.bloque.ids.length; i++) {
      const position = positions.find((x) => x.id === p.bloque.ids[i]);
      const right = position.tipo === 'nada' ? null : position.mejor;
      const answer = !wrong.includes(i) ? right : position.trampas[0] ?? null;
      await this.sees(`${{ propia: 'Práctica', examen: 'Examen', repaso: 'Repaso' }[kind]}, ${i + 1} de`);
      await this.answer(answer, position);
      if (kind === 'propia' && answer !== right) {
        if (i === wrong[0]) await this.shot(`${kind}-corregir`);
        await this.press('Intentar otra vez');
        await this.play(right);
      }
      await this.press(/Ver mi resultado|Pasar a otra posición/);
    }
    await this.page.waitForURL(/resultado/);
    await this.shot(`resultado-${kind}`);
  }
  async waitBlock(kind) {
    for (let i = 0; i < 50; i++) {
      const p = await this.progress();
      if (p?.bloque?.tipo === kind) return p;
      await this.page.waitForTimeout(100);
    }
    throw new Error(`No se abrió el bloque ${kind}`);
  }
  play(answer) { return answer === null ? this.press('Ninguna captura conviene') : this.move(answer); }
  async answer(answer, position) {
    await this.play(answer);
    if ((await this.heading()) !== '¿Qué capturas considerarías?' && !/^¿(Por qué|Qué responderá)/.test(await this.heading())) return;
    if (answer !== null) {
      await this.press(/^Jugar /);
      await this.shot('porque-respuesta');
      await this.press('No puede recapturar');
      await this.shot('porque-razon');
      await this.press('Nadie defiende esa pieza');
    } else {
      await this.press('Todo lo que puedo capturar está defendido');
    }
    await this.shot(`porque-resultado-${position.tipo}`);
  }
}

const NAMES = { p: 'peón', n: 'caballo', b: 'alfil', r: 'torre', q: 'dama', k: 'rey' };
function describe(fen) {
  return fen.split(' ')[0].split('/').flatMap((row, i) => {
    let file = 0;
    return [...row].flatMap((c) => {
      if (/\d/.test(c)) return Array.from({ length: Number(c) }, () => `${'abcdefgh'[file++]}${8 - i}, vacía`);
      const kind = c.toLowerCase();
      const color = `${c === kind ? 'negr' : 'blanc'}${/[rq]/.test(kind) ? 'a' : 'o'}`;
      return `${'abcdefgh'[file++]}${8 - i}, ${NAMES[kind]} ${color}`;
    });
  }).join('|');
}

const advance = async (user, days) => {
  await user.press('Ajustes y copia');
  for (let i = 0; i < days; i++) await user.press('Adelantar un día');
  await user.press('Inicio');
};
const daysUntilReview = async (user) => {
  const { due } = (await user.progress()).tarjeta;
  const start = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const now = new Date();
  now.setDate(now.getDate() + (await user.state()).diasAdelantados);
  return Math.max(0, Math.round((start(new Date(due)) - start(now)) / 86_400_000));
};

const scenarios = {
  /** iPhone, con el dedo: lección, examen fallado, examen aprobado y repasos hasta consolidar. */
  async completo(open) {
    const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar');
    await user.shot('inicio');
    await user.lesson();
    await user.block('propia', [0, 2]);
    await user.sees('Ya puedes hacer el examen');
    await user.press('Hacer el examen');
    await user.block('examen', [1, 3]);
    await user.sees('Todavía no');
    assert.equal((await user.progress()).paso, 'propia');
    await user.press('Practicar con otras 6');
    await user.block('propia');
    await user.press('Hacer el examen');
    const before = new Set((await user.progress()).ultimo.ids);
    await user.block('examen', [0]);
    await user.sees('Habilidad aprobada');
    assert.ok((await user.progress()).ultimo.ids.every((id) => !before.has(id)));
    await user.press('Volver al inicio');
    await user.sees('Próximo repaso');
    for (const title of ['Repaso correcto', 'Habilidad consolidada']) {
      await advance(user, await daysUntilReview(user));
      await user.shot('inicio-repaso');
      await user.press('Hacer el repaso de hoy');
      await user.block('repaso');
      await user.sees(title);
      await user.press('Volver al inicio');
    }
    await user.sees('Consolidada');
    await advance(user, await daysUntilReview(user));
    await user.press('Hacer el repaso de hoy');
    await user.block('repaso', [0, 1]);
    await user.sees('Necesita repaso');
    return user;
  },

  /** Escritorio, tema oscuro, arrastrando con el ratón. */
  async escritorio(open) {
    const user = await open({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }, 'arrastrar');
    await user.shot('inicio');
    await user.press('Ajustes y copia');
    await user.page.getByRole('radio', { name: /español/ }).check();
    user.notation = true;
    await user.press('Inicio');
    await user.lesson();
    await user.page.locator('coords').first().waitFor();
    await user.block('propia', [2, 5]);
    await user.press('Hacer el examen');
    await user.block('examen');
    await user.sees('Habilidad aprobada');
    return user;
  },

  /** Solo teclado, de principio a examen aprobado. */
  async teclado(open) {
    const user = await open({ viewport: { width: 1000, height: 800 }, colorScheme: 'light', reducedMotion: 'reduce' }, 'teclado');
    await user.lesson();
    await user.block('propia');
    await user.press('Hacer el examen');
    await user.block('examen');
    await user.sees('Habilidad aprobada');
    return user;
  },

  /** Recarga a mitad del bloque, copia en JSON, notación, tema, borrado y archivo inválido. */
  async datos(open) {
    const user = await open({ ...devices['iPhone SE'], colorScheme: 'light', acceptDownloads: true }, 'tocar');
    const { page } = user;
    await user.lesson();
    const first = await user.waitBlock('propia');
    const position = positions.find((x) => x.id === first.bloque.ids[0]);
    await user.play(position.tipo === 'nada' ? null : position.mejor);
    await user.sees('Pasar a otra posición');
    await page.reload();
    await user.sees('Práctica, 2 de 6');
    assert.deepEqual((await user.progress()).bloque.ids, first.bloque.ids);

    await user.press('Inicio');
    await user.sees('Práctica, posición 2 de 6');
    await user.press('Ajustes y copia');
    await user.shot('ajustes');
    const [download] = await Promise.all([page.waitForEvent('download'), user.press('Exportar a un archivo')]);
    const copy = readFileSync(await download.path());
    await page.getByRole('radio', { name: /inglés/ }).check();
    user.notation = true;
    await page.getByRole('radio', { name: 'Oscura' }).check();
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor), 'rgb(18, 22, 20)');
    await user.shot('ajustes-oscuro');

    await user.press('Borrar el progreso');
    await user.shot('borrar');
    await page.keyboard.press('Escape');
    assert.ok((await user.progress()).paso);
    await user.press('Borrar el progreso');
    await user.press('Borrar todo el progreso');
    await user.sees('Progreso borrado');
    assert.equal(await user.progress(), undefined);

    const input = page.locator('input[type=file]');
    await input.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
    await user.sees('no es una copia de Maestro');
    await input.setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer: copy });
    await user.press('Reemplazar con la copia');
    await user.sees('Copia importada');
    assert.equal((await user.progress()).bloque.intentos.length, 1);
    user.notation = false;

    await user.press('Inicio');
    await user.press('Ver cómo se mueven');
    await user.sees('Los puntos marcan a dónde puede ir la torre');
    await user.shot('bases');
    await user.press('Volver al inicio');
    await user.press('Acerca de');
    await user.shot('acerca');
    for (const link of await page.locator('a[href^="/licencias/"]').all()) {
      const response = await page.request.get(new URL(await link.getAttribute('href'), page.url()).href);
      assert.match(response.headers()['content-type'], /text\/plain/);
    }
    return user;
  },

  /** Diagnóstico, ayuda, repaso del concepto, Stockfish y los errores de carga. */
  async apoyo(open) {
    const user = await open({ ...devices['iPhone 15'], colorScheme: 'dark' }, 'tocar');
    const { page } = user;
    await user.press('Repasar piezas atacadas');
    await user.shot('repaso-concepto');
    await user.press('Cerrar');
    await page.route('**/capturar-gratis*.js', (r) => r.abort());
    await user.lesson();
    await user.sees('No se cargaron las posiciones');
    await user.shot('error-carga');
    user.problems.length = 0;
    await page.unroute('**/capturar-gratis*.js');
    await page.reload();

    let p = await user.waitBlock('propia');
    await user.press('Ver ataques y defensas');
    await user.shot('ayuda');
    const at = (i) => positions.find((x) => x.id === p.bloque.ids[i]);
    const right = (x) => (x.tipo === 'nada' ? null : x.mejor);
    await user.play(right(at(0)));
    await user.press('Pasar a otra posición');
    assert.equal((await user.progress()).bloque.intentos[0].ayuda, true);
    await user.move(quietMove(at(1)));
    await user.sees('Aquí solo cuentan las capturas');
    await user.play(right(at(1)));
    await user.press('Pasar a otra posición');

    await user.answer(at(2).trampas[0], at(2));
    await user.press('Ver la solución');
    await user.shot('diagnostico');
    const { clase } = (await user.progress()).bloque.intentos[2];
    assert.ok(['candidata-omitida', 'amenaza-no-vista'].includes(clase), clase);
    await user.press('No fue eso');
    assert.equal((await user.progress()).bloque.intentos[2].descartado, true);

    await user.press('Probar esta posición contra la computadora');
    await user.sees('Te toca');
    await user.move(right(at(2)));
    await page.getByText(/Jugadas: .+; .+\. Puntos/).waitFor({ timeout: 15_000 });
    await user.shot('stockfish');
    await user.press('Regresar a la posición inicial');
    await user.press('Cerrar');
    await user.press('Pasar a otra posición');

    await user.play(right(at(3)));
    await page.route('**/motor/*', (r) => r.abort());
    await user.press('Probar esta posición contra la computadora');
    await user.sees('No se pudo cargar Stockfish');
    await user.shot('error-stockfish');
    await page.unroute('**/motor/*');
    await user.press('Cargar Stockfish otra vez');
    await user.sees('Te toca');
    user.problems.length = 0;
    return user;
  },
};

/** Una jugada legal que no captura, tomada del análisis guardado. */
function quietMove(p) {
  const occupied = new Set(describe(p.fen).split('|').filter((d) => !d.endsWith('vacía')).map((d) => d.slice(0, 2)));
  return Object.keys(p.jugadas).find((uci) => !occupied.has(uci.slice(2, 4)));
}

const server = await preview({ preview: { port: 0 }, logLevel: 'error' });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch();
const wanted = process.argv.slice(2);
const results = await Promise.all(Object.entries(scenarios).filter(([name]) => wanted.length === 0 || wanted.includes(name)).map(async ([name, run]) => {
  const started = Date.now();
  let user;
  const open = async (options, input) => {
    const page = await (await browser.newContext({ locale: 'es-MX', ...options })).newPage();
    user = new User(page, input, name);
    await page.goto(url);
    await page.locator('h1').waitFor();
    return user;
  };
  try {
    await run(open);
    assert.deepEqual(user.problems, [], 'hubo errores en la consola');
    console.log(`bien   ${name} (${Math.round((Date.now() - started) / 1000)} s)`);
    return true;
  } catch (error) {
    console.log(`FALLA  ${name}: ${error.message.slice(0, 700)}\n       pantalla: ${await user?.page.locator('main').innerText().catch(() => '?')}\n${error.stack.split('\n').filter((l) => l.includes('flujo.mjs')).slice(0, 4).join('\n')}`);
    if (SHOTS) await user?.page.screenshot({ path: `${SHOTS}/falla-${name}.png` });
    return false;
  }
}));
await browser.close();
await server.close();
process.exit(results.every(Boolean) ? 0 : 1);
