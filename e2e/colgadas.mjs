/** Recorrido de «Capturar lo que está colgado», que tiene pantallas propias. */
import { readFileSync } from 'node:fs';
import { User } from './usuario.mjs';

export const positions = Object.values(JSON.parse(readFileSync(new URL('../src/content/capturar-gratis.json', import.meta.url)))).flat();
const guided = JSON.parse(readFileSync(new URL('../src/content/guiada.json', import.meta.url)));

export class HangingUser extends User {
  async lesson() {
    await this.goTo('leccion/capturar-gratis');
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
export function describe(fen) {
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
