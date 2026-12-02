import { execFileSync } from 'node:child_process';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { unzipSync } from 'fflate';

const root = resolve(import.meta.dirname, '..');
const vault = join(root, 'public/source-vault');
const sources = {};
const licenses = {};
for (const library of (await readdir(vault)).sort()) {
  for (const name of (await readdir(join(vault, library))).sort()) {
    if (extname(name) !== '.txt') continue;
    const text = await readFile(join(vault, library, name), 'utf8');
    if (name === 'LICENSE.txt') licenses[library] = text;
    else sources[library + '/' + name.slice(0, -4)] = text;
  }
}
await writeFile(join(root, 'src/data/source-vault.json'), JSON.stringify({ sources, licenses }) + '\n');

const websites = join(root, 'src/vendor/site-presets');
for (const preset of await readdir(websites, { withFileTypes: true })) {
  if (!preset.isDirectory()) continue;
  const archive = await readFile(join(websites, preset.name, 'preview.b64'), 'utf8');
  const target = join(root, 'public/site-previews', preset.name);
  const files = unzipSync(Buffer.from(archive, 'base64'));
  await rm(target, { force: true, recursive: true });
  for (const [name, bytes] of Object.entries(files)) {
    if (name.endsWith('/')) continue;
    const destination = resolve(target, name);
    if (!destination.startsWith(target + sep)) throw new Error('预览文件路径有误：' + name);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, bytes);
  }
}

const options = { cwd: root, stdio: 'inherit' };
execFileSync('python3', ['scripts/build-design-contract.py'], options);
const builders = ['build-component-index', 'build-framework-catalog', 'build-system-runtime', 'build-upstream-css', 'notices'];
if (process.argv.includes('--templates')) builders.push('build-template-previews');
for (const builder of builders) execFileSync(process.execPath, ['scripts/' + builder + '.mjs'], options);
