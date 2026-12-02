import meta from './resource-framework-meta.json';
import type { RecipeV2 } from './catalog';
import { migrateDesignLanguage } from './design-system';

export type ResourcePlan = NonNullable<RecipeV2['resourcePlan']>;
export const frameworkMeta = meta.frameworks;
export const patternMeta = meta.patterns;
const frameworkIds = new Set(meta.frameworks.map((framework) => framework.id));
const decisionOptions = new Map(
  meta.frameworks.flatMap((framework) =>
    framework.decisions.map(
      (decision) => [framework.id + '/' + decision.id, new Set(decision.options)] as const,
    ),
  ),
);
const strings = (value: unknown) =>
  Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string'))] : [];

export function normalizeResourcePlan(value: unknown): ResourcePlan {
  const plan = value && typeof value === 'object' ? (value as Partial<ResourcePlan>) : {};
  const pattern = meta.patterns.find((pattern) => pattern.id === plan.patternId);
  const decisions =
    plan.decisions && typeof plan.decisions === 'object'
      ? Object.entries(plan.decisions).filter(
          ([key, choice]) => typeof choice === 'string' && decisionOptions.get(key)?.has(choice),
        )
      : [];
  return {
    version: 1,
    patternId: pattern?.id,
    frameworks: strings(plan.frameworks).filter((id) => frameworkIds.has(id)),
    omitted: strings(plan.omitted).filter((id) => frameworkIds.has(id)),
    branches: strings(plan.branches).filter((id) => pattern?.branches.some((branch) => branch.id === id)),
    decisions: Object.fromEntries(decisions),
  };
}

/** Explicit choices are independent from pattern defaults and the other design axes. */
export function planFrameworkIds(planValue: RecipeV2['resourcePlan']): string[] {
  const plan = normalizeResourcePlan(planValue),
    pattern = meta.patterns.find((pattern) => pattern.id === plan.patternId);
  return [
    ...new Set([
      ...(pattern?.core ?? []),
      ...(pattern?.branches
        .filter((branch) => plan.branches.includes(branch.id))
        .flatMap((branch) => branch.frameworks) ?? []),
      ...plan.frameworks,
    ]),
  ].filter((id) => !plan.omitted.includes(id));
}

export function effectFrameworkIds(recipe: RecipeV2): string[] {
  const effects = migrateDesignLanguage(recipe).effects;
  return [
    ...new Set([
      ...(effects?.liquidGlass?.enabled ? ['optical-surface'] : []),
      ...(effects?.grain?.enabled || effects?.lightField?.enabled ? ['procedural-field'] : []),
      ...(effects?.spatial?.enabled ? ['spatial-scene'] : []),
      ...(effects?.reveal?.enabled ? ['state-motion'] : []),
      ...(recipe.motion.scrollMode === 'story' ? ['scroll-narrative'] : []),
    ]),
  ];
}

export function setPlanPattern(recipe: RecipeV2, id: string): RecipeV2 {
  const plan = normalizeResourcePlan(recipe.resourcePlan);
  return {
    ...recipe,
    resourcePlan: normalizeResourcePlan({
      ...plan,
      patternId: id || undefined,
      branches: plan.patternId === id ? plan.branches : [],
    }),
  };
}
export function togglePlanFramework(recipe: RecipeV2, id: string): RecipeV2 {
  if (!frameworkIds.has(id)) return recipe;
  const plan = normalizeResourcePlan(recipe.resourcePlan),
    selected = planFrameworkIds(plan).includes(id);
  return {
    ...recipe,
    resourcePlan: {
      ...plan,
      frameworks: selected
        ? plan.frameworks.filter((value) => value !== id)
        : [...new Set([...plan.frameworks, id])],
      omitted: selected ? [...new Set([...plan.omitted, id])] : plan.omitted.filter((value) => value !== id),
    },
  };
}
export function togglePlanBranch(recipe: RecipeV2, id: string): RecipeV2 {
  const plan = normalizeResourcePlan(recipe.resourcePlan);
  const branches = plan.branches.includes(id)
    ? plan.branches.filter((value) => value !== id)
    : [...plan.branches, id];
  return { ...recipe, resourcePlan: normalizeResourcePlan({ ...plan, branches }) };
}
export function setPlanDecision(
  recipe: RecipeV2,
  frameworkId: string,
  decisionId: string,
  value: string,
): RecipeV2 {
  const plan = normalizeResourcePlan(recipe.resourcePlan),
    key = frameworkId + '/' + decisionId;
  const decisions = { ...plan.decisions };
  if (value) decisions[key] = value;
  else delete decisions[key];
  const enabling = value && decisionOptions.get(key)?.has(value);
  return {
    ...recipe,
    resourcePlan: normalizeResourcePlan({
      ...plan,
      decisions,
      frameworks: enabling ? [...new Set([...plan.frameworks, frameworkId])] : plan.frameworks,
      omitted: enabling ? plan.omitted.filter((id) => id !== frameworkId) : plan.omitted,
    }),
  };
}
