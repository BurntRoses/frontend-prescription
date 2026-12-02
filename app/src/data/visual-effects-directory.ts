import { effectCatalog } from './effect-presets';
import { effectPreview, effectSourceName } from './effect-preview';
import { visualPresets, type VisualPreset, type VisualPresetSection } from './visual-presets';

const standardFamilies = [
  {id: 'grain', category: 'materials', use: '纸面底纹'},
  {id: 'spatial', category: 'materials', use: '三维物体表面'},
  {id: 'lightField', category: 'light', use: '页面背景与主视觉'},
  {id: 'reveal', category: 'motion', use: '列表与导航入场'},
] as const;

export type StandardFamily = (typeof standardFamilies)[number]['id'];
export type EffectCategory = 'all' | VisualPresetSection;
export const effectCategories: {id: EffectCategory; label: string}[] = [
  {id: 'all', label: '全部'}, {id: 'materials', label: '纹理材质'},
  {id: 'light', label: '光色背景'}, {id: 'motion', label: '交互动效'},
];

export type EffectEntry = {
  id: string; name: string; category: VisualPresetSection; group: string; groupLabel: string; source: string; use: string; detail: string; searchText: string;
} & ({kind: 'standard'; family: StandardFamily; variant: string} | {kind: 'source'; preset: VisualPreset});

const standard: EffectEntry[] = standardFamilies.flatMap(({id: family, category, use}) => {
  const {name: groupLabel, variants, source: sourceId} = effectCatalog[family];
  const source = effectSourceName(sourceId);
  return variants.map(({id: variant, label: name}) => ({
    id: `standard-${family}-${variant}`, kind: 'standard', family, variant, category, group: family, groupLabel, name, source, use, detail: effectPreview[family].variants[variant],
    searchText: [name, groupLabel, source, use, effectPreview[family].variants[variant]].join(' ').toLocaleLowerCase(),
  }));
});
const upstream: EffectEntry[] = visualPresets.map(preset => {
  const source = effectSourceName(preset.source.id);
  return {id: preset.id, kind: 'source', preset, category: preset.section, group: preset.group, groupLabel: preset.groupLabel,
    name: preset.name, source, use: preset.use, detail: preset.detail,
    searchText: [preset.name, preset.groupLabel, source, preset.use, preset.detail, preset.source.originalName, preset.id].join(' ').toLocaleLowerCase()};
});

// Alternate families so the first page contains surfaces, colour, and behaviour. Keep within-family order from its source.
const families = ['grain', 'mesh-gradient', 'scroll-narrative', 'paper-texture', 'micro-interactions', 'spatial',
  'lightField', 'liquid-metal', 'reveal', 'grain-gradient', 'god-rays', 'warp', 'metaballs'];
const buckets = new Map<string, EffectEntry[]>(families.map(id => [id, []]));
for (const entry of [...standard, ...upstream]) {
  const bucket = buckets.get(entry.group);
  if (bucket) bucket.push(entry);
  else buckets.set(entry.group, [entry]);
}
const orderedFamilies = Array.from(buckets.values());
export const effectDirectory = Array.from({length: Math.max(...orderedFamilies.map(group => group.length))}, (_, index) =>
  orderedFamilies.flatMap(group => group[index] ? [group[index]] : [])).flat();

export function findEffects(category: EffectCategory, query: string) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return effectDirectory.filter(entry => (category === 'all' || entry.category === category) && terms.every(term => entry.searchText.includes(term)));
}
