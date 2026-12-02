import { useCallback, useEffect, useLayoutEffect, useReducer, type SetStateAction } from 'react';
import { atlasItemFor } from '../data/atlas';
import type { RecipeV2 } from '../data/catalog';
import { componentPoolKey } from '../data/component-role';
import { applyRecipeDelta, hasRecipeDelta, recipeDelta, type RecipeDelta } from '../data/preview-window';

type RecipeUpdate = SetStateAction<RecipeV2>;
type History = { recipe: RecipeV2; visit?: { section: string; before: RecipeV2 } };
type Action =
  | { type: 'edit'; section: string; update: RecipeUpdate }
  | { type: 'external' | 'replace'; update: RecipeUpdate }
  | { type: 'enter'; section: string }
  | { type: 'cancel'; section: string }
  | { type: 'forget' };

function poolFor(id: string) {
  const item = atlasItemFor(id);
  return item ? componentPoolKey(item) : id;
}

/** In the comparison copy, replay only changes committed outside this visit. */
function replayExternal(before: RecipeV2, recipe: RecipeV2, delta: RecipeDelta) {
  let result = applyRecipeDelta(before, delta);
  if (delta.components) {
    // Editing a locally added component adopts that component in the other window.
    // Its previous replacement in the same role can no longer be restored alongside it.
    const touched = new Set([...delta.components.added, ...delta.components.changed].map(item => item.id));
    const adopted = (recipe.components ?? []).filter(item => touched.has(item.id));
    const pools = new Map(adopted.map(item => [poolFor(item.id), item.id]));
    const components = (result.components ?? []).filter(item => (pools.get(poolFor(item.id)) ?? item.id) === item.id);
    const present = new Set(components.map(item => item.id));
    const credits = adopted.map(item => item.source).filter(id => recipe.sources.includes(id));
    result = { ...result, components: [...components, ...adopted.filter(item => !present.has(item.id))], sources: [...new Set([...result.sources, ...credits])] };
  }
  if (delta.website && result.website?.presetId !== delta.website.presetId) {
    result = { ...result, website: recipe.website };
  }
  // A remote edit to an already overridden field does not add its override marker twice.
  const fields = delta.edits.map(change => change.path.join('.'));
  const overrides = recipe.overrides?.filter(path => fields.some(field => path === field || path.startsWith(field + '.') || field.startsWith(path + '.')));
  if (overrides?.length) result = { ...result, overrides: [...new Set([...(result.overrides ?? []), ...overrides])] };
  return result;
}

/** Keep the adopted recipe and its one cancellable visit in the same React update. */
export function reduceRecipeHistory(history: History, action: Action): History {
  const { recipe, visit } = history;
  if (action.type === 'forget') return visit ? { recipe } : history;
  if (action.type === 'enter') return visit && visit.section !== action.section ? { recipe } : history;
  if (action.type === 'cancel') return visit?.section === action.section ? { recipe: visit.before } : history;
  const next = typeof action.update === 'function' ? action.update(recipe) : action.update;
  if (action.type === 'replace') return { recipe: next };
  if (next === recipe) return history;
  const delta = recipeDelta(recipe, next);
  if (!hasRecipeDelta(delta)) return history;
  let comparison: NonNullable<History['visit']>;
  if (action.type === 'edit') {
    comparison = visit?.section === action.section ? visit : { section: action.section, before: recipe };
  } else {
    if (!visit) return { recipe: next };
    comparison = { section: visit.section, before: replayExternal(visit.before, next, delta) };
  }
  return hasRecipeDelta(recipeDelta(comparison.before, next)) ? { recipe: next, visit: comparison } : { recipe: next };
}

export function useRecipeTrial(section: string, initialRecipe: () => RecipeV2) {
  const [history, dispatch] = useReducer(reduceRecipeHistory, initialRecipe, (initialize): History => ({ recipe: initialize() }));
  useLayoutEffect(() => { dispatch({ type: 'enter', section }); }, [section]);
  useEffect(() => {
    try { sessionStorage.removeItem('prescription-trials-v1'); sessionStorage.removeItem('prescription-trial-views-v1'); } catch { /* Storage may be unavailable in embedded previews. */ }
  }, []);
  const editSection = useCallback((key: string, update: RecipeUpdate) => dispatch({ type: 'edit', section: key, update }), []);
  const edit = useCallback((update: RecipeUpdate) => editSection(section, update), [section, editSection]);
  const cancel = useCallback(() => dispatch({ type: 'cancel', section }), [section]);
  const setRecipe = useCallback((update: RecipeUpdate) => dispatch({ type: 'external', update }), []);
  const replaceRecipe = useCallback((update: RecipeUpdate) => dispatch({ type: 'replace', update }), []);
  const forgetAll = useCallback(() => dispatch({ type: 'forget' }), []);
  const before = history.visit?.section === section ? history.visit.before : null;
  return { recipe: history.recipe, setRecipe, edit, editSection, before, canCancel: before !== null, cancel, forgetAll, replaceRecipe };
}
