import assert from 'node:assert/strict';

export const SHOTS = process.env.CAPTURAS;

/** Controla la app como lo haría una persona. `input` decide si toca, arrastra o usa el teclado. */
export class User {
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
    if (this.notation !== undefined && this.notation !== false) return;
    const text = await this.page.evaluate(() => [document.body.innerText, ...[...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')), ...[...document.querySelectorAll('coords')].map((e) => `letras-visibles ${e.textContent}`)].join('\n'));
    assert.doesNotMatch(text, /\b[a-h][1-8]\b|x[a-h][1-8]|O-O|letras-visibles/);
  }
  /** El tablero no se mueve ni cambia de tamaño entre pantallas de trabajo: depende de la ventana, no del texto. */
  async steadyBoard() {
    const now = await this.page.evaluate(() => {
      const area = document.querySelector('.mesa-tablero');
      if (!area) return;
      const { x, y, width, height } = area.getBoundingClientRect();
      const board = area.querySelector('.pareja') ? width : area.querySelector('.tablero').getBoundingClientRect().width;
      return { key: [innerWidth, innerHeight, getComputedStyle(document.documentElement).fontSize].join(' '), box: [x, y + scrollY, width, height, board].map((n) => Math.round(n)).join(' ') };
    });
    if (!now) return;
    // Al leer un texto largo se desplaza solo el texto; la página y el tablero se quedan quietos.
    const moved = await this.page.evaluate(() => {
      const panel = document.querySelector('.mesa-panel');
      const top = () => document.querySelector('.mesa-tablero').getBoundingClientRect().top;
      const [before, at] = [top(), panel.scrollTop];
      panel.scrollTop = panel.scrollHeight;
      scrollTo(0, 9999);
      const result = { page: scrollY, board: top() - before, rest: panel.scrollHeight - panel.clientHeight - panel.scrollTop };
      panel.scrollTop = at;
      return result;
    });
    assert.ok(moved.page === 0 && moved.board === 0 && moved.rest <= 1, `se desplaza más que el texto: ${JSON.stringify(moved)}`);
    this.boards ??= new Map();
    const known = this.boards.get(now.key) ?? now.box;
    assert.equal(now.box, known, `el tablero cambió de lugar o de tamaño (${now.key})`);
    this.boards.set(now.key, known);
  }
  async press(name) {
    await this.noNotation();
    await this.steadyBoard();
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
    await this.steadyBoard();
    const overflow = await this.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(overflow <= 0, `${name}: se desborda ${overflow}px`);
    if (!SHOTS) return;
    await this.page.waitForTimeout(350);
    await this.page.screenshot({ path: `${SHOTS}/${this.name.replace(':', '-')}-${String(this.shots++).padStart(2, '0')}-${name}.png` });
  }
  /** Guarda un estado y vuelve a abrir la app, como si se hubiera llegado hasta ahí. */
  async seed(state) {
    await this.page.evaluate((value) => new Promise((resolve, reject) => {
      const open = indexedDB.open('maestro', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('estado');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const put = open.result.transaction('estado', 'readwrite').objectStore('estado').put(value, 'actual');
        put.onsuccess = () => { open.result.close(); resolve(); };
      };
    }), state);
    await this.page.reload();
    await this.page.locator('h1').waitFor();
  }
  async goTo(path) {
    await this.page.evaluate((hash) => { location.hash = hash; }, `/${path}`);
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
  async progress(skill = this.skill ?? 'capturar-gratis') { return (await this.state()).habilidades[skill]; }
}
