import { useEffect, useMemo, useState } from 'preact/hooks';
import { cargaArbol, clave, type Arbol } from '../aperturas/arbol.ts';
import { san } from '../rules/names.ts';
import { fenOf, INICIO, load, play } from '../rules/position.ts';
import { Message } from './block.tsx';
import { Board } from './board.tsx';
import { Explore } from './explore.tsx';
import { Auxiliar, Stage } from './parts.tsx';
import { useStore } from './store.ts';

const miles = (n: number) => n.toLocaleString('es-MX');
/** Con menos partidas, los porcentajes dicen más de la suerte que de la jugada. */
const BASTAN = 30;

/** Tablero libre con el nombre de cada apertura y lo que jugaron los maestros. */
export function Explorador() {
  const { notation } = useStore();
  const [tree, setTree] = useState<Arbol>();
  const [failed, setFailed] = useState(false);
  const [moves, setMoves] = useState<string[]>([]);
  const [side, setSide] = useState<'white' | 'black'>('white');
  const [trying, setTrying] = useState(false);
  const load_ = () => { setFailed(false); cargaArbol().then(setTree, () => setFailed(true)); };
  useEffect(load_, []);
  const positions = useMemo(() => { const list = [load(INICIO)]; for (const u of moves) list.push(play(list.at(-1)!, u)); return list; }, [moves]);
  if (failed) return <Message titulo="No se cargó el explorador"><p>Se descarga la primera vez que lo abres. Revisa la conexión.</p><button type="button" class="principal" onClick={load_}>Cargar el explorador otra vez</button></Message>;
  if (!tree) return <Message titulo="Explorador de aperturas"><p role="status">Cargando las aperturas.</p></Message>;
  const pos = positions.at(-1)!;
  const names = positions.map((p) => tree.nodos[clave(p)]?.[0] ?? 0);
  const at = names.findLastIndex((n) => n > 0);
  const name = at < 0 ? undefined : tree.nombres[names[at]! - 1]!;
  const [, ...next] = tree.nodos[clave(pos)] ?? [0];
  const total = next.reduce((n, [, a, b, c]) => n + a + b + c, 0);
  const said = moves.map((u, i) => `${i % 2 === 0 ? `${i / 2 + 1}. ` : ''}${san(positions[i]!, u, notation)}`).join(' ');
  return (
    <>
      <Stage
        clave="explorador"
        avance="Explorador de aperturas"
        titulo={name ?? (moves.length === 0 ? 'Mueve para empezar' : 'Sin nombre propio')}
        tablero={<Board fen={fenOf(pos)} etiqueta="Explorador de aperturas" orientacion={side} ultima={moves.at(-1)} {...(pos.isEnd() ? {} : { onMove: (u: string) => setMoves([...moves, u]) })} />}
        acciones={<div class="auxiliares">
          {moves.length > 0 && <Auxiliar icono="regresar" onClick={() => setMoves(moves.slice(0, -1))}>Quitar la última jugada</Auxiliar>}
          {moves.length > 1 && <Auxiliar icono="repetir" onClick={() => setMoves([])}>Volver al principio</Auxiliar>}
          <Auxiliar icono="ver" onClick={() => setSide(side === 'white' ? 'black' : 'white')}>Ver desde las {side === 'white' ? 'negras' : 'blancas'}</Auxiliar>
          {!pos.isEnd() && <Auxiliar icono="explorar" onClick={() => setTrying(true)}>Probar contra la computadora</Auxiliar>}
        </div>}
      >
        {moves.length > 0 && <p><strong>{said}</strong></p>}
        {at >= 0 && at < moves.length && <p class="nota">Ese es el último nombre conocido por este camino.</p>}
        {next.length === 0
          ? <p>De aquí en adelante ya no hay jugadas registradas. Puedes seguir moviendo.</p>
          : <p>{total > 0 ? `En ${miles(total)} partidas de torneo se siguió así.` : 'Caminos que tienen nombre:'}</p>}
        {next.length > 0 && (
          <ul class="grupo caminos">
            {next.map(([u, a, b, c]) => {
              const n = a + b + c;
              const child = tree.nodos[clave(play(pos, u))]?.[0];
              const pct = (x: number) => Math.round((x / n) * 100);
              return (
                <li key={u}>
                  <button type="button" class="renglon-lista" onClick={() => setMoves([...moves, u])}>
                    <span class="crece">
                      <strong>{san(pos, u, notation)}</strong>
                      {child ? <span class="dato">{tree.nombres[child - 1]}</span> : null}
                      {n >= BASTAN && <span class="reparto" aria-hidden="true"><span style={{ flexGrow: a }} /><span style={{ flexGrow: b }} /><span style={{ flexGrow: c }} /></span>}
                      {n >= BASTAN && <span class="dato">Ganan blancas {pct(a)} %, tablas {pct(b)} %, ganan negras {pct(c)} %</span>}
                    </span>
                    <span class="dato">{n > 0 ? miles(n) : ''}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {moves.length === 0 && <p class="nota">Las cuentas salen de {miles(tree.partidas)} partidas de torneo jugadas hasta 2007. Dicen qué se jugaba, no qué es mejor: para eso, prueba la posición contra la computadora.</p>}
      </Stage>
      {trying && <Explore fen={fenOf(pos)} onClose={() => setTrying(false)} />}
    </>
  );
}
