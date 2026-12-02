import {useEffect, useRef} from 'react';

type PendingWrite = {value: unknown; dirty: boolean; timer: ReturnType<typeof setTimeout> | undefined};

/** Coalesce continuous edits; leaving or hiding the document commits the latest value. */
export function useStoredJson(storageName: 'localStorage' | 'sessionStorage', key: string, value: unknown) {
  const pending = useRef<PendingWrite>({value, dirty: false, timer: undefined});
  const flush = useRef<() => void>(() => {});

  useEffect(() => {
    const write = pending.current;
    const commit = () => {
      clearTimeout(write.timer);
      write.timer = undefined;
      if (!write.dirty) return;
      try {
        window[storageName].setItem(key, JSON.stringify(write.value));
        write.dirty = false;
      } catch { /* Keep the live draft and retry on the next edit or page exit. */ }
    };
    const hide = () => { if (document.visibilityState === 'hidden') commit(); };
    flush.current = commit;
    window.addEventListener('pagehide', commit);
    window.addEventListener('prescription:flush-drafts', commit);
    document.addEventListener('visibilitychange', hide);
    return () => {
      commit();
      window.removeEventListener('pagehide', commit);
      window.removeEventListener('prescription:flush-drafts', commit);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [storageName, key]);

  useEffect(() => {
    const write = pending.current;
    write.value = value;
    write.dirty = true;
    clearTimeout(write.timer);
    write.timer = setTimeout(() => flush.current(), 120);
  }, [storageName, key, value]);
}
