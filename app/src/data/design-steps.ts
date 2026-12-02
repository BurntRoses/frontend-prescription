import {normalizeEffect} from './effect-presets';
import {foundationDefaults, spacingSystems} from './foundations';
import { fonts, palettes, tones, type RecipeV2 } from './catalog';
import { designSteps, stepDecisions, normalizeDesignBrief, type DesignStep, type DesignChoice, type DesignDecision } from './design-brief';
import { designValue, migrateDesignLanguage, setDesignValue, type EffectId } from './design-system';

export type RuleOption = { id: string | number | boolean; label: string; css?: string; colors?: readonly string[] };
export type RuleAxis = { path: string; label: string; options: readonly RuleOption[]; sample?: 'grid' | 'density' | 'shape' | 'type' | 'color' | 'surface' | 'edge' | 'state' | 'motion' | 'icon'; default: string | number | boolean };
export { designSteps, stepDecisions } from './design-brief';
export type { DesignStep, DesignChoice, DesignDecision } from './design-brief';
const options = (values: Record<string, string>): RuleOption[] => Object.entries(values).map(([id, label]) => ({ id, label }));

export const stepAxes: Record<DesignStep, RuleAxis[]> = {
  intent: [], structure: [
    {path:'visual.density',label:'内容密度',sample:'density',options:options({compact:'紧凑',balanced:'均衡',relaxed:'舒展'}),default:'balanced'},
    {path:'foundations.spacingSystem',label:'间距方案',options:spacingSystems,default:'carbon'},
    {path:'foundations.contentWidth',label:'内容宽度',options:options({auto:'随版式',narrow:'窄栏',standard:'标准',wide:'宽栏'}),default:'auto'},
  ],
  visual: [
    { path: 'foundations.fontFamily', label: '字体方向', options: fonts, sample: 'type', default: 'system' },
    { path: 'designBrief.colorPolicy', label: '色彩取值', options: options({ project: '沿用项目品牌色', reference: '采用参考色卡' }), default: 'project' },
    { path: 'visual.palette', label: '配色方案', options: palettes, sample: 'color', default: 'ink' },
    {path:'foundations.colorMode',label:'明暗模式',options:options({palette:'随配色',light:'浅色',dark:'深色',system:'随系统'}),default:'palette'},
  ],
  components: [
    { path: 'visual.material', label: '基础表面', options: options({ matte: '哑光', paper: '纸面', glass: '半透明', metal: '金属', ink: '釉面' }), sample: 'surface', default: 'matte' },
    {path:'designLanguage.edges.shadow',label:'投影',options:options({none:'无投影',soft:'轻投影',lifted:'悬浮投影'}),default:'soft'},
    {path:'designLanguage.edges.highlight',label:'高光',options:options({none:'无高光',edge:'边缘光',directional:'跟随光'}),default:'none'},
    { path: 'visual.iconLanguage', label: '图标样式', options: options({ weight: '选中填充', signal: '粗线条', character: '双色' }), sample: 'icon', default: 'weight' },
  ],
  interaction: [
    {path:'designLanguage.interaction.selection',label:'选中状态',sample:'state',options:options({mark:'文字与图标',tint:'浅色表面',fill:'实色表面'}),default:'tint'},
    {path:'designLanguage.interaction.hover',label:'指针悬停',options:options({surface:'表面变化',light:'跟随光感'}),default:'surface'},
    {path:'designLanguage.interaction.press',label:'按压反馈',options:options({inset:'内部变化',compress:'轻压缩'}),default:'inset'},
    {path:'designLanguage.interaction.feedback',label:'结果反馈',options:options({inline:'按钮内部',toast:'短时通知'}),default:'inline'},
  ], effects: [],
  voice: [{ path: 'content.toneId', label: '表达语气', options: tones, sample: 'type', default: 'direct' }],
};
export const stepEffects: Partial<Record<DesignStep, EffectId[]>> = { effects: ['liquidGlass', 'grain', 'lightField', 'spatial', 'reveal'] };
export function axisValue(recipe: RecipeV2, axis: RuleAxis) {
  const base = { ...recipe, foundations:{...foundationDefaults,actionHierarchy:'accent',materialLayers:'separate',...recipe.foundations}, designBrief: normalizeDesignBrief(recipe.designBrief), designLanguage: migrateDesignLanguage(recipe) };
  const value = designValue(base, axis.path);
  return axis.options.some(option => Object.is(option.id, value)) ? value : axis.default;
}
export function selectedDecision(recipe: RecipeV2, decision: DesignDecision) {
  const base = { ...recipe, foundations:{...foundationDefaults,actionHierarchy:'accent',materialLayers:'separate',...recipe.foundations}, designBrief: normalizeDesignBrief(recipe.designBrief), designLanguage: migrateDesignLanguage(recipe) };
  return decision.choices.find(option => Object.entries(option.values).every(([path, value]) => Object.is(designValue(base, path), value)));
}
export function applyDesignChoice(recipe: RecipeV2, choice: DesignChoice): RecipeV2 {
  let next = recipe;
  for (const [path, value] of Object.entries(choice.values)) next = setDesignValue(next, path, value);
  return next;
}
export function designStepPaths(id: DesignStep): string[] {
  return [...new Set([...stepDecisions[id].flatMap(decision => decision.choices.flatMap(option => Object.keys(option.values))), ...stepAxes[id].map(axis => axis.path), ...(id === 'intent' ? ['designBrief.foundationRules'] : []), ...(id === 'interaction' ? ['motion.reducedMotion','motion.spring','designLanguage.interaction.release'] : []), ...(id==='visual'?['visual.paletteSet','visual.paletteEdits']:[]), ...(stepEffects[id] ?? []).map(effect => `designLanguage.effects.${effect}`)])];
}
export function stepSignature(recipe: RecipeV2, id: DesignStep) {
  const base = { ...recipe, foundations:{...foundationDefaults,actionHierarchy:'accent',materialLayers:'separate',...recipe.foundations}, designBrief: normalizeDesignBrief(recipe.designBrief), designLanguage: migrateDesignLanguage(recipe) };
  const paths = designSteps.slice(0, designSteps.findIndex(step => step.id === id) + 1).flatMap(step => designStepPaths(step.id));
  return JSON.stringify(paths.map(path => [path, designValue(base, path)]));
}
/** Old bookmarks continue to enter the matching design layer. */
export function normalizeDesignStep(id?: string): DesignStep {
  if (designSteps.some(step => step.id === id)) return id as DesignStep;
  return ({ scope: 'intent', layout: 'structure', type: 'visual', color: 'visual', surface: 'components', edges: 'components', states: 'interaction', motion: 'interaction', copy: 'voice' } as Record<string, DesignStep>)[id ?? ''] ?? 'intent';
}
export function restoreDesignStep(recipe: RecipeV2, step: DesignStep | 'surface'): RecipeV2 {
  if (step === 'surface') {
    let next = setDesignValue(recipe, 'visual.material', 'matte');
    for (const effect of ['liquidGlass', 'grain']) next = setDesignValue(next, `designLanguage.effects.${effect}.enabled`, false);
    return next;
  }
  let next = step==='visual'?{...recipe,visual:{...recipe.visual,paletteSet:undefined,paletteEdits:undefined}}:step==='intent'?setDesignValue(recipe,'designBrief.foundationRules',[]):recipe;
  for (const decision of stepDecisions[step]) next = applyDesignChoice(next, decision.choices[0]);
  for (const axis of stepAxes[step]) next = setDesignValue(next, axis.path, axis.default);
  for (const effect of stepEffects[step] ?? []) next = setDesignValue(next, `designLanguage.effects.${effect}`, normalizeEffect(effect));
  if(step==='interaction'){
    next=setDesignValue(next,'motion.reducedMotion',false);
    next=setDesignValue(next,'motion.spring',24);
    next=setDesignValue(next,'designLanguage.interaction.release','spring');
  }
  const paths = designStepPaths(step);
  return { ...next, overrides: next.overrides?.filter(path => !paths.some(owned => path === owned || path.startsWith(owned + '.'))) };
}
