import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import postcss from 'postcss';
import selectorParser from 'postcss-selector-parser';

await mkdir('.verify', { recursive: true });
execFileSync(process.execPath, ['node_modules/@tailwindcss/cli/dist/index.mjs', '-i', 'src/styles/upstream-tailwind.css', '-o', '.verify/upstream.css', '--minify'], { stdio: 'inherit' });
const root = postcss.parse(await readFile('.verify/upstream.css', 'utf8'));
// The host has unlayered legacy CSS. Flatten only this already scoped stylesheet
// so host resets cannot outrank every adopted utility through cascade layers.
root.walkAtRules('layer', rule => { if (rule.nodes) rule.replaceWith(...rule.nodes); else rule.remove(); });
root.walkRules(rule => {
  // Nested utility conditions inherit their scoped ancestor. Keyframe steps remain global names.
  let parent = rule.parent;
  while (parent) {
    if (parent.type === 'rule' || parent.type === 'atrule' && /keyframes$/.test(parent.name)) return;
    parent = parent.parent;
  }
  rule.selector = selectorParser(selectors => {
    selectors.each(selector => {
      let rooted = false;
      selector.walk(node => {
        if ((node.type === 'pseudo' && [':root', ':host'].includes(node.value)) || node.type === 'tag' && ['html', 'body'].includes(node.value)) {
          node.replaceWith(selectorParser.className({ value: 'upstream-shadcn' })); rooted = true;
        }
      });
      if (!rooted) {
        selector.prepend(selectorParser.combinator({ value: ' ' }));
        selector.prepend(selectorParser.className({ value: 'upstream-shadcn' }));
      }
    });
  }).processSync(rule.selector);
});
await writeFile('src/styles/upstream-shadcn.css', '/* Compiled from the adopted shadcn template utilities. Every selector is scoped. */\n' + root.toString());
await rm('.verify/upstream.css');
console.log('Scoped shadcn stylesheet generated');
