import { atlasItemFor, type AtlasItem } from './atlas';
import type { RecipeV2 } from './catalog';
import { componentOptions, saveComponent } from './component-designs';
import { componentRole } from './component-role';
import { specimenAdapter } from './specimen-adapters';
import { resolveGlassParameters } from './glass-settings';
import { resolveSpatialParameters } from './spatial-presets';
import { resolveTableParameters } from '../components/atlas/tables/model';
import { resolveChartParameters } from '../components/atlas/charts/model';
import { iconSource, resolveIconParameters } from '../components/atlas/icons/model';
import { buttonItemId } from '../components/atlas/buttons/model';

type Parameters = Record<string, string | number | boolean>;
type RegisteredComponent = NonNullable<RecipeV2['components']>[number];

// Only controls exposed by an adapter belong in the handoff. A demo's text,
// search, selected records and replay counter stay in the workbench.
function designParameters(item: AtlasItem, variant: string, input: Parameters): Parameters {
  const kind = specimenAdapter(item)?.id;
  let resolved: Parameters;
  if (item.family === 'table') resolved = resolveTableParameters(input);
  else if (item.family === 'chart' && item.source === 'recharts') resolved = resolveChartParameters(input);
  else if (kind === 'icons') resolved = resolveIconParameters(iconSource(item.source), input);
  else if (kind === 'glass') resolved = {...resolveGlassParameters(input), placement: input.placement === 'overlay' ? 'overlay' : 'navigation'};
  else if (kind === 'spatial') {
    const {reset: _replay, ...material} = resolveSpatialParameters(variant, input);
    resolved = material;
  } else return {};
  return Object.fromEntries(Object.entries(resolved).filter(([key]) => Object.hasOwn(input, key)));
}

function settings(item: AtlasItem, choice: Partial<RegisteredComponent>) {
  const options = componentOptions(item);
  const variant = options.variantOptions.find(option => option.id === choice.variant)?.id ?? options.defaultVariant;
  const state = choice.state === 'disabled' && options.disabled ? 'disabled' : choice.state === 'error' && options.error ? 'error' : 'default';
  const theme = options.themable && choice.theme === 'project' ? 'project' as const : 'original' as const;
  const parameters = designParameters(item, variant, choice.parameters ?? {});
  return {variant, state, theme, parameters};
}

export function selectedComponentRules(recipe: RecipeV2, effects: readonly {componentId: string}[]) {
  const effectIds = new Set(effects.map(effect => effect.componentId));
  return (recipe.components ?? []).flatMap(choice => {
    if (effectIds.has(choice.id) || (choice.id === buttonItemId && choice.parameters?.buttonSystem)) return [];
    const item = atlasItemFor(choice.id);
    if (!item || !specimenAdapter(item)) return [];
    return [{id: item.id, role: componentRole(item), name: item.name, ...settings(item, choice), source: item.source, url: item.url, license: item.license}];
  });
}

export function restoreComponentRules(recipe: RecipeV2, rules: unknown): RecipeV2 {
  if (!Array.isArray(rules)) return recipe;
  for (const choice of rules) {
    if (!choice || typeof choice.id !== 'string') continue;
    const item = atlasItemFor(choice.id);
    if (!item || !specimenAdapter(item)) continue;
    const {variant, state, theme, parameters} = settings(item, choice);
    recipe = saveComponent(recipe, item, variant, state, theme, parameters);
  }
  return recipe;
}

export function componentRulesDocument(rules: ReturnType<typeof selectedComponentRules>) {
  if (!rules.length) return '';
  const lines = rules.map(rule => {
    const options = componentOptions(atlasItemFor(rule.id)!);
    const appearance = options.variants ? options.variantOptions.find(option => option.id === rule.variant)?.label : undefined;
    const state = rule.state === 'error' ? '错误状态' : rule.state === 'disabled' ? '禁用状态' : undefined;
    const details = [appearance, rule.theme === 'project' ? '项目样式' : '原库样式', state,
      ...Object.entries(rule.parameters).map(([key, value]) => `\`${key} = ${JSON.stringify(value)}\``)].filter(Boolean);
    return `- ${rule.role}（${rule.name}）　${details.join('、')}。[${rule.source} · ${rule.license}](${rule.url})`;
  });
  return ['', '## 选用的基础组件', '', ...lines, ''].join('\n');
}
