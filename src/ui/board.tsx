import '@lichess-org/chessground/assets/chessground.base.css';
import '@lichess-org/chessground/assets/chessground.cburnett.css';
import { Chessground } from '@lichess-org/chessground';
import type { Api } from '@lichess-org/chessground/api';
import type { Config } from '@lichess-org/chessground/config';
import type { Key } from '@lichess-org/chessground/types';
import { chessgroundDests } from 'chessops/compat';
import { makeSquare, parseSquare } from 'chessops/util';
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { CALIDAD, type Calidad } from '../analysis/calidad.ts';
import type { Arrow } from '../analysis/diagnosis.ts';
import { colorName, roleName } from '../rules/names.ts';
import { conEnroque, loadLoose, quietDests } from '../rules/position.ts';
import { useStore } from './store.ts';

interface Props {
  fen: string;
  /** Nombre del tablero para lectores de pantalla. */
  etiqueta: string;
  /** Permite mover las piezas de quien tiene el turno. */
  onMove?: (uci: string) => void;
  /** Permite tocar una casilla, sin mover. */
  onPick?: (square: string) => void;
  orientacion?: 'white' | 'black';
  flechas?: Arrow[];
  /** Casilla que se está preguntando o revisando. */
  foco?: string | undefined;
  ultima?: string | undefined;
  /** Casillas señaladas con un punto: a dónde puede ir una pieza. */
  destinos?: string[] | undefined;
  /** Casillas que el usuario marcó, y las que marcó de más. */
  marcas?: string[];
  sobran?: string[] | undefined;
  /** Sin valor, las letras y números aparecen cuando ya se enseñaron. */
  coordenadas?: boolean | undefined;
  /** El rival no juega: el turno no cambia y no se revisa si la posición es alcanzable. */
  quieto?: boolean;
  ocultaJaque?: boolean | undefined;
  /** No muestra a dónde puede ir la pieza elegida. */
  ocultaDestinos?: boolean;
  /** Signo de la calificación, en la esquina de la casilla a la que se movió. */
  signo?: { casilla: string; calidad: Calidad } | undefined;
}

const CROWNS = [['q', 'Dama', 'queen'], ['r', 'Torre', 'rook'], ['b', 'Alfil', 'bishop'], ['n', 'Caballo', 'knight']] as const;

const FILES = 'abcdefgh';
const BRUSHES = {
  ataca: { key: 'ataca', color: '#1a3590', opacity: 1, lineWidth: 11 },
  defiende: { key: 'defiende', color: '#14181a', opacity: 1, lineWidth: 6 },
};
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Una pieza suelta, fuera del tablero. Decorativa. */
export function Pieza({ rol, color }: { rol: string; color: 'white' | 'black' }) {
  return <span class="pieza cg-wrap" aria-hidden="true" dangerouslySetInnerHTML={{ __html: `<piece class="${rol} ${color}"></piece>` }} />;
}

export function Board(props: Props) {
  const { fen, etiqueta, orientacion = 'white', flechas = [], foco, ultima, destinos = [], marcas = [], sobran = [], quieto = false, ocultaJaque = false, ocultaDestinos = false } = props;
  const { notation } = useStore();
  const letters = props.coordenadas ?? notation !== 'palabras';
  const host = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const api = useRef<Api | undefined>(undefined);
  const latest = useRef(props);
  latest.current = props;
  /** Cambia después de cada jugada para que el tablero vuelva a lo que indica `fen`. */
  const [moves, setMoves] = useState(0);
  const [cursor, setCursor] = useState('e4');
  const [selected, setSelected] = useState<string>();
  const [crowning, setCrowning] = useState<string>();
  const pos = useMemo(() => loadLoose(fen), [fen]);
  const dests = useMemo(() => (quieto ? new Map([...pos.board[pos.turn]].map((from) => [makeSquare(from) as Key, [...quietDests(pos, from)].map(makeSquare) as Key[]] as const).filter(([, to]) => to.length > 0)) : chessgroundDests(pos)), [pos, quieto]);
  const canMove = props.onMove !== undefined;
  const canPick = props.onPick !== undefined;

  const classes = () => {
    const map = new Map<Key, string>();
    const add = (list: (string | undefined)[], name: (s: string) => string) => {
      for (const s of list) if (s) map.set(s as Key, [map.get(s as Key), name(s)].filter(Boolean).join(' '));
    };
    add(destinos, (s) => (pos.board.get(parseSquare(s)!) ? 'move-dest oc' : 'move-dest'));
    add(marcas, () => 'marca');
    add(sobran, () => 'sobra');
    add([foco], () => 'foco');
    return map;
  };

  const config = (): Config => ({
    fen,
    orientation: orientacion,
    turnColor: pos.turn,
    check: !ocultaJaque && pos.isCheck(),
    lastMove: ultima ? [ultima.slice(0, 2) as Key, ultima.slice(2, 4) as Key] : [],
    coordinates: letters,
    animation: { enabled: !reducedMotion(), duration: 250 },
    highlight: { lastMove: true, check: true, custom: classes() },
    selectable: { enabled: canMove },
    draggable: { enabled: canMove },
    movable: { free: false, showDests: !ocultaDestinos, ...(canMove ? { color: pos.turn, dests } : { dests: new Map() }) },
    premovable: { enabled: false },
    drawable: {
      enabled: false,
      visible: true,
      brushes: BRUSHES as never,
      autoShapes: flechas.map((f) => ({ orig: f.desde as Key, dest: f.hasta as Key, brush: f.papel, ...(f.numero ? { label: { text: String(f.numero), fill: '#14181a' } } : {}) })),
    },
    events: {
      select: (key) => {
        setCursor(key);
        latest.current.onPick?.(key);
        queueMicrotask(() => setSelected(api.current?.state.selected));
      },
    },
  });

  useLayoutEffect(() => {
    const board = Chessground(host.current!, {
      ...config(),
      movable: {
        ...config().movable,
        events: {
          after: (from, to) => {
            const { onMove, fen: current } = latest.current;
            const now = loadLoose(current);
            const promotes = now.board.pawn.has(parseSquare(from)!) && /[18]/.test(to);
            setSelected(undefined);
            if (promotes) return setCrowning(`${from}${to}`);
            onMove?.(conEnroque(now, `${from}${to}`));
            setMoves((n) => n + 1);
          },
        },
      },
    });
    api.current = board;
    // chessground recuerda dónde está el tablero; si la página se acomodó, el toque caería en otra casilla.
    const refresh = () => board.state.dom.bounds.clear();
    const element = host.current!;
    for (const type of ['touchstart', 'mousedown']) element.addEventListener(type, refresh, { capture: true, passive: true });
    return () => {
      for (const type of ['touchstart', 'mousedown']) element.removeEventListener(type, refresh, { capture: true });
      board.destroy();
    };
  }, []);

  useLayoutEffect(() => {
    api.current!.cancelMove();
    api.current!.set(config());
    setSelected(undefined);
  }, [fen, orientacion, canMove, canPick, foco, ultima, letters, quieto, ocultaJaque, ocultaDestinos, JSON.stringify([flechas, destinos, marcas, sobran]), moves]);

  const files = orientacion === 'white' ? [...FILES] : [...FILES].reverse();
  const ranks = orientacion === 'white' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const describe = (square: string) => {
    const piece = pos.board.get(parseSquare(square)!);
    const place = letters ? square : `fila ${square[1]}, columna ${FILES.indexOf(square[0]!) + 1}`;
    return `${place}, ${piece ? `${roleName(piece.role)} ${colorName(piece.color, piece.role)}` : 'vacía'}${!ocultaJaque && piece?.role === 'king' && piece.color === pos.turn && pos.isCheck() ? ', en jaque' : ''}${marcas.includes(square) ? ', marcada' : ''}${sobran.includes(square) ? ', marcada de más' : ''}${foco === square ? ', señalada' : ''}${destinos.includes(square) ? ', con círculo' : ''}`;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (event.key === 'Escape' && selected) {
      event.preventDefault();
      event.stopPropagation();
      api.current!.cancelMove();
      setSelected(undefined);
      return;
    }
    const from = (event.target as HTMLElement).dataset.casilla;
    if (!step || !from) return;
    event.preventDefault();
    const column = files.indexOf(from[0]!) + step[0]!;
    const row = ranks.indexOf(Number(from[1])) + step[1]!;
    const next = files[column] && ranks[row] ? `${files[column]}${ranks[row]}` : from;
    setCursor(next);
    grid.current!.querySelector<HTMLElement>(`[data-casilla="${next}"]`)!.focus();
  };

  const interactive = canMove || canPick;
  const mark = props.signo && CALIDAD[props.signo.calidad];
  return (
    <div class="tablero">
      <div class="tablero-piezas" ref={host} aria-hidden="true" />
      <div class="tablero-teclado" role="grid" aria-label={etiqueta} aria-readonly={!interactive} ref={grid} onKeyDown={onKeyDown}>
        {ranks.map((rank) => (
          <div role="row" key={rank}>
            {files.map((file) => {
              const square = `${file}${rank}`;
              return (
                <button
                  type="button"
                  role="gridcell"
                  key={square}
                  data-casilla={square}
                  tabIndex={square === cursor ? 0 : -1}
                  aria-label={describe(square)}
                  aria-selected={square === selected}
                  aria-disabled={!interactive}
                  onClick={() => interactive && api.current!.selectSquare(square as Key)}
                />
              );
            })}
          </div>
        ))}
      </div>
      {mark?.signo && (
        <span class="signo" aria-hidden="true" data-tono={mark.tono} style={{ left: `${(files.indexOf(props.signo!.casilla[0]!) + 1) * 12.5}%`, top: `${ranks.indexOf(Number(props.signo!.casilla[1])) * 12.5}%` }}>{mark.signo}</span>
      )}
      {crowning && (
        <div class="corona" data-color={pos.turn} role="group" aria-label="Elige en qué se convierte el peón">
          {CROWNS.map(([letter, name, role], i) => (
            <button
              type="button"
              class="secundario"
              key={letter}
              ref={(e) => { if (i === 0) e?.focus(); }}
              onClick={() => {
                setCrowning(undefined);
                props.onMove?.(`${crowning}${letter}`);
                setMoves((n) => n + 1);
              }}
            >
              <Pieza rol={role} color={pos.turn} />{name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
