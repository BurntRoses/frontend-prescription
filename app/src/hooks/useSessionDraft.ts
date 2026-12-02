import { useStoredDraft } from './useStoredDraft';

/** Keep editor drafts across local routes without keeping inactive demos running. */
export function useSessionDraft<T extends object>(key: string, initial: T) {
  return useStoredDraft('sessionStorage', key, initial);
}
