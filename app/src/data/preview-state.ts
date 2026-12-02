export type PreviewState = Record<string, unknown>;
type Listener = () => void;
type Update = PreviewState | ((previous: PreviewState) => PreviewState);

const designPreviewKeys = ['system.inspectFoundations', 'system.foundationReplay', 'system.copyScenario', 'system.effectEditor', 'system.effectCandidate'] as const;
export const sharedPreviewKeys = ['component.settings', 'component.variants', ...designPreviewKeys] as const;

/** Share edited parameters and the active comparison. Each window keeps its viewport and scene state. */
export function mergeComponentPreviewState(current: PreviewState, incoming: PreviewState): PreviewState {
  const merged: PreviewState = {
    ...current,
    'component.settings': incoming['component.settings'] ?? {},
    'component.variants': incoming['component.variants'] ?? {},
  };
  // Selecting a different kind of effect brings its matching scene into view once.
  // Subsequent parameter edits preserve the scene the viewer opened in that window.
  if (incoming['system.effectEditor'] !== current['system.effectEditor'] && incoming['system.effectScene']) {
    merged['system.effectScene'] = incoming['system.effectScene'];
  }
  for (const key of designPreviewKeys) {
    if (Object.hasOwn(incoming, key)) merged[key] = incoming[key];
    else delete merged[key];
  }
  return merged;
}

/** Workspace-local preview values, with subscriptions limited to the changed keys. */
export function createPreviewState(initial: PreviewState = {}) {
  let state = initial;
  const listeners = new Set<Listener>();
  const keyed = new Map<string, Set<Listener>>();
  return {
    getSnapshot: () => state,
    setState(next: Update) {
      const previous = state;
      const value = typeof next === 'function' ? next(previous) : next;
      if (Object.is(previous, value)) return;
      const changed = new Set([...Object.keys(previous), ...Object.keys(value)]);
      const notify = new Set<Listener>();
      let hasChanges = false;
      for (const key of changed) {
        if (Object.is(previous[key], value[key]) && (key in previous) === (key in value)) continue;
        hasChanges = true;
        keyed.get(key)?.forEach(listener => notify.add(listener));
      }
      if (!hasChanges) return;
      state = value;
      notify.forEach(listener => listener());
      listeners.forEach(listener => listener());
    },
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    subscribeKey(key: string, listener: Listener) {
      let group = keyed.get(key);
      if (!group) { group = new Set(); keyed.set(key, group); }
      group.add(listener);
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        group.delete(listener);
        if (!group.size) keyed.delete(key);
      };
    },
  };
}

export type PreviewStateStore = ReturnType<typeof createPreviewState>;
