/** Resuelve cualquier lección del curso leyendo el progreso guardado y las respuestas de `src/lecciones`. */
import assert from 'node:assert/strict';
import { construye, lecciones } from '../src/lecciones/index.ts';
import { estadoDe, finalDe } from '../src/analysis/meta.ts';
import { fenOf, legalMoves, load, play } from '../src/rules/position.ts';
import { parseSquare } from 'chessops/util';
import { saldo } from '../src/rules/cambios.ts';
import { createNodeEngine } from '../src/validator/node-engine.ts';
import { User } from './usuario.mjs';

/** Un solo Stockfish para todos los recorridos: el paquete no admite dos a la vez. */
let engine;
const INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const KIND = { propia: 'Práctica', examen: 'Examen', repaso: 'Repaso' };

export class CourseUser extends User {
  /** Responde la tarea en pantalla. Con `wrong`, da una respuesta equivocada si se puede. */
  async solve(t) {
    const { accion, correcta } = t;
    if (t.vista.previa) await this.page.waitForTimeout(900 * t.vista.previa.length);
    if (t.candidatas && correcta[0] !== 'ninguna') await this.candidates(t);
    else if (correcta[0] === 'ninguna') await this.press(exact(accion.ninguna));
    else if (accion.tipo === 'casillas') {
      for (const square of correcta) await this.pick(square);
      // La descripción de la casilla no basta: la marca también debe verse.
      if (accion.varias) await this.page.waitForFunction((n) => [...document.querySelectorAll('.tablero square.marca')].filter((e) => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0).length === n, correcta.length, { timeout: 3000 });
      if (accion.varias) await this.press('Comprobar');
    } else if (accion.tipo === 'opcion') await this.press(exact(accion.opciones.find((o) => o.id === correcta[0]).texto));
    else if (accion.tipo === 'nombre') {
      await this.press(exact(correcta[0][0]));
      await this.press(exact(correcta[0][1]));
    } else if (accion.tipo === 'linea') {
      for (const [i, uci] of correcta.entries()) if (i % 2 === 0) {
        await this.play(uci);
        if (i === 0) await this.foresee(t);
        await this.page.waitForTimeout(400);
      }
    } else if (accion.tipo === 'partida') return this.game(t);
    else {
      for (const uci of correcta) { await this.play(uci); await this.page.waitForTimeout(80); }
      if (accion.tipo === 'todas') await this.press(exact(accion.ninguna));
    }
    if (accion.tipo !== 'linea') await this.foresee(t);
    const razon = typeof t.razon === 'function' ? t.razon(correcta) : t.razon;
    if (razon) await this.onReason?.();
    if (razon) await this.press(exact(razon.opciones.find((o) => o.id === razon.correcta).texto));
    return true;
  }
  async foresee({ prevision, correcta, accion }) {
    const foresight = prevision?.(accion.tipo === 'linea' ? correcta.slice(0, 1) : correcta);
    if (!foresight) return;
    await this.sees('¿Qué responderá el rival?');
    await this.play(foresight.correctas[0]);
  }
  /** Anota dos candidatas y elige la buena. */
  async candidates({ vista, correcta }) {
    const other = legalMoves((vista.previa ?? []).reduce(play, load(vista.fen))).find((uci) => uci !== correcta[0] && uci.length === 4);
    await this.play(correcta[0]);
    await this.sees('Llevas 1');
    await this.play(other);
    await this.sees('Llevas 2');
    await this.shot('candidatas');
    await this.press('Decidir entre estas');
    await this.press(/^1\. /);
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
        // El motor entrega piezas si aun así gana; hay metas que lo prohíben.
        const keeps = ({ move }) => { const after = play(pos, move); return !legalMoves(after).some((u) => after.board.get(parseSquare(u.slice(2, 4)))); };
        // Con pocas líneas calcula más hondo; solo si ninguna conserva las piezas las mira todas.
        let lines = await engine.analyse(fenOf(pos), meta.conserva ? 4 : 1);
        if (meta.conserva && !lines.some(keeps)) lines = await engine.analyse(fenOf(pos), legalMoves(pos).length);
        const best = (meta.conserva && lines.find(keeps)) || lines[0];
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
  /** Una jugada que deja capturar algo, sin repetir la misma casilla. */
  async blunder() {
    const { jugadas } = (await this.state()).partidaAbierta;
    const pos = jugadas.reduce(play, load(INICIO));
    const cost = (uci) => {
      const after = play(pos, uci);
      return after.isEnd() ? -99 : Math.max(0, ...legalMoves(after).map((r) => (after.board.get(parseSquare(r.slice(2, 4))) ? saldo(after, r) : 0)));
    };
    return legalMoves(pos).filter((u) => u.length === 4).sort((a, b) => cost(b) - cost(a))[0];
  }
  /** Última tarea que la app guardó como vista. */
  async lastSeen(count) {
    let seen = [];
    for (let i = 0; i < 100 && seen.length < count; i++) { seen = (await this.state()).vistas; await this.page.waitForTimeout(50); }
    return seen.at(-1);
  }
  /** En la partida completa: espera el turno, juega y espera la respuesta. */
  async turn(uci) {
    await this.sees(/Te toca|Pausa para pensar/);
    const count = async () => (({ partidaAbierta, libre }) => (partidaAbierta ?? libre).jugadas.length)(await this.state());
    const before = await count();
    await this.play(uci);
    for (let i = 0; i < 40 && (await count()) < before + 2; i++);
    assert.equal(await count(), before + 2, `el rival no contestó ${uci}`);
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
        assert.match(await this.heading(), /^(Bien|Ahora sí|Ganaste la guerra de peones|Lograste la ventaja|Jaque mate)$/, `${skill} ${paso.tarea}`);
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
      assert.match(await this.heading(), /^(Bien|Jaque mate)$/, id);
      await this.press(/Ver mi resultado|Pasar a otra posición/);
    }
    await this.page.waitForURL(/resultado/);
  }
}
const exact = (text) => new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
