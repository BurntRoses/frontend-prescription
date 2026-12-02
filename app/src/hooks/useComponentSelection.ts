import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentSelection } from '../components/atlas/ComponentWorkspaceContext';
import type { StudioRoute } from '../data/studio';

type Selection = { id: string | null; variant?: string; selection?: ComponentSelection };

/** Catalogue selection and preview routing do not own the recipe or pane geometry. */
export function useComponentSelection(route: StudioRoute, revealPreview: () => void) {
  const [choice, setChoice] = useState<Selection>({ id: null });
  const token = useRef(0);
  const [preview, setPreview] = useState({ section: route.section, tab: route.tab });
  const previewTab = preview.section === route.section ? preview.tab : route.tab;

  useEffect(() => {
    setPreview(current => current.section === route.section && current.tab === route.tab
      ? current : { section: route.section, tab: route.tab });
  }, [route.mode, route.section, route.tab]);

  const showPreview = useCallback((tab: string) => {
    setPreview(current => current.section === route.section && current.tab === tab
      ? current : { section: route.section, tab });
  }, [route.section]);

  const inspect = useCallback((id: string, reveal = false, variant?: string, parameters?: Record<string, string | number | boolean>) => {
    setChoice(current => {
      if (current.id === id && variant === undefined && parameters === undefined) return current;
      if (current.id === id && current.variant === variant && parameters
        && JSON.stringify(current.selection?.parameters) === JSON.stringify(parameters)) return current;
      const selection = parameters && variant
        ? { token: ++token.current, id, variant, parameters: { ...parameters } } : undefined;
      return { id, variant, selection };
    });
    showPreview('specimen');
    if (reveal) revealPreview();
  }, [showPreview, revealPreview]);

  const noteVariant = useCallback((variant: string) => {
    setChoice(current => current.variant === variant ? current : { ...current, variant });
  }, []);
  const exit = useCallback(() => setChoice({ id: null }), []);
  const clear = useCallback(() => {
    revealPreview();
    exit();
    showPreview('');
  }, [revealPreview, exit, showPreview]);
  const workspace = useMemo(() => ({
    activeId: choice.id, variant: choice.variant, selection: choice.selection, inspect, noteVariant, exit,
  }), [choice, inspect, noteVariant, exit]);

  return { choice, previewTab, showPreview, inspect, noteVariant, exit, clear, workspace };
}
