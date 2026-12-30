import { attacks } from 'chessops/attacks';
import type { Chess } from 'chessops/chess';
import { chessgroundDests } from 'chessops/compat';
import { makeFen } from 'chessops/fen';
import { makeSan } from 'chessops/san';
import { SquareSet } from 'chessops/squareSet';
import { parseSquare, parseUci } from 'chessops/util';
import type { Claim, Example } from '../curriculum/types.ts';
import { isLegal, load, matesInOne, material, passTurn, play, toSpanishSan } from '../rules/position.ts';
import type { Engine } from '../analysis/engine.ts';

/** Diferencia mínima, en centipeones, para afirmar que una jugada es la única buena. */
const UNIQUE_MARGIN = 100;
const CLEAR_ADVANTAGE = 150;

const sq = (name: string) => {
  const square = parseSquare(name);
  if (square === undefined) throw new Error(`casilla inválida: ${name}`);
  return square;
};

const positionKey = (pos: Chess) => makeFen(pos.toSetup()).split(' ').slice(0, 4).join(' ');
const same = (a: string[], b: string[]) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const side = (color: 'blancas' | 'negras') => (color === 'blancas' ? 'white' : 'black');

function expect(ok: boolean, message: string): asserts ok {
  if (!ok) throw new Error(message);
}

async function checkClaim(claim: Claim, pos: Chess | undefined, engine: Engine): Promise<void> {
  if (claim.tipo === 'color-casilla') {
    const isLight = SquareSet.lightSquares().has(sq(claim.casilla));
    return expect(isLight === (claim.color === 'clara'), `${claim.casilla} no es ${claim.color}`);
  }
  expect(pos !== undefined, 'la afirmación necesita una posición');

  switch (claim.tipo) {
    case 'turno':
      return expect(pos.turn === side(claim.de), 'turno incorrecto');
    case 'destinos': {
      const dests = [...(chessgroundDests(pos).get(claim.desde as never) ?? [])];
      return expect(same(dests, claim.a), `destinos reales de ${claim.desde}: ${dests.join(' ')}`);
    }
    case 'num-destinos': {
      const n = pos.dests(sq(claim.desde)).size();
      return expect(n === claim.n, `${claim.desde} tiene ${n} destinos`);
    }
    case 'legal':
      return claim.jugadas.forEach((uci) => expect(isLegal(pos, uci), `${uci} es ilegal`));
    case 'ilegal':
      return claim.jugadas.forEach((uci) => expect(!isLegal(pos, uci), `${uci} es legal`));
    case 'estado': {
      const actual = pos.isCheckmate() ? 'mate' : pos.isStalemate() ? 'ahogado' : pos.isInsufficientMaterial() ? 'insuficiente' : pos.isCheck() ? 'jaque' : 'normal';
      return expect(actual === claim.es, `el estado real es ${actual}`);
    }
    case 'san': {
      const san = toSpanishSan(makeSan(pos, parseUci(claim.jugada)!));
      return expect(isLegal(pos, claim.jugada) && san === claim.es, `se escribe ${san}`);
    }
    case 'atacantes': {
      const target = sq(claim.casilla);
      const n = [...pos.board[side(claim.de)]].filter((from) => attacks(pos.board.get(from)!, from, pos.board.occupied).has(target)).length;
      return expect(n === claim.n, `${claim.casilla} tiene ${n} atacantes de ${claim.de}`);
    }
    case 'linea': {
      const seen = [positionKey(pos)];
      const mover = pos.turn;
      const rival = mover === 'white' ? 'black' : 'white';
      let end = pos;
      for (const uci of claim.jugadas) {
        end = play(end, uci);
        seen.push(positionKey(end));
      }
      if (claim.termina) {
        const actual = end.isCheckmate() ? 'mate' : end.isStalemate() ? 'ahogado' : 'sigue';
        expect(actual === claim.termina, `la línea termina en ${actual}`);
      }
      if (claim.balance !== undefined) {
        const balance = material(end, mover) - material(pos, mover) - (material(end, rival) - material(pos, rival));
        expect(balance === claim.balance, `el balance real es ${balance}`);
      }
      if (claim.repeticiones !== undefined) {
        const n = seen.filter((key) => key === seen.at(-1)).length;
        expect(n === claim.repeticiones, `la posición aparece ${n} veces`);
      }
      return;
    }
    case 'mates-en-1': {
      const mates = matesInOne(pos);
      return expect(same(mates, claim.jugadas), `mates reales: ${mates.join(' ') || 'ninguno'}`);
    }
    case 'amenaza-mate': {
      const mates = matesInOne(passTurn(pos));
      return expect(same(mates, claim.jugadas), `mates amenazados: ${mates.join(' ') || 'ninguno'}`);
    }
    case 'evita-mate':
      return expect(matesInOne(play(pos, claim.jugada)).length === 0, `${claim.jugada} no evita el mate`);
    case 'mejor-unica': {
      const [first, second] = await engine.analyse(makeFen(pos.toSetup()), 2);
      expect(first?.move === claim.jugada, `Stockfish prefiere ${first?.move}`);
      return expect(!second || first.score - second.score >= UNIQUE_MARGIN, `${second?.move} es casi igual de buena`);
    }
    case 'favorece': {
      const [best] = await engine.analyse(makeFen(pos.toSetup()), 1);
      expect(best !== undefined, 'sin evaluación');
      const white = pos.turn === 'white' ? best.score : -best.score;
      const actual = white >= CLEAR_ADVANTAGE ? 'blancas' : white <= -CLEAR_ADVANTAGE ? 'negras' : 'nadie';
      return expect(actual === claim.a, `favorece a ${actual} (${white})`);
    }
    case 'mate-forzado': {
      const [best] = await engine.analyse(makeFen(pos.toSetup()), 1, claim.maximo);
      return expect(best?.mate !== undefined && best.mate > 0 && best.mate <= claim.maximo, `mate encontrado: ${best?.mate ?? 'ninguno'}`);
    }
  }
}

/** Revisa la legalidad y todas las afirmaciones de un ejemplo. Vacío significa publicable. */
export async function checkExample(example: Example, engine: Engine): Promise<string[]> {
  let pos: Chess | undefined;
  if (example.fen) {
    try {
      pos = load(example.fen);
    } catch (error) {
      return [`posición ilegal (${(error as Error).message}): ${example.fen}`];
    }
  }
  if (example.afirma.length === 0) return ['el ejemplo no incluye ninguna afirmación verificable'];
  const problems: string[] = [];
  for (const claim of example.afirma) {
    try {
      await checkClaim(claim, pos, engine);
    } catch (error) {
      problems.push(`${claim.tipo}: ${(error as Error).message}. ${example.fen ?? ''}`);
    }
  }
  return problems;
}
