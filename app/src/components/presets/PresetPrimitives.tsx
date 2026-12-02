import { createContext, useContext } from 'react';
import type { RecipeV2 } from '../../data/catalog';
import { useStoredDraft } from '../../hooks/useStoredDraft';

export const PresetContext = createContext<{recipe: RecipeV2; portal: HTMLElement | null; systemMode?:'light'|'dark'}>({} as never);
export const usePreset = () => useContext(PresetContext);
export function usePresetState<T>(id: string, initial: T) {
  return useStoredDraft('localStorage', 'prescription-preset-' + id, initial);
}
