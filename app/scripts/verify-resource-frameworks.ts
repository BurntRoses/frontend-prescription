import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import index from '../src/data/component-index.json';
import sourcePins from '../src/data/resource-source-pins.json';
import runtimeAdoptions from '../src/data/framework-runtime-adoptions.json';
import { initialRecipe } from '../src/data/catalog';
import { resourceFrameworks, frameworksById, contractsById } from '../src/data/resource-framework';
import { frameworkAssets, assetsById, alternativeGroups, archivedFrameworkSources } from '../src/data/resource-framework/bindings';
import { compositionPatterns } from '../src/data/resource-framework/patterns';
import { resolveResourcePlan, resourcePlanDocument } from '../src/data/resource-framework/resolve';
import { createDesignRecipePayload, createImplementationPrompt, createPrescriptionDocument, createRecipeJson } from '../src/data/recipe-serialization';
import { normalizeRecipe } from '../src/data/recipe';
import { recipeDelta, applyRecipeDelta } from '../src/data/preview-window';
import { toggleReferenceSource } from '../src/data/reference-sources';
import { setDesignValue, toggleEffectScope, resolveDesignSystem } from '../src/data/design-system';
import { togglePlanFramework } from '../src/data/resource-plan-state';
import { designSystemProjectFiles } from '../src/data/design-system-export';
import { sourceImports } from '../src/data/source-modules';

assert.deepEqual([...sourceImports('{"id":"data-import", "next":"from"}', 'src/meta.json')], []);
assert.deepEqual([...sourceImports("import {value} from './data'; export {x} from './state'; import './style.css'; const lazy=import('./lazy');", 'src/main.tsx')], ['./data', './state', './style.css', './lazy']);

// Wrong family inference previously made charts, maps and file parsers “state animation”.
const expected: Record<string, string> = {
  'fluid/bar-chart': 'analytical-chart', 'fluid/rich-text-editor': 'document-editing',
  'fluid/file-parser': 'data-import', 'fluid/column-mapper': 'data-import',
  'fluid/audio': 'media-playback', 'fluid/video-playlist': 'media-playback',
  'fluid/map': 'geographic-view', 'magic/globe': 'geographic-view',
  'fluid/signature-pad': 'drawing-input', 'ark/signature-pad': 'drawing-input',
  'ark/image-cropper': 'image-transform', 'fluid/scheduler': 'schedule-planning',
  'fluid/grid': 'content-layout', 'fluid/stack': 'content-layout',
  'magic/noise-texture': 'procedural-field', 'magic/iphone': 'presentation-frame',
  'magic/terminal': 'code-editing', 'aceternity/liquid-glass': 'optical-surface',
  'aceternity/compare': 'media-comparison', 'motion-primitives/image-comparison': 'media-comparison',
  'motion-primitives/magnetic': 'pointer-response', 'motion/drag': 'object-manipulation',
  'motion/reorder': 'reorderable-collection', 'gsap/timeline': 'state-motion',
  'gsap/splittext': 'kinetic-typography', 'animata/code': 'loading-placeholder',
  'animata/bar-chart': 'analytical-chart', 'animata/duolingo': 'command-action',
  'antd/qrcode': 'encoded-transfer', 'fluid/countdown': 'temporal-display',
  'mantine/text': 'typographic-hierarchy', 'mantine/backgroundimage': 'content-container',
  'mantine/themeicon': 'icon-language', 'fluid/nav-list': 'location-navigation',
};
for (const [id, framework] of Object.entries(expected)) assert.equal(assetsById.get(id)?.frameworkIds[0], framework, id);
assert.equal(frameworkAssets.length, index.length);
assert.equal(new Set(frameworkAssets.map(asset => asset.id)).size, frameworkAssets.length);
for (const asset of frameworkAssets) {
  assert(asset.frameworkIds.length && asset.frameworkIds.every(id => frameworksById.has(id)), asset.id);
  if (asset.status.startsWith('runtime-')) assert(asset.runtime, asset.id);
  if (asset.runtime) await readFile(asset.runtime);
  if (asset.status === 'source-archive') assert(asset.files.some(file => file.startsWith('public/')), asset.id);
  for (const file of asset.files.filter(file => file.startsWith('public/'))) await readFile(file);
  if (asset.role === 'support') {
    assert(asset.parentId && assetsById.has(asset.parentId), asset.id);
    assert(!alternativeGroups.some(group => group.alternatives.includes(asset.id)), asset.id);
  }
}
for (const framework of resourceFrameworks) {
  const states = new Set(framework.states.map(state => state.id));
  assert.equal(states.size, framework.states.length, framework.id);
  assert(framework.goal && framework.process.length && framework.checks.length && framework.references.length, framework.id);
  assert(framework.contracts.every(id => contractsById.has(id)), framework.id);
  assert(framework.transitions.every(transition => states.has(transition.from) && states.has(transition.to)), framework.id);
  assert.equal(new Set(framework.decisions.map(decision => decision.id)).size, framework.decisions.length, framework.id);
}
for (const pattern of compositionPatterns) {
  const ids = [...pattern.core, ...pattern.branches.flatMap(branch => branch.frameworks), ...pattern.process.flatMap(step => step.frameworks)];
  assert(ids.every(id => frameworksById.has(id)), pattern.id);
}
for (const source of archivedFrameworkSources) {
  const pin = sourcePins.find(pin => pin.id === source.id)!;
  assert.equal(source.commit, pin.commit);
  assert.equal(source.status, 'source-archive');
  assert(source.files.some(file => file.originalPath === source.licenseFile), source.id);
  for (const file of source.files) assert.equal(createHash('sha256').update(await readFile(file.localPath)).digest('hex'), file.sha256, file.localPath);
}
for (const source of runtimeAdoptions) {
  await readFile(source.runtime);
  for (const file of 'files' in source ? source.files : []) assert.equal(createHash('sha256').update(await readFile(file.localPath)).digest('hex'), file.sha256, file.localPath);
}

// Adding or removing a manual reference must survive export, reimport and the shared project.
const fresh = normalizeRecipe(initialRecipe);
const bookmarked = toggleReferenceSource(fresh, 'govuk');
const selectedPayload = createDesignRecipePayload(bookmarked);
assert.deepEqual(applyRecipeDelta(toggleReferenceSource(fresh, 'carbon'), recipeDelta(fresh, bookmarked)).referenceIds, ['carbon', 'govuk']);
assert.deepEqual(createDesignRecipePayload(fresh).referenceSources, []);
assert.deepEqual(selectedPayload.referenceSources.map(source => source.id), ['govuk']);
const [govuk] = selectedPayload.referenceSources;
assert(govuk.use && govuk.repository && govuk.license && govuk.licenses.length);
for (const text of [createPrescriptionDocument(bookmarked), createImplementationPrompt(bookmarked)]) {
  assert(text.includes('## 可选参考') && text.includes(govuk.repository) && text.includes(govuk.licenses[0].url));
}
const imported = normalizeRecipe(selectedPayload);
assert.deepEqual(createDesignRecipePayload(imported).referenceSources, selectedPayload.referenceSources);
const unbookmarked = toggleReferenceSource(imported, 'govuk');
assert.deepEqual(createDesignRecipePayload(normalizeRecipe(createDesignRecipePayload(unbookmarked))).referenceSources, []);
assert.deepEqual(unbookmarked.sources, imported.sources);
assert(!createPrescriptionDocument(unbookmarked).includes('## 可选参考'));
const {referenceIds: _unused, ...oldRecipe} = fresh;
assert.deepEqual(normalizeRecipe({...oldRecipe, sources: ['govuk']}).referenceIds, ['govuk']);
assert.deepEqual(normalizeRecipe({references: ['govuk']}).referenceIds, ['govuk']);

let recipe = togglePlanFramework(togglePlanFramework(bookmarked, 'media-sequence'), 'anchored-panel');
recipe = setDesignValue(recipe, 'designLanguage.effects.liquidGlass.enabled', true);
const mainDocument = createRecipeJson(recipe);
assert.equal(mainDocument, createRecipeJson({ ...recipe, resourcePlan: undefined }));
const plan = resolveResourcePlan(recipe, { includeEffects: false });
assert.deepEqual(plan.frameworks.map(framework => framework.id), ['media-sequence', 'anchored-panel']);
assert(plan.alternatives.every(group => group.alternatives.every(asset => asset.frameworkIds.some(id => plan.frameworks.some(framework => framework.id === id)))));
const single = resolveResourcePlan(recipe, { frameworkIds: ['drawing-input'] });
assert.deepEqual(single.frameworks.map(framework => framework.id), ['drawing-input']);
assert(single.sources.some(source => source.id === 'zag'));
const document = resourcePlanDocument(recipe, { includeEffects: false });
assert.equal(document.split('- 单一边界：').length - 1, 1);
assert(document.includes('搭建过程') && document.includes('状态与转换'));
assert(!document.includes('PRIVATE_DEMO_TITLE'));
const limited = toggleEffectScope(recipe, 'liquidGlass', 'navigation');
assert.deepEqual(resolveDesignSystem(limited).effects.find(effect => effect.id === 'liquidGlass')?.scopes,['overlay']);
assert.equal(toggleEffectScope(limited,'liquidGlass','overlay'),limited);
const effectsOff=setDesignValue(limited,'designLanguage.effects.liquidGlass.enabled',false);
const editedOff=toggleEffectScope(effectsOff,'liquidGlass','control');
assert(!resolveDesignSystem(editedOff).effects.some(effect => effect.id === 'liquidGlass'));
assert.equal(editedOff.visual, recipe.visual);
assert.deepEqual(resolveDesignSystem(setDesignValue(editedOff,'designLanguage.effects.liquidGlass.enabled',true)).effects.find(effect=>effect.id==='liquidGlass')?.scopes,['overlay','control']);

const files = designSystemProjectFiles(recipe);
assert.deepEqual(JSON.parse(files['prescription.json']).referenceSources, selectedPayload.referenceSources);
assert.deepEqual(JSON.parse(files['resource-plan.json']).selectedSources, selectedPayload.referenceSources);
assert(files['REFERENCES.md'].includes(govuk.repository) && files['DESIGN.md'].includes(govuk.repository));
assert.deepEqual(JSON.parse(files['src/reference-selection.json']).frameworks, ['media-sequence', 'anchored-panel']);
assert(!('resourcePlan' in JSON.parse(files['prescription.json'])));
assert(files['src/main.tsx'].includes("<SharedSample recipe={selected}>") && files['src/main.tsx'].includes('resourcePlan:referenceSelection'));
assert(files['src/components/design-system/SharedSample.tsx'].includes("scene === 'collection'"));
assert(files['src/data/effect-collection-images.ts'].includes('data:image/jpeg;base64,'));
assert(files['COLLECTION.md'].includes('CC0'));
assert(JSON.parse(files['package.json']).dependencies['embla-carousel-react']);
assert(JSON.parse(files['package.json']).dependencies['@floating-ui/react']);
assert(!JSON.parse(files['package.json']).dependencies['@react-three/fiber']);
assert(!JSON.parse(files['package.json']).dependencies['@paper-design/shaders-react']);
assert(!files['src/components/design-system/SpatialLayer.tsx']);
assert(!files['src/components/design-system/LightFieldLayer.tsx']);
for (const [id, expected, absent] of [
  ['spatial', '@react-three/fiber', '@paper-design/shaders-react'],
  ['lightField', '@paper-design/shaders-react', '@react-three/fiber'],
] as const) {
  const isolated = designSystemProjectFiles(setDesignValue(initialRecipe, `designLanguage.effects.${id}.enabled`, true));
  const dependencies = JSON.parse(isolated['package.json']).dependencies;
  assert(dependencies[expected] && !dependencies[absent], id);
  if (id === 'spatial') {
    for (const [path, code] of Object.entries(isolated)) {
      const target = '.verify/spatial-rules/' + path;
      await mkdir(target.substring(0, target.lastIndexOf('/')), { recursive: true });
      await writeFile(target, code);
    }
  }
}
for (const [path, value] of Object.entries(files)) {
  const target = '.verify/reference-examples/' + path;
  await mkdir(target.substring(0, target.lastIndexOf('/')), { recursive: true });
  await writeFile(target, value);
}

console.log(`PASS: ${resourceFrameworks.length} capability frameworks, semantic regression cases, unique assets, support ownership, pinned source integrity, independent reference output.`);
