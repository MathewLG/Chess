/**
 * Prepara las partidas de «Adivina la jugada».
 *
 *   node scripts/importa-adivina.ts <carpeta de trabajo> <carpeta con PGN>
 *
 * Solo entran partidas que ganó el jugador elegido y donde Stockfish no le encuentra errores grandes.
 * Se pregunta donde pocas jugadas conservan la ventaja y la de la partida es una de ellas. Los encabezados
 * y las jugadas son hechos; no se copian comentarios. Lo ya analizado se guarda y no se repite.
 */
import { fork } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chessops/chess';
import { parseSan } from 'chessops/san';
import { makeUci } from 'chessops/util';
import { BIG_LOSS, SMALL_LOSS, winChance, winLoss } from '../src/analysis/score.ts';
import type { EstudioListo, Ficha, Paso } from '../src/estudios/formato.ts';
import { conEnroque, fenOf, INICIO, legalMoves, load, play } from '../src/rules/position.ts';
import { motorNativo } from '../src/validator/nativo.ts';

/** Nombre en los archivos y nombre para mostrar, en orden histórico. */
const JUGADORES: [busca: string, nombre: string][] = [
  ['Anderssen', 'Adolf Anderssen'], ['Morphy, P', 'Paul Morphy'], ['Steinitz', 'Wilhelm Steinitz'], ['Zukertort', 'Johannes Zukertort'], ['Chigorin', 'Mijaíl Chigorin'],
  ['Tarrasch', 'Siegbert Tarrasch'], ['Pillsbury', 'Harry Pillsbury'], ['Lasker, Emanuel|Lasker Emanuel', 'Emanuel Lasker'], ['Marshall, Frank', 'Frank Marshall'], ['Rubinstein, Akiba', 'Akiba Rubinstein'],
  ['Spielmann, Rudolf', 'Rudolf Spielmann'], ['Nimzowitsch', 'Aron Nimzowitsch'], ['Capablanca, Jose', 'José Raúl Capablanca'], ['Alekhine, Alexander', 'Alexander Alekhine'], ['Reti, Richard', 'Richard Réti'],
  ['Torre-Repetto|Torre, Carlos|Torre Repetto', 'Carlos Torre'], ['Menchik', 'Vera Menchik'], ['Euwe, Max', 'Max Euwe'], ['Botvinnik, Mikhail', 'Mijaíl Botvinnik'], ['Keres, Paul', 'Paul Keres'],
  ['Smyslov, Vas', 'Vasili Smyslov'], ['Bronstein, David', 'David Bronstein'], ['Geller, Efim', 'Efim Geller'], ['Petrosian, Tigran V', 'Tigrán Petrosián'], ['Tal, Mikhail', 'Mijaíl Tal'],
  ['Spassky, Boris', 'Borís Spaski'], ['Fischer, Robert', 'Robert Fischer'], ['Larsen, Bent', 'Bent Larsen'], ['Kortschnoj|Korchnoi|Kortchnoi', 'Víktor Korchnói'], ['Karpov, Anatoly', 'Anatoli Kárpov'],
  ['Kasparov, Gar', 'Garri Kaspárov'], ['Short, Nigel', 'Nigel Short'], ['Ivanchuk', 'Vasili Ivanchuk'], ['Anand, Vis', 'Viswanathan Anand'], ['Shirov, Alexei', 'Alexéi Shírov'],
  ['Polgar, Judit', 'Judit Polgár'], ['Kramnik, Vladimir', 'Vladímir Krámnik'], ['Topalov, Veselin', 'Veselin Topálov'], ['Carlsen, Magnus', 'Magnus Carlsen'],
];
const CANDIDATAS = 16;
const POR_JUGADOR = 8;
const DESDE = 8;
const PREGUNTAS = [6, 12] as const;
const RAPIDO = 60_000;
const LENTO = 700_000;

interface Cruda { hero: number; white: boolean; blancas: string; negras: string; lugar: string; año: string; moves: string[] }
interface Hecha { clave: string; mala?: true; puntos?: number; pasos?: Paso[] }

interface Nombre { nombre: string; apellido: string }
/** `Nombre|Apellido`: el apellido no siempre es la última palabra. */
const partes = (s: string): Nombre => {
  const [first, last] = s.split('|');
  return last ? { nombre: `${first} ${last}`.trim(), apellido: last } : { nombre: s, apellido: s.split(' ').at(-1)! };
};
/** Los archivos parten apellidos compuestos, quitan acentos y escriben «ue» por «ü». */
const CORREGIDO: Record<string, string> = {
  'Von': 'Curt|von Bardeleben', 'Zoltan Von Balla': 'Zoltán|von Balla', 'Jan Te Kolste': 'Jan|te Kolste', 'Loek Van Wely': 'Loek|van Wely', 'Johannes Van Mil': 'Johan|van Mil',
  'Philip Milner Barry': 'Philip|Milner-Barry', 'Miguel Cuellar Gacharna': 'Miguel|Cuéllar', 'Miguel Illescas Cordoba': 'Miguel|Illescas', 'Alfonso Romero Holmes': 'Alfonso|Romero', 'Ricardo Calvo Minguez': 'Ricardo|Calvo',
  'Jesus De la Villa Garcia': 'Jesús|de la Villa', 'Ivan Morovic Fernandez': 'Iván|Morovic', 'Fedor Dus Chotimirsky': 'Fiódor|Dus-Chotimirsky', 'Hermann Steiner': 'Steiner', 'Ernst Gruenfeld': 'Ernst Grünfeld', 'Robert Huebner': 'Robert Hübner',
  'Hans Mueller': 'Hans Müller', 'Jorgen Moeller': 'Jørgen Møller', 'Erik Jensen': 'Erik Jensen', 'Geza Maroczy': 'Géza Maróczy', 'Gideon Stahlberg': 'Gideon Ståhlberg', 'Gosta Stoltz': 'Gösta Stoltz', 'Eero Book': 'Eero Böök', 'Vaatainen': 'Väätäinen',
  'Boris Gelfand': 'Borís Gelfand', 'Oldrich Duras': 'Oldřich Duras', 'Karel Opocensky': 'Karel Opočenský', 'Dawid Przepiorka': 'Dawid Przepiórka', 'Laszlo Kovacs': 'László Kovács', 'Pal Benko': 'Pál Benkő', 'Julio Bolbochan': 'Julio Bolbochán', 'Viktor Korchnoi': 'Víktor Korchnói', 'Efim Bogoljubov': 'Yefim Bogoljubov', 'Saviely Tartakower': 'Savielly Tartakower', 'Tigran Petrosian': 'Tigrán Petrosián',
  'Aronian': 'Levon Aronian', 'Mamedyarov': 'Shakhriyar Mamedyarov', 'Movsesian': 'Sergei Movsesian',
};
const muestra = (raw: string): Nombre => {
  const hero = JUGADORES.find(([, n]) => CLAVES[raw] === n)?.[1];
  return partes(hero ?? CORREGIDO[raw] ?? raw);
};
/** Rivales que también son protagonistas de otras partidas: se escriben siempre igual. */
const CLAVES: Record<string, string> = {
  'Akiba Rubinstein': 'Akiba Rubinstein', 'Alexei Shirov': 'Alexéi Shírov', 'Anatoly Karpov': 'Anatoli Kárpov', 'Boris Spassky': 'Borís Spaski', 'Efim Geller': 'Efim Geller', 'Gary Kasparov': 'Garri Kaspárov', 'Ivanchuk': 'Vasili Ivanchuk', 'Vassily Ivanchuk': 'Vasili Ivanchuk',
  'Jose Capablanca': 'José Raúl Capablanca', 'Judit Polgar': 'Judit Polgár', 'Mikhail Botvinnik': 'Mijaíl Botvinnik', 'Mikhail Chigorin': 'Mijaíl Chigorin', 'Chigorin': 'Mijaíl Chigorin', 'Mikhail Tal': 'Mijaíl Tal', 'Vassily Smyslov': 'Vasili Smyslov', 'Veselin Topalov': 'Veselin Topálov',
  'Viktor Korchnoi': 'Víktor Korchnói', 'Vladimir Kramnik': 'Vladímir Krámnik', 'Robert Fischer': 'Robert Fischer', 'Steinitz': 'Wilhelm Steinitz',
};
const SEDE: Record<string, string> = {
  'Nuerenberg': 'Núremberg', 'Goteborg': 'Gotemburgo', 'Ostend': 'Ostende', 'Hanover': 'Hannover', 'San Sebastian': 'San Sebastián', 'Bad Pistyan': 'Piešťany', 'Teplitz-Schoenau': 'Teplice', 'Opatija Abbazia': 'Opatija', 'Maehrisch-Ostrau': 'Ostrava', 'Palma de Majorca': 'Palma de Mallorca',
  'Rovinj Zagreb': 'Rovinj y Zagreb', 'St Stefan Belgrade': 'Sveti Stefan', 'Curacao': 'Curazao', 'Milwaukee Northwestern': 'Milwaukee', 'Baku': 'Bakú', 'Parnu': 'Pärnu', 'Reykjavik': 'Reikiavik', 'Szczawno Zdroj': 'Szczawno-Zdrój', 'Salzburg': 'Salzburgo', 'Baguio City': 'Baguio', 'Rotterdam': 'Róterdam',
  'Arnhem Amsterdam': 'Arnhem y Ámsterdam', 'Leon': 'León', 'Sao Paulo': 'São Paulo', 'Monaco': 'Mónaco', 'Germany': '', 'Kherson': 'Jersón', 'Novgorod': 'Nóvgorod', 'Marienbad': 'Marienbad', 'Groningen': 'Groninga', 'Naestved': 'Næstved',
};
const sede = (g: Cruda) => (g.negras === 'Von' ? 'Hastings' : SEDE[g.lugar] ?? g.lugar);

if (process.send) {
  let nodes = RAPIDO;
  const engine = motorNativo(() => nodes);
  process.on('message', async (g: Cruda & { clave: string; dudas?: number[] }) => {
    const hecha: Hecha = { clave: g.clave };
    const positions = [load(INICIO)];
    for (const u of g.moves) positions.push(play(positions.at(-1)!, u));
    if (!g.dudas) {
      nodes = RAPIDO;
      const asks: { i: number; peso: number }[] = [];
      for (let i = 0; i < g.moves.length; i++) {
        const pos = positions[i]!;
        if ((pos.turn === 'white') !== g.white || i < 6) continue;
        const legal = legalMoves(pos).length;
        const lines = await engine.analyse(fenOf(pos), 4);
        const mine = lines.find((l) => l.move === g.moves[i]);
        const best = lines[0]!.score;
        const after = mine ? mine.score : positions[i + 1]!.isCheckmate() ? 100_000 : -(await engine.analyse(fenOf(positions[i + 1]!), 1))[0]!.score;
        const loss = winLoss(best, after);
        if (loss >= BIG_LOSS || (winChance(best) >= 60 && winChance(after) < 45)) { hecha.mala = true; break; }
        const good = lines.filter((l) => winLoss(best, l.score) < SMALL_LOSS).length;
        const recapture = i > 0 && g.moves[i - 1]!.slice(2, 4) === g.moves[i]!.slice(2, 4) && pos.board.occupied.has(squareOf(g.moves[i]!.slice(2, 4)));
        if (i < DESDE * 2 || loss >= SMALL_LOSS || good >= 4 || legal < 6 || recapture || winChance(best) > 97.5) continue;
        asks.push({ i, peso: 4 - good + (pos.board.occupied.has(squareOf(g.moves[i]!.slice(2, 4))) ? 0 : 1) });
      }
      if (!hecha.mala) {
        if (asks.length < PREGUNTAS[0]) hecha.mala = true;
        else {
          const chosen = [...asks].sort((a, b) => b.peso - a.peso || a.i - b.i).slice(0, PREGUNTAS[1]);
          hecha.puntos = chosen.reduce((n, a) => n + a.peso, 0);
          hecha.pasos = g.moves.map((u, i) => (chosen.some((c) => c.i === i) ? { u, b: 1 as const } : { u }));
        }
      }
    } else {
      nodes = LENTO;
      hecha.pasos = [];
      for (let i = 0; i < g.moves.length; i++) {
        const u = g.moves[i]!;
        if (!g.dudas.includes(i)) { hecha.pasos.push({ u }); continue; }
        const lines = await engine.analyse(fenOf(positions[i]!), 300);
        const mine = lines.find((l) => l.move === u)!;
        // Con más tiempo la jugada puede dejar de ser de las buenas; entonces no se pregunta.
        if (winLoss(lines[0]!.score, mine.score) >= SMALL_LOSS || lines.filter((l) => winLoss(lines[0]!.score, l.score) < SMALL_LOSS).length > 5) { hecha.pasos.push({ u }); continue; }
        hecha.pasos.push({ u, b: 1, j: Object.fromEntries(lines.map((l) => [l.move, [Math.max(-9999, Math.min(9999, l.score)), l.reply ?? null]])) });
      }
    }
    process.send!(hecha);
  });
  process.on('disconnect', () => { engine.close(); process.exit(); });
} else {
  const [work, from] = process.argv.slice(2) as [string, string];
  mkdirSync(work, { recursive: true });
  const games = lee(from);
  console.log(`${games.length} partidas candidatas`);
  const quick = await reparte(join(work, 'rapido.jsonl'), games.map((g) => ({ ...g, clave: claveDe(g) })));
  const chosen: Cruda[] = [];
  JUGADORES.forEach((_, hero) => {
    const mine = games.filter((g) => g.hero === hero && quick.get(claveDe(g))?.pasos).sort((a, b) => quick.get(claveDe(b))!.puntos! - quick.get(claveDe(a))!.puntos!);
    chosen.push(...mine.slice(0, POR_JUGADOR));
  });
  console.log(`${chosen.length} partidas elegidas`);
  const full = await reparte(join(work, 'lento.jsonl'), chosen.map((g) => ({ ...g, clave: claveDe(g), dudas: quick.get(claveDe(g))!.pasos!.flatMap((p, i) => (p.b ? [i] : [])) })));
  const out = new URL('../public/estudios/', import.meta.url);
  for (const f of readdirSync(out)) if (f.startsWith('jugada-')) rmSync(new URL(f, out));
  /** Partidas que ya están comentadas en los estudios: no se preguntan dos veces. */
  const written = new Set(readdirSync(out).filter((f) => f.startsWith('partida-')).flatMap((f) => (JSON.parse(readFileSync(new URL(f, out), 'utf8')) as EstudioListo).capitulos.map((c) => c.pasos.slice(0, 30).map((x) => x.u).join())));
  const fichas: Ficha[] = [];
  const used = new Set<string>();
  for (const g of chosen) {
    const pasos = full.get(claveDe(g))!.pasos!;
    const asked = pasos.filter((p) => p.b).length;
    if (asked < PREGUNTAS[0] - 1) continue;
    const nombre = JUGADORES[g.hero]![1];
    if (written.has(g.moves.slice(0, 30).join())) { console.log(`ya comentada: ${claveDe(g).slice(0, 50)}`); continue; }
    const blancas = g.white ? partes(nombre) : muestra(g.blancas);
    const negras = g.white ? muestra(g.negras) : partes(nombre);
    const base = `jugada-${llano(blancas.apellido)}-${llano(negras.apellido)}-${g.año}`;
    let id = base;
    for (let k = 2; used.has(id); k++) id = `${base}-${k}`;
    used.add(id);
    const lugar = [sede(g), g.año].filter(Boolean).join(', ');
    const listo: EstudioListo = {
      id, partida: { blancas: blancas.nombre, negras: negras.nombre, lugar },
      capitulos: [{
        titulo: 'La partida completa', fen: INICIO, bando: g.white ? 'white' : 'black',
        texto: [`Te sientas en el lugar de ${nombre}, con las ${g.white ? 'blancas' : 'negras'}. Ganó esta partida.`, 'La apertura corre sola. Cuando te toque decidir, piensa qué quiere el rival antes de mover.'],
        pasos,
      }],
    };
    writeFileSync(new URL(`../public/estudios/${id}.json`, import.meta.url), JSON.stringify(listo));
    fichas.push({ id, area: 'Adivina la jugada', titulo: `${blancas.apellido[0]!.toUpperCase()}${blancas.apellido.slice(1)} contra ${negras.apellido}, ${lugar}`, resumen: nombre, antes: 'partidas-modelo', capitulos: 1, jugadas: asked });
  }
  writeFileSync(new URL('../src/estudios/adivina.json', import.meta.url), `[\n${fichas.map((f) => JSON.stringify(f)).join(',\n')}\n]\n`);
  console.log(`${fichas.length} partidas, ${fichas.reduce((n, f) => n + f.jugadas, 0)} jugadas por adivinar`);
}

function squareOf(name: string): number { return name.charCodeAt(0) - 97 + (Number(name[1]) - 1) * 8; }
function claveDe(g: Cruda) { return `${g.hero}|${g.blancas}|${g.negras}|${g.año}|${g.moves.slice(0, 40).join('')}`; }
function llano(s: string) { return s.normalize('NFD').replace(/[^\w]/g, '').toLowerCase(); }


function lee(dir: string): Cruda[] {
  const by: Cruda[][] = JUGADORES.map(() => []);
  const seen = new Set<string>();
  const res = JUGADORES.map(([b]) => b.split('|'));
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.pgn') && !f.startsWith('mega')).sort()) {
    for (const chunk of readFileSync(join(dir, file), 'latin1').split('[Event ')) {
      const tag = (k: string) => new RegExp(`\\[${k} "([^"]*)"`).exec(chunk)?.[1]?.trim() ?? '';
      const result = tag('Result');
      if (result !== '1-0' && result !== '0-1') continue;
      const white = result === '1-0';
      const winner = tag(white ? 'White' : 'Black');
      const hero = res.findIndex((names) => names.some((n) => winner.startsWith(n)));
      if (hero < 0) continue;
      const ply = /(\d+)\. ?[^.]*$/.exec(chunk);
      const length = Number(ply?.[1] ?? 0);
      if (length < 22 || length > 55) continue;
      const año = tag('Date').slice(0, 4);
      const key = `${winner}|${tag(white ? 'Black' : 'White')}|${año}|${length}`;
      if (!/^\d{4}$/.test(año) || seen.has(key) || /blind|simul|rapid|blitz|internet|exhib/i.test(chunk.slice(0, 160))) continue;
      seen.add(key);
      by[hero]!.push({ hero, white, blancas: persona(tag('White')), negras: persona(tag('Black')), lugar: ciudad(tag('Site')), año, moves: [chunk.slice(chunk.lastIndexOf(']') + 1)] });
    }
  }
  // Muestra repartida por toda la carrera, no solo los primeros años.
  return by.flatMap((list) => {
    const step = Math.max(1, list.length / CANDIDATAS);
    const out: Cruda[] = [];
    for (let k = 0; k < list.length && out.length < CANDIDATAS; k += step) {
      const g = list[Math.floor(k)]!;
      const moves = jugadas(g.moves[0]!);
      if (moves) out.push({ ...g, moves });
    }
    return out;
  });
}
function jugadas(text: string): string[] | undefined {
  const pos = Chess.default();
  const out: string[] = [];
  for (const s of text.replace(/\{[^}]*\}|\([^)]*\)/g, ' ').match(/O-O(?:-O)?|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=?[QRBN])?/g) ?? []) {
    const move = parseSan(pos, s);
    if (!move) return undefined;
    out.push(conEnroque(pos, makeUci(move)));
    pos.play(move);
  }
  return out.length >= 42 ? out : undefined;
}
function persona(name: string): string {
  const [last, first = ''] = name.split(',').map((x) => x.trim()) as [string, string?];
  const shown = first.replace(/\b[A-Z]\b\.?/g, '').replace(/\s+/g, ' ').trim();
  return (shown.length > 2 ? `${shown.split(' ')[0]} ${last}` : last!.split(' ')[0]!).replace('Reti', 'Réti').replace('Saemisch', 'Sämisch').replace('Jose Raul', 'José Raúl').replace('Bogoljubow', 'Bogoljubov');
}
function ciudad(site: string): string {
  const name = site.replace(/\(.*?\)|\b[A-Z]{2,3}\b|\d+(st|nd|rd|th)?|,.*$/g, ' ').replace(/[^A-Za-zÀ-ÿ' .-]/g, ' ').replace(/\s+/g, ' ').trim();
  const known: Record<string, string> = {
    'New York': 'Nueva York', Moscow: 'Moscú', London: 'Londres', Vienna: 'Viena', Berlin: 'Berlín', Paris: 'París', Prague: 'Praga', Warsaw: 'Varsovia', Belgrade: 'Belgrado', Budapest: 'Budapest', Leningrad: 'Leningrado', 'St Petersburg': 'San Petersburgo', Havana: 'La Habana', Carlsbad: 'Karlsbad', Munich: 'Múnich', Cologne: 'Colonia', Hamburg: 'Hamburgo', Dresden: 'Dresde', Amsterdam: 'Ámsterdam', 'The Hague': 'La Haya', Zurich: 'Zúrich', Geneva: 'Ginebra', Stockholm: 'Estocolmo', Copenhagen: 'Copenhague', Gothenburg: 'Gotemburgo', Bucharest: 'Bucarest', Sofia: 'Sofía', Venice: 'Venecia', 'San Remo': 'San Remo', Breslau: 'Breslavia', 'Mexico City': 'Ciudad de México', 'New Orleans': 'Nueva Orleans', Philadelphia: 'Filadelfia', Kiev: 'Kiev', Tbilisi: 'Tiflis', Seville: 'Sevilla', Lyon: 'Lyon', Brussels: 'Bruselas', Tallinn: 'Tallin', 'Wijk aan Zee': 'Wijk aan Zee', Linares: 'Linares',
  };
  return name.length < 3 || /corr|USSR|USA|internet|\bch\b|cup|tourn|match|olm|zonal/i.test(name) ? known[name] ?? '' : known[name] ?? name;
}

function reparte(log: string, jobs: (Cruda & { clave: string; dudas?: number[] })[]): Promise<Map<string, Hecha>> {
  const known = new Map<string, Hecha>(existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => { const h = JSON.parse(l) as Hecha; return [h.clave, h]; }) : []);
  const left = jobs.filter((g) => !known.has(g.clave));
  console.log(`${jobs.length} por analizar, faltan ${left.length}`);
  return new Promise((resolve) => {
    let alive = Math.min(Number(process.env.HILOS ?? 4), left.length);
    if (alive === 0) resolve(known);
    for (let i = alive; i > 0; i--) {
      const child = fork(fileURLToPath(import.meta.url));
      const feed = () => { const g = left.shift(); if (g) child.send(g); else { child.disconnect(); if (--alive === 0) resolve(known); } };
      child.on('message', (h: Hecha) => { known.set(h.clave, h); appendFileSync(log, `${JSON.stringify(h)}\n`); feed(); });
      feed();
    }
  });
}
