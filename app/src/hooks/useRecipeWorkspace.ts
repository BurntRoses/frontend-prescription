import { useCallback, useState } from 'react';
import type { RecipeV2 } from '../data/catalog';
import type { SavedPreset } from '../data/studio';
import { applyScene, loadRecipe, normalizeRecipe } from '../data/recipe';
import { useStoredJson } from './useStoredJson';
import { useRecipeTrial } from './useRecipeTrial';

function updatePath(recipe: RecipeV2, path: string, value: string | number | boolean): RecipeV2 {
  if (path.startsWith('copy.')) {
    const key = path.slice(5), text = String(value);
    if (recipe.content.overrides?.[key] === text) return recipe;
    return { ...recipe, content: { ...recipe.content, overrides: { ...recipe.content.overrides, [key]: text } } };
  }
  const [group, key] = path.split('.');
  if (key) {
    const fields = recipe[group as keyof RecipeV2] as unknown as Record<string, unknown>;
    if (fields[key] === value) return recipe;
    return {
      ...recipe,
      overrides: [...new Set([...(recipe.overrides ?? []), path])],
      [group]: { ...fields, [key]: value },
    };
  }
  return recipe[group as keyof RecipeV2] === value ? recipe : { ...recipe, [path]: value };
}

function loadSavedPresets(): SavedPreset[] {
  try {
    return JSON.parse(localStorage.getItem('frontend-prescription-presets') ?? '[]')
      .map((preset: SavedPreset) => ({ ...preset, recipe: normalizeRecipe(preset.recipe) }));
  } catch { return []; }
}

/** Recipe edits and persistence share one owner, independent of preview presentation. */
export function useRecipeWorkspace(sectionKey = '') {
  const history = useRecipeTrial(sectionKey, loadRecipe);
  const [saved, setSaved] = useState(loadSavedPresets);
  const [preserve, setPreserve] = useState(true);
  useStoredJson('localStorage', 'frontend-prescription-v2', history.recipe);
  useStoredJson('localStorage', 'frontend-prescription-presets', saved);
  const update = useCallback((path: string, value: string | number | boolean) => {
    history.edit(current => path === 'sceneId' ? applyScene(current, String(value)) : updatePath(current, path, value));
  }, [history.edit]);
  return { ...history, saved, setSaved, preserve, setPreserve, update };
}
