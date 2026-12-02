import type {EffectId} from './effect-types';

export const effectScenes=[
 {id:'exhibition',label:'作品'},
 {id:'guide',label:'导览'},
 {id:'reading',label:'图录'},
 {id:'schedule',label:'清单'},
] as const;

export type EffectScene=typeof effectScenes[number]['id'];

const effectSourceNames: Record<string, string> = {
  'svg-filter': 'SVG 滤镜', drei: 'Drei', 'paper-shaders': 'Paper Shaders', motion: 'Motion',
  'motion-primitives': 'Motion Primitives', animata: 'Animata', magic: 'Magic UI', 'rdev-glass': 'Liquid Glass',
};
export const effectSourceName = (id: string) => effectSourceNames[id] ?? id;

export const effectPreview: Record<EffectId, {scene: EffectScene; setting: string; variants: Record<string, string>}> = {
  liquidGlass: {scene: 'guide', setting: '折射形态', variants: {clear: '保留背景轮廓', soft: '散射背景细节', lens: '放大边缘与色散'}},
  grain: {scene: 'reading', setting: '纹理样式', variants: {fine: '细小均匀的砂点', fiber: '沿水平方向拉长', coarse: '颗粒大、起伏明显'}},
  lightField: {scene: 'guide', setting: '光影样式', variants: {rays: '细光束从画面上缘射入', scatter: '光束从亮点向外散开', mesh: '色块边缘缓慢交融', warp: '色带随时间弯折'}},
  spatial: {scene: 'exhibition', setting: '物体表面', variants: {glass: '背景透过弧面折射', chrome: '映出周围明暗', ceramic: '宽而柔和的高光'}},
  reveal: {scene: 'schedule', setting: '入场方式', variants: {rise: '从下方移入', fade: '位置和大小固定', scale: '从小到原尺寸'}},
};

export const combinationScenes:Record<string,EffectScene>={none:'exhibition','paper-reading':'reading','clear-navigation':'guide','soft-light':'guide','spatial-display':'exhibition'};
