/**
 * Recorre la app compilada en un navegador real.
 *
 *   npm run build && node e2e/flujo.mjs [escenario...]
 *
 * Necesita Playwright 1.63: `npm i --no-save playwright@1.63.0 && npx playwright install chromium`.
 * `CAPTURAS=<carpeta>` guarda una imagen de cada pantalla.
 */
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { ancestors } from '../src/curriculum/graph.ts';
import { curriculum } from '../src/curriculum/index.ts';
import { approve, emptyProgress } from '../src/mastery/mastery.ts';
import { initialState } from '../src/storage/state.ts';
import { describe, HangingUser, positions } from './colgadas.mjs';
import { lecciones } from '../src/lecciones/index.ts';
import { CourseUser } from './curso.mjs';
import { SHOTS } from './usuario.mjs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

/** Usuario de la versión de prueba: solo tenía esta lección, sin nada aprobado. Todo se dice con palabras. */
const beginner = { version: 1, habilidades: { 'capturar-gratis': { paso: 'intento', repasos: [] } }, vistas: [], ajustes: { notacion: 'palabras', tema: 'sistema' }, diasAdelantados: 0 };
/** Quien ya aprobó las habilidades indicadas y no debe repasar nada por ahora. */
const approvedState = (ids) => {
  const approvedAt = new Date(Date.now() - 86_400_000);
  const card = approve(emptyProgress(), approvedAt).tarjeta;
  return {
    ...initialState(),
    habilidades: Object.fromEntries(ids.map((id) => [id, { ...approve(emptyProgress(), approvedAt), tarjeta: { ...card, due: new Date(Date.now() + 90 * 86_400_000) } }])),
  };
};
const before = (skill) => {
  const byId = new Map(curriculum.map((s) => [s.id, s]));
  return [...ancestors(skill, byId)];
};
/** Adelanta el reloj del navegador hasta el día en que toca repasar. */
const untilReview = async (user) => {
  const due = new Date((await user.progress()).tarjeta.due);
  due.setHours(12, 0, 0, 0);
  await user.page.clock.setFixedTime(new Date(Math.max(due.getTime(), Date.now())));
  await user.goTo('inicio');
  await user.page.reload();
  await user.page.locator('h1').waitFor();
};

const scenarios = {
  /** iPhone, con el dedo: lección, examen fallado, examen aprobado y repasos hasta consolidar. */
  async completo(open) {
    const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar');
    await user.seed(beginner);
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
    await user.press('Capturar lo que está colgado');
    await user.sees('Próximo repaso');
    await user.shot('ficha');
    for (const title of ['Repaso correcto', 'Habilidad consolidada']) {
      await untilReview(user);
      await user.shot('inicio-repaso');
      await user.press('Continuar la sesión de hoy');
      await user.block('repaso');
      await user.sees(title);
    }
    await untilReview(user);
    await user.press('Continuar la sesión de hoy');
    await user.block('repaso', [0, 1]);
    await user.sees('Necesita repaso');
    return user;
  },

  /** Escritorio, tema oscuro, arrastrando con el ratón. */
  async escritorio(open) {
    const user = await open({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }, 'arrastrar');
    await user.seed(approvedState(before('capturar-gratis')));
    user.notation = true;
    await user.shot('inicio');
    await user.press('Continuar la sesión de hoy');
    await user.goTo('inicio');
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
    await user.seed(beginner);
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
    await user.seed(beginner);
    await user.lesson();
    const first = await user.waitBlock('propia');
    const position = positions.find((x) => x.id === first.bloque.ids[0]);
    await user.play(position.tipo === 'nada' ? null : position.mejor);
    await user.sees('Pasar a otra posición');
    await page.reload();
    await user.sees('Práctica, 2 de 6');
    assert.deepEqual((await user.progress()).bloque.ids, first.bloque.ids);

    await user.goTo('ajustes');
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
    await user.seed(beginner);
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

  /** Quien nunca ha jugado: de la primera pantalla a la primera habilidad aprobada, y el mapa. */
  async principiante(open) {
    const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
    user.notation = true;
    await user.shot('bienvenida');
    await user.press('Empezar la primera lección');
    await user.course('tablero');
    await user.shot('aprobada');
    await user.press('Seguir con la sesión');
    await user.shot('inicio');
    await user.press('Mapa del curso');
    await user.sees('Aprobada');
    await user.shot('mapa');
    return user;
  },
};

/** Una habilidad del curso, desde que se abre hasta que se aprueba: `node e2e/flujo.mjs curso:rey`. */
for (const skill of lecciones.keys()) {
  scenarios[`curso:${skill}`] = async (open) => {
    const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
    const known = before(skill);
    user.notation = true;
    user.notacion = known.includes('notacion') ? 'es' : known.includes('tablero') ? 'casillas' : 'palabras';
    await user.seed(approvedState(known));
    await user.course(skill);
    return user;
  };
}

/** Una jugada legal que no captura, tomada del análisis guardado. */
function quietMove(p) {
  const occupied = new Set(describe(p.fen).split('|').filter((d) => !d.endsWith('vacía')).map((d) => d.slice(0, 2)));
  return Object.keys(p.jugadas).find((uci) => !occupied.has(uci.slice(2, 4)));
}

const server = await preview({ preview: { port: 0 }, logLevel: 'error' });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch();
const wanted = process.argv.slice(2);
const results = await Promise.all(Object.entries(scenarios).filter(([name]) => (wanted.length === 0 ? !name.startsWith('curso:') : wanted.includes(name))).map(async ([name, run]) => {
  const started = Date.now();
  let user;
  const open = async (options, input, Kind = HangingUser) => {
    const page = await (await browser.newContext({ locale: 'es-MX', ...options })).newPage();
    user = new Kind(page, input, name);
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
    if (SHOTS) await user?.page.screenshot({ path: `${SHOTS}/falla-${name.replace(':', '-')}.png` });
    return false;
  }
}));
await browser.close();
await server.close();
process.exit(results.every(Boolean) ? 0 : 1);
