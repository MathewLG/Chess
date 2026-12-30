/** Resuelve cualquier lección del curso leyendo el progreso guardado y las respuestas de `src/lecciones`. */
import assert from 'node:assert/strict';
import { construye, lecciones } from '../src/lecciones/index.ts';
import { estadoDe, finalDe } from '../src/analysis/meta.ts';
import { fenOf, load, play } from '../src/rules/position.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';
import { User } from './usuario.mjs';

/** Un solo Stockfish para todos los recorridos: el paquete no admite dos a la vez. */
let engine;
const KIND = { propia: 'Práctica', examen: 'Examen', repaso: 'Repaso' };

export class CourseUser extends User {
  /** Responde la tarea en pantalla. Con `wrong`, da una respuesta equivocada si se puede. */
  async solve(t) {
    const { accion, correcta } = t;
    if (t.vista.previa) await this.page.waitForTimeout(900 * t.vista.previa.length);
    if (correcta[0] === 'ninguna') await this.press(exact(accion.ninguna));
    else if (accion.tipo === 'casillas') {
      for (const square of correcta) await this.pick(square);
      if (accion.varias) await this.press('Comprobar');
    } else if (accion.tipo === 'opcion') await this.press(exact(accion.opciones.find((o) => o.id === correcta[0]).texto));
    else if (accion.tipo === 'nombre') {
      await this.press(exact(correcta[0][0]));
      await this.press(exact(correcta[0][1]));
    } else if (accion.tipo === 'linea') {
      for (const [i, uci] of correcta.entries()) if (i % 2 === 0) { await this.play(uci); await this.page.waitForTimeout(400); }
    } else if (accion.tipo === 'partida') return this.game(t);
    else {
      for (const uci of correcta) { await this.play(uci); await this.page.waitForTimeout(80); }
      if (accion.tipo === 'todas') await this.press(exact(accion.ninguna));
    }
    const foresight = t.prevision?.(correcta);
    if (foresight) {
      await this.sees('¿Qué responderá el rival?');
      await this.play(foresight.correctas[0]);
    }
    if (t.razon) await this.press(exact(t.razon.opciones.find((o) => o.id === t.razon.correcta).texto));
    return true;
  }
  async play(uci) {
    await this.move(uci.slice(0, 4));
    if (uci.length === 5) await this.press({ q: 'Dama', r: 'Torre', b: 'Alfil', n: 'Caballo' }[uci[4]]);
  }
  /** Juega la partida contra el rival de la app con jugadas de Stockfish y dice cómo terminó. */
  async game({ vista, accion: { meta } }) {
    engine ??= createNodeEngine();
    const moves = async () => (await this.state()).enCurso?.jugadas ?? [];
    let list = [];
    for (let turn = 0; turn < 150 && estadoDe(vista.fen, meta, list).resultado === 'sigue'; turn++) {
      const pos = list.reduce(play, load(vista.fen));
      if (pos.turn === meta.bando) {
        const [best] = await engine.analyse(fenOf(pos), 1);
        await this.sees('Te toca');
        await this.play(best.move);
      }
      const before = list.length;
      for (let i = 0; i < 60 && list.length === before; i++) list = await moves();
      assert.ok(list.length > before, 'la partida se detuvo');
      if (turn === 6) await this.shot('partida');
    }
    if (meta.gana === 'terminar') {
      await this.sees('¿Cómo terminó la partida?');
      const end = finalDe(vista.fen, list);
      const mated = list.reduce(play, load(vista.fen)).turn === meta.bando;
      await this.shot('partida-terminada');
      await this.press({ mate: mated ? 'Recibí jaque mate' : 'Di jaque mate', ahogado: 'Tablas: rey ahogado', repeticion: 'Tablas por repetición', insuficiente: 'Tablas por material insuficiente', cincuenta: 'Tablas por 50 jugadas' }[end]);
    }
    await this.press('Continuar');
    return true;
  }
  level() { return this.notacion ?? 'palabras'; }

  /** Lección completa, con capturas de cada pantalla. */
  async course(skill) {
    this.skill = skill;
    const lesson = lecciones.get(skill);
    await lesson.datos?.();
    await this.goTo(`leccion/${skill}`);
    for (const [i, paso] of lesson.pasos.entries()) {
      await this.sees(`${paso.rotulo}, ${i + 1} de ${lesson.pasos.length}`);
      if (paso.tipo === 'idea') await this.page.waitForTimeout(850 * (paso.tablero.previa?.length ?? 0));
      await this.shot(`${skill}-${i + 1}`);
      if (paso.tipo === 'haz') {
        await this.solve(construye(lesson, paso.tarea, this.level()));
        await this.page.getByRole('button', { name: /^(Seguir|Practicar|Intentar otra vez)$/ }).waitFor();
        assert.match(await this.heading(), /^(Bien|Ahora sí|Ganaste la guerra de peones)$/, `${skill} ${paso.tarea}`);
      }
      await this.press(/^(Seguir|Practicar)$/);
    }
    for (const kind of ['propia', 'examen']) {
      await this.taskBlock(skill, kind);
      if (kind === 'propia') await this.press('Hacer el examen');
    }
    await this.sees('Habilidad aprobada');
  }
  async taskBlock(skill, kind) {
    const lesson = lecciones.get(skill);
    await this.sees(`${KIND[kind]}, 1 de`);
    const { ids } = (await this.progress(skill)).bloque;
    for (const [i, id] of ids.entries()) {
      await this.sees(`${KIND[kind]}, ${i + 1} de`);
      await this.shot(`${skill}-${kind}-${i + 1}`);
      await this.solve(construye(lesson, id, this.level()));
      const button = this.page.getByRole('button', { name: /Ver mi resultado|Pasar a otra posición/ });
      await button.waitFor();
      assert.equal(await this.heading(), 'Bien', id);
      await this.press(/Ver mi resultado|Pasar a otra posición/);
    }
    await this.page.waitForURL(/resultado/);
  }
}
const exact = (text) => new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
