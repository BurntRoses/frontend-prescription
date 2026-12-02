import { materials, palettes, type RecipeV2 } from './catalog';

export type AppearanceSection = 'palette' | 'materials' | 'layout';

const paletteNames: Record<string, string> = {
  ink: '米白橘红', ocean: '浅绿青蓝', paper: '暖白朱红', signal: '浅绿亮黄',
  neutral: '冷白深绿', graphite: '深灰浅绿', swiss: '灰白正红', clay: '暖白灰粉',
  titanium: '银灰铜棕', botanical: '米白草绿', print: '灰白明黄', chalk: '浅灰烟褐',
  gallery: '暖灰青灰', field: '深蓝浅青', archive: '米灰赤褐',
};

export const appearancePaletteGroups = [
  { id: 'warm', label: '暖色', ids: ['ink', 'paper', 'swiss', 'clay', 'archive'] },
  { id: 'cool', label: '冷色', ids: ['ocean', 'neutral', 'botanical'] },
  { id: 'neutral', label: '中性色', ids: ['titanium', 'chalk', 'gallery'] },
  { id: 'signal', label: '亮色', ids: ['signal', 'print'] },
  { id: 'dark', label: '深色', ids: ['graphite', 'field'] },
] as const;

export const appearancePalettes = palettes.map(palette => ({
  ...palette,
  label: paletteNames[palette.id] ?? palette.label,
  group: appearancePaletteGroups.find(group => group.ids.some(id => id === palette.id))?.id ?? 'warm',
}));

export const appearanceMaterialGroups = [
  { id: 'surface', label: '平面', ids: ['matte', 'paper', 'ink'] },
  { id: 'metal', label: '金属', ids: ['metal'] },
  { id: 'glass', label: '透明', ids: ['glass'] },
] as const;

const materialNames: Record<string, string> = {
  matte: '哑光', paper: '纸面', glass: '液态玻璃', metal: '拉丝金属', ink: '釉面',
};
export const appearanceMaterials = materials.map(material => ({
  ...material,
  label: materialNames[material.id] ?? material.label,
  group: appearanceMaterialGroups.find(group => group.ids.some(id => id === material.id))?.id ?? 'surface',
}));

export const appearanceRatios = ['16:10', '16:9', '4:3', '21:9'].map(id => ({ id, label: id }));
export const appearanceDensities = [
  { id: 'compact', label: '紧凑', gap: 5, inset: 12 },
  { id: 'balanced', label: '适中', gap: 9, inset: 20 },
  { id: 'relaxed', label: '宽松', gap: 14, inset: 30 },
];
export function appearanceRatio(recipe: RecipeV2) {
  const [width, height] = recipe.visual.aspectRatio.split(':').map(Number);
  return width > 0 && height > 0 && Number.isFinite(width / height) ? width / height : 1.6;
}

/** Data for the workbench's single source-information entry point. */
export const appearanceSources = [
  {
    id: 'appearance-catalog', name: '前端处方外观目录', kind: 'local',
    files: ['src/data/catalog.ts', 'src/data/appearance.ts'],
    adopted: ['保留现有15套配色、5种材质和3档圆角的处方标识', '配色、材质、圆角、比例、密度各自更新一个处方轴'],
  },
  {
    id: 'appearance-radio', name: 'WAI-ARIA Radio Group / Radix Radio Group', kind: 'guidance',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/',
    documentation: 'https://www.radix-ui.com/primitives/docs/components/radio-group',
    adopted: ['复用 ChoiceGroup 的单选语义、方向键和单一 Tab 入口', '选中在选项自身以底色、文字与勾选表示'],
  },
  {
    id: 'rdev-glass', name: '玻璃光学研究', kind: 'archived-source', license: 'MIT',
    url: 'https://github.com/sohumsuthar/liquid-glass/tree/fb0e2dd45c1c76f2385dabffbb448c1099cd19cc',
    files: ['src/components/materials/GlassSpecimen.tsx', 'src/components/materials/glass/GlassSurface.tsx', 'src/components/materials/glass/optics.ts', 'src/components/materials/glass/optical-maps.ts', 'THIRD_PARTY_OPTICS.md'],
    adopted: ['保留 Snell / Fresnel 公式与原始许可', '历史 Web 实现已退出推荐及活动组件池'],
  },
  {
    id: 'paper-shaders', name: 'Paper Shaders', kind: 'existing-runtime', license: 'Apache-2.0', version: '0.0.82',
    url: 'https://shaders.paper.design/', repository: 'https://github.com/paper-design/shaders',
    files: ['src/components/atlas/OpticalSpecimen.tsx', 'src/data/shader-presets.json', 'src/data/material-controls.ts'],
    adopted: ['七种原库着色器与官方预设', '同页展示纸面、金属、光束、流体和色场', '参数、暂停与减少动态'],
  },
] as const;
