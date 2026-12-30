import { open } from 'node:fs/promises';
import { zstdDecompressSync } from 'node:zlib';

/** Cabecera de los cuadros omitibles que pzstd escribe antes de cada bloque, con su tamaño. */
const SKIPPABLE = 0x184d2a50;

/** Líneas de un archivo comprimido con pzstd. El descompresor de Node se detiene en el primer bloque de este formato. */
export async function* pzstdLines(path: string): AsyncGenerator<string> {
  const file = await open(path);
  try {
    const header = Buffer.alloc(12);
    let offset = 0;
    let rest = Buffer.alloc(0);
    while ((await file.read(header, 0, 12, offset)).bytesRead === 12) {
      if (header.readUInt32LE(0) !== SKIPPABLE || header.readUInt32LE(4) !== 4) throw new Error('El archivo no tiene el formato de pzstd esperado');
      const frame = Buffer.alloc(header.readUInt32LE(8));
      if ((await file.read(frame, 0, frame.length, offset + 12)).bytesRead !== frame.length) throw new Error('Archivo incompleto');
      offset += 12 + frame.length;
      const data = Buffer.concat([rest, zstdDecompressSync(frame)]);
      const end = data.lastIndexOf(10);
      rest = data.subarray(end + 1);
      if (end >= 0) yield* data.subarray(0, end).toString('utf8').split('\n');
    }
    if (rest.length > 0) yield rest.toString('utf8');
  } finally {
    await file.close();
  }
}
