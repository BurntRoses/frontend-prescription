import { useState } from 'react';
import { useStoredJson } from './useStoredJson';

/** Shared loading and coalesced persistence for local, editable samples. */
export function useStoredDraft<T>(storage: 'localStorage' | 'sessionStorage', key: string, initial: T) {
  const [draft, setDraft] = useState<T>(() => {
    try { return { ...initial, ...JSON.parse(window[storage].getItem(key) ?? '{}') }; }
    catch { return initial; }
  });
  useStoredJson(storage, key, draft);
  return [draft, setDraft] as const;
}
