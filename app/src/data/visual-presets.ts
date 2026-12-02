import shaderPresets from './shader-presets.json';
import { atlasItemFor } from './atlas';
import { saveComponent } from './component-designs';
import { opticalCatalog, type MaterialParameters } from './material-controls';
import { resolveOpticalParameters } from './optical-presets';
import { resolveScrollParameters, scrollVariants } from './scroll-presets';
import scrollProvenance from '../vendor/scroll/provenance.json';
import sourceAudit from './source-audit.json';
import packages from './package-metadata.json';
import type { RecipeV2 } from './catalog';
import {interactionValues} from '../components/atlas/upstream/interaction-settings';

export type VisualPresetSection = 'materials' | 'light' | 'motion';
export type VisualPreset = {
  id: string;
  name: string;
  section: VisualPresetSection;
  group: string;
  groupLabel: string;
  use: string;
  detail: string;
  componentId: string;
  variant: string;
  parameters: Record<string, string | number | boolean>;
  source: {
    id: string;
    kind: 'upstream-preset' | 'adapted-composition' | 'upstream-source' | 'upstream-sample-port';
    repository: string;
    version?: string;
    license: string;
    originalName?: string;
    paths: string[];
    dependencies?: {repository:string;version:string;license:string;adopted:string}[];
  };
  upstreamParameters?: Record<string, unknown>;
};

export const visualPresetSections: { id: VisualPresetSection; label: string }[] = [
  { id: 'materials', label: '材质' },
  { id: 'light', label: '光场' },
  { id: 'motion', label: '动态' },
];

const shaderGroups = [
  { name: 'Paper Texture', id: 'paper-texture', section: 'materials', use: '阅读页底纹', detail: '调节纤维和折痕，看它们在文字下的清晰度。' },
  { name: 'Liquid Metal', id: 'liquid-metal', section: 'materials', use: '封面金属装饰', detail: '调节条纹密度和光照方向，比较表面的反光。' },
  { name: 'God Rays', id: 'god-rays', section: 'light', use: '封面光束背景', detail: '调整光束密度和中心亮度，观察光线的分布。' },
  { name: 'Mesh Gradient', id: 'mesh-gradient', section: 'light', use: '渐变底色', detail: '更换配色，观察相邻色块交融的边缘。' },
  { name: 'Grain Gradient', id: 'grain-gradient', section: 'light', use: '封面颗粒背景', detail: '调节颗粒和过渡，比较色面交界处的纹样。' },
  { name: 'Warp', id: 'warp', section: 'light', use: '流动色带背景', detail: '调节扭曲和流速，观察色带弯折的位置。' },
  { name: 'Metaballs', id: 'metaballs', section: 'light', use: '流动光斑背景', detail: '改变液滴数量与尺寸，看相邻色块如何汇合。' },
] as const;

// Names and complete shader parameters are snapshots of the installed upstream
// exports. Runtime resolves the same named preset, including array uniforms.
const officialShaders: VisualPreset[] = shaderGroups.flatMap(group => {
  const upstream = shaderPresets[group.name];
  return opticalCatalog[group.name].variants.map(variant => {
    const preset = upstream.find(candidate => candidate.id === variant.id);
    if (!preset) throw new Error(`Missing published shader preset: ${group.name}/${variant.id}`);
    return {
      id: `${group.id}-${variant.id}`,
      name: variant.label,
      section: group.section,
      group: group.id,
      groupLabel: opticalCatalog[group.name].label, use: group.use, detail: group.detail,
      componentId: `paper-shaders/${group.id}`,
      variant: variant.id,
      parameters: {},
      upstreamParameters: preset.params,
      source: {
        id: 'paper-shaders', kind: 'upstream-preset',
        repository: 'https://github.com/paper-design/shaders',
        version: '0.0.82', license: 'Apache-2.0', originalName: `${group.name} / ${preset.name}`,
        paths: ['src/data/shader-presets.json', 'src/components/atlas/OpticalSpecimen.tsx'],
      },
    };
  });
});

const scrollSources = {
  reveal: {use:'图文入场',detail:'在预览里向下滚动，图片和标题进入视野时依次显现。',id:'motion-primitives',repository:'https://github.com/ibelick/motion-primitives',originalName:'InView / ScrollProgress'},
  parallax: {use:'长页视差',detail:'在预览里滚动，比较图片和旁边标题的移动速度。',id:'motion',repository:'https://github.com/motiondivision/motion',originalName:'useScroll / useTransform 局部视差编排'},
  reading: {use:'长文阅读',detail:'滚到「行走」一节，正文的词语随阅读进度依次加深。',id:'animata',repository:'https://github.com/codse/animata',originalName:'ScrollReveal 中文阅读适配'},
  velocity: {use:'滚速反馈',detail:'滚到第二节，加快或放慢滚动，观察横排标题的速度。',id:'magic',repository:'https://github.com/magicuidesign/magicui',originalName:'ScrollVelocityContainer / ScrollVelocityRow'},
};
const scrollCompositions: VisualPreset[] = scrollVariants.map(entry => {
  const {use, detail, ...origin} = scrollSources[entry.id];
  const version = origin.id === 'motion' ? packages.find(pkg => pkg.name === 'motion')?.version
    : scrollProvenance.sources.find(source => source.id === origin.id)?.archiveRef;
  return {
    id: `scroll-${entry.id}`, name: entry.label, section: 'motion',
    group: 'scroll-narrative', groupLabel: '随滚动变化', use, detail,
    componentId: 'motion/scroll-animation', variant: entry.id, parameters: {},
    source: {...origin,version,kind:'adapted-composition',license:'MIT',paths:['src/components/atlas/scroll/','src/vendor/scroll/provenance.json']},
  };
});

const interactionSources = [
  {id: 'micro-blur-fade', componentId: 'magic/blur-fade', name: '模糊淡入', groupLabel: '内容入场', use: '图文入场', detail: '重播入场，看标题和正文如何从模糊变清晰。', originalName: 'Blur Fade', file: 'BlurFade'},
  {id: 'micro-number-ticker', componentId: 'magic/number-ticker', name: '数字滚动更新', groupLabel: '数值变化', use: '余额变化', detail: '点「入账 ¥12」，观察余额变化。', originalName: 'Number Ticker', file: 'NumberTicker'},
  {id: 'micro-magnetic', componentId: 'motion-primitives/magnetic', name: '指针磁吸', groupLabel: '指针反馈', use: '图标按钮反馈', detail: '点按书签切换收藏，使用鼠标时图标会向指针靠近。', originalName: 'Magnetic', file: 'Magnetic'},
] as const;

const interactionPresets: VisualPreset[] = interactionSources.map(({id, componentId, name, groupLabel, use, detail, originalName, file}) => {
  const source = componentId.split('/')[0];
  const snapshot = sourceAudit.find(record => record.id === source);
  if (!snapshot?.repository || !snapshot.treeCommit) throw new Error(`Missing source snapshot for ${componentId}`);
  return {
    id, componentId, name, groupLabel, use, detail, section: 'motion', group: 'micro-interactions', variant: 'filled', parameters: {},
    source: {id: source, kind: 'upstream-source', repository: snapshot.repository, version: snapshot.treeCommit, license: 'MIT', originalName,
      paths: ['src/data/source-vault.json', `src/components/atlas/upstream/${file}.tsx`]},
  };
});

export const visualPresets: VisualPreset[] = [...officialShaders, ...scrollCompositions, ...interactionPresets];

export function visualPresetFor(id: string) {
  return visualPresets.find(preset => preset.id === id);
}

export function visualPresetMatches(preset: VisualPreset, query: string) {
  const value = query.trim().toLocaleLowerCase();
  return !value || [preset.name, preset.groupLabel, preset.source.originalName, preset.source.id]
    .join(' ').toLocaleLowerCase().includes(value);
}

export function applyVisualPreset(recipe: RecipeV2, preset: VisualPreset): RecipeV2 {
  const item = atlasItemFor(preset.componentId);
  return item ? saveComponent(recipe, item, preset.variant, 'default', 'original', preset.parameters) : recipe;
}

export function isVisualPresetSelected(recipe: RecipeV2, preset: VisualPreset) {
  const saved = recipe.components?.find(component => component.id === preset.componentId);
  if (!saved || saved.variant !== preset.variant || saved.theme !== 'original') return false;
  const current = saved.parameters ?? {};
  const keys = new Set([...Object.keys(current), ...Object.keys(preset.parameters)].filter(key=>!['inputMode','targetDevice','orientation'].includes(key)));
  return [...keys].every(key => current[key] === preset.parameters[key]);
}

type EffectParameters = Record<string, string | number | boolean | string[]>;

// Use the same resolved values as the renderer. The source variant supplies defaults,
// including its colour palette. Only deliberate changes to the design travel with it.
function effectParameters(preset: VisualPreset, settings: MaterialParameters): EffectParameters {
  if (preset.group === 'micro-interactions') return interactionValues(preset.source.originalName!, settings);
  if (preset.group === 'scroll-narrative') {
    const {appearance, length, intensity, speed} = resolveScrollParameters(settings);
    return {
      appearance, length: length === 1 ? 'standard' : String(settings.length),
      ...(preset.variant === 'velocity' ? {speed} : {}),
      ...(['reveal','parallax'].includes(preset.variant) ? {intensity} : {}),
    };
  }
  const name = atlasItemFor(preset.componentId)!.name;
  const {uniforms, speed, followPointer, pointerStrength, quality} = resolveOpticalParameters(name, preset.variant, settings);
  const {frame: _playhead, ...visual} = uniforms;
  const placement = settings.placement === 'container' || settings.placement === 'decoration' ? settings.placement : 'background';
  return {...visual, speed, followPointer, pointerStrength, quality: quality.id, placement};
}

function adjustedParameters(preset: VisualPreset, settings: MaterialParameters = {}): EffectParameters {
  if (!Object.keys(settings).length) return {};
  const defaults = effectParameters(preset, preset.parameters);
  const chosen = effectParameters(preset, settings);
  return Object.fromEntries(Object.entries(chosen).filter(([key, value]) => {
    const baseline = defaults[key];
    return Array.isArray(value) && Array.isArray(baseline)
      ? value.some((color, index) => color !== baseline[index]) : value !== baseline;
  }));
}

export function selectedVisualEffects(recipe: RecipeV2) {
  return (recipe.components ?? []).flatMap(component => {
    const preset = visualPresets.find(item => item.componentId === component.id && item.variant === component.variant);
    if (!preset) return [];
    const {id, name, section, group, groupLabel, use, componentId, variant} = preset;
    const {paths: _localPaths, ...source} = preset.source;
    return [{id, name, section, group, groupLabel, use, componentId, variant, theme: component.theme ?? 'original',
      parameters: adjustedParameters(preset, component.parameters), source}];
  });
}

// The shader editor stores one scalar per colour control, while the published shader
// takes a palette array. Recreate only the colour slots that differ from the preset.
function editorParameters(preset: VisualPreset, values: unknown): MaterialParameters {
  const parameters: MaterialParameters = {};
  if (!values || typeof values !== 'object' || Array.isArray(values)) return parameters;
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      parameters[key] = value;
    } else if (key === 'colors' && Array.isArray(value) && Array.isArray(preset.upstreamParameters?.colors)) {
      preset.upstreamParameters.colors.forEach((color, index) => {
        if (typeof value[index] === 'string' && color !== value[index]) parameters['color' + index] = value[index];
      });
    }
  }
  return parameters;
}

export function restoreVisualEffects(recipe: RecipeV2, values: unknown): RecipeV2 {
  if (!Array.isArray(values)) return recipe;
  for (const entry of values) {
    if (!entry || typeof entry.id !== 'string') continue;
    const preset = visualPresetFor(entry.id);
    const item = preset && atlasItemFor(preset.componentId);
    if (!preset || !item) continue;
    const parameters = adjustedParameters(preset, editorParameters(preset, entry.parameters));
    recipe = saveComponent(recipe, item, preset.variant, 'default', entry.theme === 'project' ? 'project' : 'original', editorParameters(preset, parameters));
  }
  return recipe;
}

export function visualEffectsDocument(recipe: RecipeV2) {
  const effects = selectedVisualEffects(recipe);
  if (!effects.length) return '';
  const lines = ['', '## 选用的开源效果', ''];
  for (const effect of effects) {
    const {source} = effect;
    const origin = source.kind === 'upstream-source' ? '组件源码' : source.kind === 'adapted-composition' ? '适配自' : '原始预设';
    const variant = source.kind === 'upstream-source' ? '' : `，变体 \`${effect.variant}\``;
    lines.push(`### ${effect.groupLabel} · ${effect.name}`, '', `用途　${effect.use}。${origin} ${source.originalName}${variant}，处方标识 \`${effect.id}\`。`);
    const settings = Object.entries(effect.parameters).map(([key, value]) => `\`${key} = ${JSON.stringify(value)}\``);
    if (settings.length) lines.push('', `调整参数　${settings.join('、')}`);
    lines.push('', `来源　[${[source.id, source.version, source.license].filter(Boolean).join(' · ')}](${source.repository})`, '');
  }
  return lines.join('\n');
}
