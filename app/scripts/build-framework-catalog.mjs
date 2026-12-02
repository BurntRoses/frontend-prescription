import { build } from 'vite';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const directory = await mkdtemp(join(tmpdir(), 'prescription-framework-'));
try {
  await build({
    configFile: false,
    logLevel: 'error',
    build: {
      ssr: 'scripts/framework-catalog-entry.ts',
      outDir: directory,
      emptyOutDir: false,
      rolldownOptions: { output: { entryFileNames: 'catalog.mjs' } },
    },
  });
  const { default: meta } = await import(pathToFileURL(join(directory, 'catalog.mjs')).href);
  await writeFile(resolve('src/data/resource-framework-meta.json'), JSON.stringify(meta, null, 2) + '\n');
  console.log('Framework catalog:', meta.frameworks.length, 'frameworks,', meta.patterns.length, 'patterns');
} finally {
  await rm(directory, { recursive: true, force: true });
}
