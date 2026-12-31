import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const filesIn = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesIn(join(dir, e.name)) : [join(dir, e.name)]));

/** Escribe `sw.js` con la lista exacta de archivos de esta versión, para que todo funcione sin conexión. */
function offline(): Plugin {
  let out = 'dist';
  return {
    name: 'maestro-sin-conexion',
    apply: 'build',
    configResolved: (config) => { out = config.build.outDir; },
    writeBundle(_options, bundle) {
      const all = filesIn('public').filter((f) => !f.endsWith('_headers'));
      const onDemand = (f: string) => /^public\/(problemas|estudios)\//.test(f);
      const publicFiles = all.filter((f) => !onDemand(f));
      const content = createHash('sha256');
      for (const f of all.filter(onDemand)) content.update(f).update(readFileSync(f));
      const version = createHash('sha256');
      for (const f of publicFiles) version.update(f).update(readFileSync(f));
      const built = Object.keys(bundle).sort();
      for (const f of built) {
        const file = bundle[f]!;
        version.update(f).update(file.type === 'chunk' ? file.code : file.source);
      }
      const files = [...built.filter((f) => f !== 'index.html').map((f) => `/${f}`), ...publicFiles.map((f) => `/${relative('public', f)}`), '/'];
      const template = readFileSync('src/ui/sw.template.js', 'utf8');
      writeFileSync(join(out, 'sw.js'), template.replace('__VERSION__', JSON.stringify(version.digest('hex').slice(0, 12))).replace('__CONTENIDO__', content.digest('hex').slice(0, 12)).replace('__ARCHIVOS__', JSON.stringify(files)));
    },
  };
}

/** La versión exacta del código, para enlazarla como pide la GPL. */
function commit(): string {
  try { return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; }
}

export default defineConfig({
  // Las pruebas comprueban respuestas, no velocidad: la máquina que publica es varias veces más lenta.
  test: { testTimeout: 60_000 },
  define: { 'import.meta.env.VITE_COMMIT': JSON.stringify(commit()) },
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  build: { target: 'es2022' },
  plugins: [offline()],
});
