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
import { TRAMOS } from '../src/mastery/diagnostico.ts';
import { approve, emptyProgress } from '../src/mastery/mastery.ts';
import { initialState } from '../src/storage/state.ts';
import { describe, HangingUser, positions } from './colgadas.mjs';
import { lecciones } from '../src/lecciones/index.ts';
import { construye } from '../src/lecciones/index.ts';
import { lee } from '../src/problemas/formato.ts';
import { fenOf, legalMoves, load, play } from '../src/rules/position.ts';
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
    // Sin service worker: con él, las posiciones ya están guardadas y la falla de red no se nota.
    const user = await open({ ...devices['iPhone 15'], colorScheme: 'dark', serviceWorkers: 'block' }, 'tocar');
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
    await user.press('Curso');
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

/** Una práctica guardada con un ejercicio que dependía del jaque, antes de enseñarlo: se cambia al volver. */
scenarios['practica-guardada'] = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'dark' }, 'tocar', CourseUser);
  user.notation = true;
  user.notacion = 'casillas';
  const unfair = 'destinos|7k/8/8/2n1b3/3P4/8/8/K7 w - - 0 1|d4';
  const fair = 'destinos|7k/8/8/2n1b3/3P4/8/8/1K6 w - - 0 1|d4';
  const state = approvedState(before('peon'));
  state.habilidades.peon = { ...emptyProgress(), paso: 'propia', bloque: { tipo: 'propia', ids: [unfair, fair], repetidas: [], intentos: [] } };
  await user.seed(state);
  await user.press('Continuar la sesión de hoy');
  await user.sees('Práctica, 1 de 2');
  const { ids } = (await user.state()).habilidades.peon.bloque;
  assert.notEqual(ids[0], unfair);
  assert.equal(ids[1], fair);
  await user.solve(construye(lecciones.get('peon'), ids[0], 'casillas'));
  await user.sees('Bien');
  await user.press('Pasar a otra posición');
  for (const square of ['d5', 'c5', 'e5']) await user.pick(square);
  await user.shot('marcadas');
  await user.press('Comprobar');
  await user.sees('Son 3 casillas');
  await user.shot('resultado');
  return user;
};

/** Quien ya aprobó todo sigue con un entrenamiento que mezcla el curso. */
scenarios.terminado = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'dark' }, 'tocar', CourseUser);
  user.notation = true;
  await user.seed({ ...approvedState(curriculum.map((s) => s.id)), partidas: [] });
  await user.sees('Terminaste las lecciones');
  await user.sees(`${curriculum.length} de ${curriculum.length} habilidades aprobadas`);
  await user.shot('inicio');
  await user.goTo('mapa');
  await user.sees('Etapa 11');
  await user.shot('mapa');
  return user;
};

/** Con muchas etapas aprobadas, el mapa se abre en la etapa donde vas. */
scenarios.mapa = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
  user.notation = true;
  await user.seed({ ...approvedState(curriculum.filter((s) => s.etapa < 6).map((s) => s.id)), partidas: [] });
  await user.goTo('mapa');
  await user.shot('arriba');
  assert.deepEqual(await user.page.locator('details[open] h2').evaluateAll((all) => all.map((h) => h.id)), ['etapa-6']);
  await user.page.locator('#etapa-1').tap();
  await user.sees('El tablero');
  await user.page.locator('#etapa-1').scrollIntoViewIfNeeded();
  await user.shot('dos-abiertas');
  return user;
};

/** Partida completa con revisión: se guarda, se retoma, termina y manda a practicar. */
scenarios.partida = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
  await user.seed(approvedState([...before('primera-partida'), 'primera-partida']));
  user.notation = true;
  await user.goTo('partida');
  await user.sees('Tus piezas');
  await user.shot('preparar');
  await user.press('Jugar');
  // Jugadas malas a propósito: la dama sale y se regala.
  for (const uci of ['e2e4', 'd1h5']) await user.turn(uci);
  const saved = (await user.state()).partidaAbierta.jugadas;
  assert.equal(saved.length, 4);
  await user.page.reload();
  await user.sees('Partida, jugada 3');
  assert.deepEqual((await user.state()).partidaAbierta.jugadas, saved);
  for (let i = 0; i < 4; i++) await user.turn(await user.blunder());
  await user.shot('jugando');
  await user.press('Abandonar la partida');
  await user.press('Abandonar y revisar');
  await user.page.getByText(/Revisión, momento 1 de/).waitFor({ timeout: 60_000 });
  await user.shot('momento');
  const [game] = (await user.state()).partidas;
  assert.ok(game.momentos.length >= 1 && game.momentos.length <= 3);
  for (const m of game.momentos) {
    await user.play(Object.keys(m.j)[0]);
    await user.sees('Bien');
    await user.shot('momento-resuelto');
    await user.press(/Ver el siguiente momento|Ver qué practicar/);
  }
  await user.sees(/Lo que más conviene practicar|Lo que falló se aprende/);
  await user.shot('que-practicar');
  await user.press(/Abrir esa lección|Practicar ahora|Seguir con esa lección/);
  await user.sees(/, 1 de/);
  await user.goTo('partida');
  await user.sees('Tus últimas partidas');
  return user;
};

/** Partida libre contra la computadora, con reloj: corre, se pausa, se guarda y termina. Está abierta desde el primer día. */
scenarios.libre = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
  const { page } = user;
  user.notation = true;
  await user.shot('inicio');
  await user.press(/^Contra la computadora/);
  assert.ok(await page.getByRole('radio', { name: 'Libre', exact: true }).isChecked());
  await page.getByRole('radio', { name: '5 min', exact: true }).check();
  await page.getByRole('radio', { name: /Nivel 3/ }).check();
  await user.shot('preparar');
  await user.press('Jugar');
  await user.sees('El reloj empieza después de la primera jugada');
  await user.turn('e2e4');
  await user.turn('d2d4');
  await user.shot('jugando');
  const mine = page.getByRole('timer', { name: 'Tiempo de Tú' });
  const before = await mine.innerText();
  await page.waitForTimeout(1300);
  assert.notEqual(await mine.innerText(), before, 'el reloj no avanza');
  await user.press('Pausa');
  await user.sees('Partida en pausa');
  await user.shot('pausa');
  const stopped = await mine.innerText();
  await page.waitForTimeout(1300);
  assert.equal(await mine.innerText(), stopped, 'el reloj sigue en la pausa');
  await page.reload();
  await user.sees('Partida en pausa');
  assert.equal(await mine.innerText(), stopped, 'el tiempo no se guardó');
  await user.press('Continuar la partida');
  await user.turn('g1f3');
  // Salir con el reloj andando también lo detiene.
  await page.waitForTimeout(1300);
  await page.getByRole('link', { name: 'Salir al inicio' }).or(page.getByRole('button', { name: 'Salir al inicio' })).tap();
  await page.waitForURL(/inicio/);
  const { white } = (await user.state()).libre.quedan;
  await page.waitForTimeout(700);
  await user.goTo('partida');
  await user.sees('Partida en pausa');
  assert.equal((await user.state()).libre.quedan.white, white, 'el reloj siguió fuera de la partida');
  assert.ok(white < 298_500, 'no se descontó el tiempo antes de salir');
  await user.press('Continuar la partida');
  await user.press('Abandonar');
  await page.getByRole('dialog').getByRole('button', { name: 'Abandonar' }).tap();
  await user.sees('Ganó la computadora');
  await user.shot('final');
  await user.press('Jugar otra vez');
  await user.sees('Pausa');
  return user;
};

/** Dos personas en el mismo dispositivo: mate, deshacer, tablas, tiempo agotado y las tres formas de sentarse. */
scenarios.dos = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
  const { page } = user;
  user.notation = true;
  await user.press(/^Dos personas/);
  assert.ok(await page.getByRole('radio', { name: 'Dos personas', exact: true }).isChecked());
  await user.shot('preparar');
  await user.press('Jugar');
  await user.move('g2g4');
  await user.sees('Juegan las negras');
  await user.press('Deshacer');
  await user.sees('Juegan las blancas');
  for (const uci of ['f2f3', 'e7e5', 'g2g4']) await user.move(uci);
  await user.shot('frente');
  await user.move('d8h4');
  await user.sees('Ganan las negras');
  await user.sees('Jaque mate: el rey');
  await user.shot('mate');
  await user.press('Cambiar opciones');
  await page.getByRole('radio', { name: /Del mismo lado/ }).check();
  await page.getByRole('radio', { name: 'Otro', exact: true }).check();
  await page.getByLabel('Minutos').selectOption('1');
  await page.getByLabel('Segundos extra').selectOption('2');
  await user.shot('reloj-propio');
  await user.press('Jugar');
  await user.move('e2e4');
  await user.sees('Juegan las negras');
  assert.equal(await page.locator('[role=gridcell]').first().getAttribute('data-casilla'), 'h1', 'el tablero no giró');
  await user.press('Acordar tablas');
  await user.shot('acordar');
  await user.press('Terminar en tablas');
  await user.sees('De común acuerdo');
  await user.press('Jugar otra vez');
  await user.move('e2e4');
  await user.sees('Juegan las negras');
  await page.clock.install();
  await page.clock.setFixedTime(new Date(Date.now() + 61_000));
  await page.clock.runFor(200);
  await user.sees('Se acabó el tiempo.');
  await user.sees('Ganan las blancas');
  await user.shot('tiempo');
  return user;
};

/** Diagnóstico: quien no sabe empieza de cero; quien sabe llega más adelante. */
scenarios.diagnostico = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
  await user.press('Ya sé algo de ajedrez');
  await user.shot('diagnostico');
  await user.press('Hacer el diagnóstico');
  await user.sees('Diagnóstico, 1');
  await user.shot('pregunta');
  await user.press('No lo sé');
  await user.sees('Empiezas desde el principio');
  await user.shot('desde-cero');
  await user.goTo('inicio');
  const questions = TRAMOS.flatMap((t) => t.pregunta);
  await user.goTo('diagnostico');
  await user.press('Hacer el diagnóstico');
  user.notation = true;
  for (let i = 1; ; i++) {
    await user.sees(new RegExp(`Diagnóstico, ${i}$|Ya sé dónde empiezas`));
    if (/Ya sé/.test(await user.heading())) break;
    const id = await user.lastSeen(i + 1);
    const [skill] = questions[i - 1];
    await lecciones.get(skill).datos?.();
    await user.solve(construye(lecciones.get(skill), id, 'es'));
    await user.press(/^Seguir$/);
  }
  await user.shot('resultado');
  await user.sees('Doy por sabidas');
  await user.press('Empezar ahí');
  await user.page.waitForURL(/leccion/);
  assert.ok((await user.state()).habilidades.amenaza.aprobadaEl);
  return user;
};

/** Después de la primera visita todo abre sin conexión, incluidos Stockfish y las posiciones. */
scenarios['sin-conexion'] = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
  await user.page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await user.page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await user.seed(approvedState([...before('mate-en-uno'), 'mate-en-uno']));
  user.notation = true;
  await user.page.context().setOffline(true);
  await user.page.reload();
  await user.sees('Continuar la sesión de hoy');
  await user.goTo('partida');
  await user.press('Jugar');
  await user.turn('e2e4');
  await user.goTo('leccion/mate-pasillo');
  await user.page.locator('cg-board').waitFor();
  return user;
};

/** Una versión nueva llega con la app abierta: no interrumpe la partida y se aplica al volver a una pantalla tranquila. */
scenarios.actualiza = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
  const { page } = user;
  user.notation = true;
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.reload();
  const versions = () => page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('maestro-')).sort().join());
  const old = await versions();
  await user.press(/^Contra la computadora/);
  await user.press('Jugar');
  await user.turn('e2e4');
  await page.evaluate(() => { globalThis.sinRecargar = true; });
  await page.context().addCookies([{ name: 'version', value: 'nueva', url }]);
  await page.evaluate(async () => {
    const changed = new Promise((r) => { navigator.serviceWorker.addEventListener('controllerchange', r); });
    document.dispatchEvent(new Event('visibilitychange'));
    await changed;
  });
  await user.turn('d2d4');
  assert.ok(await page.evaluate(() => globalThis.sinRecargar), 'la partida sigue sin recargarse');
  await user.goTo('inicio');
  await page.waitForFunction(() => globalThis.sinRecargar === undefined);
  await user.sees('Volver a tu partida');
  await page.waitForTimeout(500);
  const now = await versions();
  assert.ok(now !== old && !now.includes(','), `solo queda la versión nueva: ${now}`);
  return user;
};

/** Quién va mejor y qué tan buena fue cada jugada: durante la partida, en la gráfica y en el recorrido. */
scenarios.evaluacion = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
  const { page } = user;
  user.notation = true;
  await user.goTo('partida');
  await page.getByRole('radio', { name: 'Dos personas', exact: true }).check();
  await page.getByRole('radio', { name: 'Sin girar' }).check();
  assert.ok(await page.getByRole('radio', { name: 'Mostrar', exact: true }).isChecked());
  await user.press('Jugar');
  const bar = page.locator('.evaluacion');
  await page.getByRole('img', { name: 'La partida está igualada' }).waitFor();
  const size = await page.locator('.tablero').boundingBox();
  for (const uci of ['e2e4', 'e7e5', 'd1h5', 'b8c6', 'f1c4', 'g8f6']) await user.move(uci);
  // Permite el jaque mate en la jugada siguiente.
  await page.locator('.jugador').getByText('Error grave').waitFor({ timeout: 20_000 });
  await page.getByRole('img', { name: 'Van ganando las blancas' }).waitFor();
  assert.ok((await bar.locator('span').evaluate((e) => parseFloat(e.style.height))) >= 97);
  assert.deepEqual(await page.locator('.tablero').boundingBox(), size, 'la barra cambia el tamaño del tablero');
  await user.shot('en-vivo');
  await user.move('h5f7');
  await user.sees('Ganan las blancas');
  await user.press('Analizar la partida');
  await page.getByRole('heading', { name: 'Así fue la partida' }).waitFor({ timeout: 40_000 });
  // Sin las franjas de los jugadores el tablero sube: es otra pantalla. Desde aquí ya no se mueve.
  user.boards.clear();
  await user.shot('resumen');
  const saved = (await user.state()).libre.analisis;
  assert.equal(saved.c.length, 7);
  assert.equal(saved.c[5], 'grave');
  assert.equal((await page.locator('.tablero').boundingBox()).width, size.width, 'el tablero cambia de tamaño al analizar');
  await user.press('Ir al primer fallo');
  while (!(await page.getByRole('heading', { name: 'Negras: Error grave' }).count())) await user.press('Ir al siguiente fallo');
  await user.shot('fallo');
  const phone = page.viewportSize();
  await page.emulateMedia({ colorScheme: 'dark' });
  user.boards.clear();
  await user.shot('fallo-oscuro');
  await page.setViewportSize({ width: 1280, height: 800 });
  user.boards.clear();
  await user.shot('fallo-escritorio');
  await page.setViewportSize(phone);
  await page.emulateMedia({ colorScheme: 'light' });
  user.boards.clear();
  await user.press('Ver qué era mejor');
  await user.sees('Era mejor');
  await user.shot('mejor');
  await user.press('Siguiente jugada');
  await user.sees('Jaque mate');
  const graph = page.getByRole('slider', { name: 'Jugada de la partida' });
  assert.equal(await graph.getAttribute('aria-valuenow'), '7');
  await graph.press('Home');
  assert.equal(await graph.getAttribute('aria-valuenow'), '0');
  await graph.press('ArrowRight');
  assert.match(await graph.getAttribute('aria-valuetext'), /^Jugada 1 de Blancas: /);
  const box = await graph.boundingBox();
  await page.touchscreen.tap(box.x + box.width * (6 / 7), box.y + 20);
  assert.equal(await graph.getAttribute('aria-valuenow'), '6');
  await user.press('Qué significa cada calificación');
  await user.shot('significados');
  await page.getByRole('button', { name: 'Cerrar', exact: true }).tap();
  await user.press('Probar desde aquí');
  await page.getByRole('dialog').getByText('Van ganando las blancas').waitFor({ timeout: 20_000 });
  await user.shot('probar');
  await page.getByRole('button', { name: 'Cerrar', exact: true }).tap();
  await user.press('Salir del análisis');
  user.boards.clear();
  await user.sees('Ganan las blancas');
  // Con la ayuda oculta no hay barra ni calificaciones.
  await user.press('Cambiar opciones');
  await page.getByRole('radio', { name: 'Ocultar', exact: true }).check();
  await user.press('Jugar');
  await user.move('e2e4');
  assert.equal(await bar.count(), 0);
  return user;
};

/** Cada pantalla, en claro y oscuro, del teléfono más angosto al escritorio y con la letra al doble. */
scenarios.pantallas = async (open) => {
  const pages = ['inicio', 'mapa', 'ajustes', 'acerca', 'diagnostico', 'partida', 'habilidad/valor', 'leccion/salvar-pieza', 'leccion/evaluar-basico', 'leccion/rutina'];
  const user = await open({ viewport: { width: 390, height: 844 }, hasTouch: true }, 'tocar', CourseUser);
  user.notation = true;
  await user.seed(approvedState([...before('rutina')]));
  return inspectPages(user, pages);
};

/** Lo mismo para jugar libremente: opciones, partida en marcha, pausa y final. */
const freeScreens = {
  opciones: { opcionesLibre: { modo: 'pc', nivel: 2, bando: 'white', asiento: 'frente', reloj: { minutos: 45, incremento: 5 } } },
  'opciones-dos': { opcionesLibre: { modo: 'dos', nivel: 2, bando: 'white', asiento: 'frente' } },
  frente: { libre: { id: 1, modo: 'dos', nivel: 1, bando: 'white', asiento: 'frente', jugadas: ['e2e4', 'e7e5', 'g1f3'] } },
  pausa: { libre: { id: 2, modo: 'pc', nivel: 2, bando: 'white', asiento: 'frente', reloj: { minutos: 120, incremento: 5 }, quedan: { white: 7_000_000, black: 9_000 }, jugadas: ['e2e4', 'e7e5'] } },
  'en-vivo': { libre: { id: 4, modo: 'pc', nivel: 2, bando: 'black', evalua: true, asiento: 'frente', reloj: { minutos: 120, incremento: 5 }, quedan: { white: 7_000_000, black: 9_000 }, jugadas: ['e2e4', 'e7e5', 'd1h5', 'g7g6'] } },
  final: { libre: { id: 3, modo: 'pc', nivel: 2, bando: 'white', asiento: 'frente', jugadas: ['e2e4', 'e7e5'], fin: { gana: 'black', motivo: 'rendicion' } } },
};
for (const [name, extra] of Object.entries(freeScreens)) {
  scenarios[`pantallas-${name}`] = async (open) => {
    const user = await open({ viewport: { width: 390, height: 844 }, hasTouch: true }, 'tocar', CourseUser);
    user.notation = true;
    await user.seed({ ...approvedState([...before('rutina')]), ...extra });
    return inspectPages(user, ['partida']);
  };
}

/** Recorre un estudio completo: falla la primera pregunta, acierta las demás y revisa la cuenta. */
const resuelve = async (user, id) => {
  const { page } = user;
  const study = JSON.parse(readFileSync(new URL(`../public/estudios/${id}.json`, import.meta.url), 'utf8'));
  await user.goTo(`estudios/${id}`);
  for (const [n, chapter] of study.capitulos.entries()) {
    await page.getByRole('heading', { name: chapter.titulo }).waitFor();
    if (n === 0) await user.shot('inicio');
    await user.press(/^(Empezar|Ver las jugadas)$/);
    const finds = chapter.pasos.map((p, i) => (p.b ? i : -1)).filter((i) => i >= 0);
    const board = () => page.locator('main .tablero [role=gridcell]').evaluateAll((cells) => cells.map((c) => `${c.dataset.casilla}, ${c.getAttribute('aria-label').split(', ').filter((x) => x !== 'en jaque').at(-1)}`).sort().join('|'));
    for (const i of finds) {
      const fen = fenOf(chapter.pasos.slice(0, i).reduce((p, s) => play(p, s.u), load(chapter.fen)));
      const goal = describe(fen).split('|').sort().join('|');
      const asking = page.getByText(/^Juegan las (blancas|negras)\./);
      for (let k = 0; k < 400 && !((await board()) === goal && (await asking.count())); k++) {
        const go = page.getByRole('button', { name: 'Continuar', exact: true });
        if (await go.count()) await go.click();
        await page.waitForTimeout(120);
      }
      if (n === 0 && i === finds[0]) {
        const bad = Object.entries(chapter.pasos[i].j).sort((a, b) => a[1][0] - b[1][0])[0][0];
        await user.play(bad);
        await user.sees('Todavía no');
        await user.shot('fallo');
        await user.press('Intentar otra vez');
      }
      await user.play(chapter.pasos[i].u);
      await page.getByRole('heading', { name: /^(Bien|También sirve)$/ }).or(page.getByRole('button', { name: /Continuar|Terminar/ })).first().waitFor();
      if (n === 0 && i === finds[0]) await user.shot('acierto');
    }
    for (let k = 0; k < 400 && !(await page.getByRole('button', { name: 'Terminar', exact: true }).count()); k++) {
      const go = page.getByRole('button', { name: 'Continuar', exact: true });
      if (await go.count()) await go.click();
      await page.waitForTimeout(120);
    }
    await user.shot(`cierre-${n}`);
    await user.press('Terminar');
    user.boards.clear();
    await user.shot(`resultado-${n}`);
    if (n < study.capitulos.length - 1) await user.press('Siguiente capítulo');
  }
  await user.sees(study.capitulos.length > 1 ? 'Estudio terminado' : 'Partida terminada');
  const asked = study.capitulos.flatMap((c) => c.pasos).filter((p) => p.b).length;
  assert.deepEqual((await user.state()).estudios[id].ultima, [asked - 1, asked]);
};

/** «Adivina la jugada»: elegir la partida en la lista y jugarla entera con las negras. */
scenarios.adivina = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'dark' }, 'tocar', CourseUser);
  user.notation = true;
  await user.seed(approvedState(curriculum.map((s) => s.id)));
  await user.goTo('estudios/adivina');
  await user.sees('Abrir una al azar');
  const list = JSON.parse(readFileSync(new URL('../src/estudios/adivina.json', import.meta.url), 'utf8'));
  const { id, resumen, titulo } = list.find((f) => JSON.parse(readFileSync(new URL(`../public/estudios/${f.id}.json`, import.meta.url), 'utf8')).capitulos[0].bando === 'black');
  await user.page.getByRole('heading', { name: resumen }).tap();
  await user.sees(titulo);
  await user.shot('lista');
  await resuelve(user, id);
  await user.press('Elegir otra partida');
  await user.sees('Abrir una al azar');
  return user;
};

/** Guarda los problemas que la app descarga y reconoce el que está en el tablero. */
function conProblemas(user) {
  const known = [];
  const { page } = user;
  page.on('response', async (r) => {
    if (!r.url().includes('/problemas/')) return;
    try { known.push(...lee(await r.text())); } catch (e) { known.fallo = `${r.url()}: ${e.message}`; }
  });
  const grid = () => page.locator('main .tablero [role=gridcell]').evaluateAll((cells) => cells.map((c) => `${c.dataset.casilla}, ${c.getAttribute('aria-label').split(', ').filter((x) => x !== 'en jaque').at(-1)}`).sort().join('|'));
  const same = (fen) => describe(fen).split('|').sort().join('|');
  return async (antes) => {
    for (let i = 0; i < 100; i++) {
      const now = (await page.locator('main .tablero').count()) ? await grid() : '';
      const p = known.find((x) => x.id !== antes && now === same(fenOf(play(load(x.fen), x.jugadas[0]))));
      if (p) return p;
      await page.waitForTimeout(100);
    }
    throw new Error(`no reconozco el problema en pantalla (${known.length} leídos, ${known.fallo ?? 'sin fallos de lectura'}): ${await grid()}`);
  };
}
scenarios['resuelve-problemas'] = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
  const { page } = user;
  user.notation = true;
  const current = conProblemas(user);
  await user.seed(approvedState(before('mate-en-dos')));
  await user.press('Problemas');
  await user.press('Resolver 10 problemas mezclados');
  let last;
  for (let i = 0; i < 10; i++) {
    const p = await current(last);
    last = p.id;
    await page.waitForTimeout(300);
    if (i === 1) {
      // Falla a propósito: una jugada que no es la solución ni un mate.
      const pos = play(load(p.fen), p.jugadas[0]);
      await user.move(legalMoves(pos).find((u) => u.length === 4 && u !== p.jugadas[1] && !play(pos, u).isCheckmate()));
      await user.shot('fallo');
      await user.press(/^Ver la solución/);
    } else for (const [k, uci] of p.jugadas.slice(1).entries()) if (k % 2 === 0) { await user.play(uci); await page.waitForTimeout(500); }
    if (i < 2) await user.shot(`resuelto-${i}`);
    await user.press(i === 9 ? 'Ver mi resultado' : 'Siguiente problema');
  }
  await user.sees('de 10 a la primera');
  await user.shot('serie');
  const { problemas } = await user.state();
  assert.equal(problemas.hechos, 10);
  assert.equal(problemas.bien, 9);
  // El fallado vuelve al día siguiente.
  await page.clock.install({ time: Date.now() + 86_400_000 });
  await page.reload();
  await user.goTo('problemas');
  await user.press('Repetir el que fallaste');
  await current();
  user.boards.clear();
  // Contra reloj: dos aciertos y tres fallas terminan la ronda.
  await user.goTo('problemas/reloj');
  await user.press('Empezar');
  last = undefined;
  for (let i = 0; i < 5; i++) {
    const p = await current(last);
    last = p.id;
    const pos = play(load(p.fen), p.jugadas[0]);
    if (i < 2) for (const [k, uci] of p.jugadas.slice(1).entries()) { if (k % 2 === 0) { await user.play(uci); await page.waitForTimeout(300); } }
    else await user.move(legalMoves(pos).find((u) => u.length === 4 && u !== p.jugadas[1] && !play(pos, u).isCheckmate()));
    await page.waitForTimeout(300);
  }
  await user.sees('Tres equivocaciones');
  await user.shot('reloj');
  assert.equal((await user.state()).problemas.marca, 2);
  return user;
};
scenarios['resuelve-estudio'] = async (open) => {
  const user = await open({ viewport: { width: 1280, height: 800 }, colorScheme: 'light' }, 'raton', CourseUser);
  const { page } = user;
  user.notation = true;
  await user.seed(approvedState(curriculum.map((s) => s.id)));
  await resuelve(user, 'lucena-philidor');
  // Explorador: jugar la apertura española y ver su nombre.
  await user.goTo('estudios/aperturas');
  await user.sees('Mueve para empezar');
  for (const uci of ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5']) { await user.move(uci); await page.waitForTimeout(250); }
  await user.sees('Apertura española');
  await user.shot('espanola');
  return user;
};
scenarios['descarga-todo'] = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
  const { page } = user;
  user.notation = true;
  await page.evaluate(() => navigator.serviceWorker.ready);
  await user.seed(approvedState(curriculum.map((s) => s.id)));
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await user.goTo('ajustes');
  await user.press(/^Descargar problemas y estudios/);
  await page.getByText('Todo está descargado').waitFor({ timeout: 60_000 });
  await user.shot('descargado');
  await page.context().setOffline(true);
  await page.reload();
  await user.goTo('problemas/hoy');
  await user.sees('Encuentra la mejor jugada');
  await user.goTo('estudios/lucena-philidor');
  await user.sees('Construir el puente');
  await user.goTo('estudios/aperturas');
  await user.sees('Mueve para empezar');
  return user;
};

/** Pantallas de problemas, estudios, explorador y camino, con y sin historial. */
const training = {
  problemas: ['problemas', 'problemas/hoy'],
  'problemas-formas': ['problemas/largo', 'problemas/ciegas', 'problemas/reloj'],
  estudios: ['estudios', 'estudios/lucena-philidor'],
  'estudios-explora': ['estudios/adivina', 'estudios/aperturas'],
  camino: ['camino', 'ajustes'],
};
for (const [name, pages] of Object.entries(training)) {
  scenarios[`entrena-${name}`] = async (open) => {
    const user = await open({ viewport: { width: 390, height: 844 }, hasTouch: true }, 'tocar', CourseUser);
    user.notation = true;
    await user.seed(approvedState(curriculum.map((s) => s.id)));
    return inspectPages(user, pages);
  };
}

async function inspectPages(user, pages) {
  const { page } = user;
  const found = [];
  for (const [width, height, size] of [[320, 568, 100], [390, 844, 100], [390, 844, 200], [1280, 800, 100]]) {
    await page.setViewportSize({ width, height });
    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: theme });
      for (const path of pages) {
        await user.goTo(path);
        await page.locator('h1, h2').first().waitFor();
        if (path.startsWith('leccion')) await page.locator('cg-board').waitFor();
        await page.evaluate((n) => { document.documentElement.style.fontSize = n === 100 ? '' : `${n}%`; }, size);
        await page.waitForTimeout(120);
        const problems = await page.evaluate(inspect);
        found.push(...problems.map((text) => `${width} px, letra ${size} %, ${theme}, ${path}: ${text}`));
        await user.shot(`${width}-${size}-${theme}-${path.replace('/', '-')}`);
      }
    }
  }
  assert.equal(found.length, 0, [...new Set(found)].join('\n'));
  return user;
}

/** Corre dentro de la página: desbordes, botones chicos, contraste y contenido tapado por la barra de abajo. */
function inspect() {
  const problems = [];
  const root = document.documentElement;
  if (root.scrollWidth > root.clientWidth) problems.push(`se desborda ${root.scrollWidth - root.clientWidth} px`);
  const channels = (c) => (c.match(/[\d.]+/g) ?? []).map(Number);
  const light = (c) => { const [r, g, b] = channels(c).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const background = (el) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (channels(c)[3] !== 0) return c; } return 'rgb(255, 255, 255)'; };
  const name = (el) => `«${(el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 40)}»`;
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== 'hidden'; };
  for (const el of document.querySelectorAll('main button, main a, main label')) {
    if (el.closest('.cg-wrap, [role=grid]') || !visible(el) || getComputedStyle(el).display === 'inline') continue;
    const { height } = el.getBoundingClientRect();
    if (height < 44) problems.push(`${name(el)} mide ${Math.round(height)} px de alto`);
  }
  const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement;
    if (!walker.currentNode.data.trim() || !visible(el) || el.closest('.cg-wrap') || el.matches(':disabled')) continue;
    const [a, b] = [light(getComputedStyle(el).color), light(background(el))].sort((x, y) => y - x);
    if ((a + 0.05) / (b + 0.05) < 4.5) problems.push(`${name(el)} tiene contraste ${((a + 0.05) / (b + 0.05)).toFixed(2)}`);
    const box = el.getBoundingClientRect();
    if (box.right > root.clientWidth + 1 || box.left < -1) problems.push(`${name(el)} se sale del ancho`);
  }
  for (const el of document.querySelectorAll('.jugador > .crece')) if (el.scrollWidth > el.clientWidth) problems.push(`${name(el)} no cabe junto al reloj`);
  // Con la página hasta abajo, la barra fija no debe tapar lo último.
  window.scrollTo(0, root.scrollHeight);
  const fixed = [...document.querySelectorAll('main *')].filter((e) => ['fixed', 'sticky'].includes(getComputedStyle(e).position) && visible(e));
  for (const bar of fixed) {
    const top = bar.getBoundingClientRect();
    for (const el of document.querySelectorAll('main p, main button, main a')) {
      const r = el.getBoundingClientRect();
      if (!bar.contains(el) && !el.contains(bar) && visible(el) && r.bottom > top.top + 1 && r.top < top.bottom - 1 && r.left < top.right && r.right > top.left) problems.push(`${name(el)} queda tapado`);
    }
  }
  window.scrollTo(0, 0);
  return problems;
}

/**
 * Texto libre opcional, con el servidor simulado. Solo corre si se pide y con la app construida así:
 * `VITE_TEXTO_LIBRE=si npx vite build --outDir dist-ia && DIST=dist-ia node e2e/flujo.mjs texto-libre`.
 */
scenarios['texto-libre'] = async (open) => {
  const user = await open({ ...devices['iPhone 15'], colorScheme: 'light' }, 'tocar', CourseUser);
  const sent = [];
  let status = 200;
  await user.page.context().route('**/api/razon', async (route) => {
    sent.push({ code: route.request().headers().authorization, ...route.request().postDataJSON() });
    await route.fulfill({ status, json: status === 200 ? { opcion: sent.at(-1).opciones[1].id } : { error: 'no' } });
  });
  const known = before('casilla-segura');
  user.notation = true;
  user.notacion = 'es';
  await user.seed(approvedState(known));
  await user.goTo('ajustes');
  await user.page.getByLabel('Código de acceso').fill('prueba');
  await user.page.getByLabel('Código de acceso').blur();
  await user.sees('Código guardado');
  await user.shot('codigo');
  user.onReason = async () => {
    user.onReason = undefined;
    const compare = user.page.getByRole('button', { name: 'Comparar con las opciones' });
    assert.ok(await compare.isDisabled());
    await user.page.getByLabel('O escríbela con tus palabras').fill('vi que un peón la podía capturar');
    await compare.tap();
    await user.sees('Lo que escribiste se parece a');
    await user.shot('interpretado');
    assert.equal(sent[0].code, 'Bearer prueba');
    assert.deepEqual(Object.keys(sent[0]).sort(), ['code', 'opciones', 'pregunta', 'texto']);
    status = 401;
    await compare.tap();
    await user.sees('El código de acceso no es correcto');
    user.problems.length = 0;
  };
  await user.course('casilla-segura');
  assert.equal(sent.length, 2, 'no apareció la pregunta por la razón');
  return user;
};

/** Una jugada legal que no captura, tomada del análisis guardado. */
function quietMove(p) {
  const occupied = new Set(describe(p.fen).split('|').filter((d) => !d.endsWith('vacía')).map((d) => d.slice(0, 2)));
  return Object.keys(p.jugadas).find((uci) => !occupied.has(uci.slice(2, 4)));
}

/** Con la galleta `version`, el servidor entrega la app como si acabara de publicarse otra versión. */
const conVersionNueva = {
  name: 'version-nueva',
  configurePreviewServer(s) {
    s.middlewares.use('/sw.js', (req, res, next) => {
      if (!req.headers.cookie?.includes('version=nueva')) return next();
      res.setHeader('content-type', 'text/javascript');
      res.end(readFileSync(`${process.env.DIST ?? 'dist'}/sw.js`, 'utf8').replace(/maestro-\$\{"/, '$&nueva-'));
    });
  },
};

/** Con `SITIO=https://…` recorre la app publicada en lugar de la compilada aquí. */
const server = process.env.SITIO ? undefined : await preview({ build: { outDir: process.env.DIST ?? 'dist' }, preview: { port: 0 }, logLevel: 'error', plugins: [conVersionNueva] });
const url = process.env.SITIO ?? server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.SITIO && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
const wanted = process.argv.slice(2);
const results = await Promise.all(Object.entries(scenarios).filter(([name]) => (wanted.length === 0 ? !name.startsWith('curso:') && name !== 'texto-libre' : wanted.includes(name))).map(async ([name, run]) => {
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
await server?.close();
process.exit(results.every(Boolean) ? 0 : 1);
