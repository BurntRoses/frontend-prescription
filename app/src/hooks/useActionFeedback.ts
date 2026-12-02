import { useCallback, useEffect, useRef, useState } from 'react';

export type ActionFeedback = { state: 'idle' | 'busy' | 'done' | 'error'; message: string };

/** Capture the result label with the command; later renders may describe its inverse. */
export function useActionFeedback() {
  const [feedback, setFeedback] = useState<ActionFeedback>({ state: 'idle', message: '' });
  const running = useRef(false),
    mounted = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const run = useCallback(async (action: () => void | Promise<void>, message: string, inline = true) => {
    if (running.current) return;
    running.current = true;
    clearTimeout(timer.current);
    setFeedback({ state: 'busy', message: '' });
    let result: ActionFeedback;
    try {
      await action();
      result = { state: inline ? 'done' : 'idle', message };
    } catch {
      result = { state: 'error', message: '重试' };
    } finally {
      running.current = false;
    }
    if (!mounted.current) return;
    setFeedback(result);
    if (result.state !== 'idle')
      timer.current = setTimeout(() => {
        if (mounted.current) setFeedback({ state: 'idle', message: '' });
      }, 1800);
  }, []);
  return { ...feedback, run };
}
