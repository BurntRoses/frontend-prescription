import { readFile, writeFile } from 'node:fs/promises';

const index = JSON.parse(await readFile(new URL('../src/data/component-index.json', import.meta.url), 'utf8'));
const runtime = JSON.parse(await readFile(new URL('../src/data/component-runtime.json', import.meta.url), 'utf8'));
const support = JSON.parse(await readFile(new URL('../src/data/specimen-adapters.config.json', import.meta.url), 'utf8'));
const sourceRuns = new Set(support.sourceRuns);
const live = index.filter(item => support.exact[item.id] || sourceRuns.has(item.id)
 || runtime[item.source]?.includes(item.name) || support.icons.includes(item.source));
const target = new URL('../src/data/component-live.json', import.meta.url);
const content = JSON.stringify(live) + '\n';
let previous;
try { previous = await readFile(target, 'utf8'); } catch {}
if (previous !== content) await writeFile(target, content);
console.log(`Live component index: ${live.length}/${index.length}`);
