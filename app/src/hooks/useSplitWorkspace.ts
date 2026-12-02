import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useSpring, useReducedMotion } from 'motion/react';
import { defaultEditorWidth, splitWidth, type LayoutFocus } from '../data/preview';
import { studioMotion } from '../data/studio-motion';

export type WorkspaceLayout = 'editor' | 'split' | 'preview';

export function useSplitWorkspace(reduced: boolean, editorShare?: number) {
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(() => typeof window === 'undefined'
    ? {width:1200,height:720}
    : {width:window.innerWidth,height:window.innerHeight});
  const [focus, setFocus] = useState<LayoutFocus>('selection');
  const [fraction, setFraction] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [requestedCollapse, setCollapsed] = useState<'none'|'editor'|'preview'>('none');
  const singlePane = size.width < 880;
  const collapsed = singlePane && requestedCollapse === 'none' ? 'preview' : requestedCollapse;
  const drag = useRef<{ pointerId: number; element: HTMLDivElement; start: number | null; fraction: number | null; left: number; width: number } | null>(null);
  const previewTrigger = useRef<HTMLButtonElement | null>(null);
  const pendingFrame = useRef(0);
  const systemReduced = useReducedMotion();
  const defaultWidth = editorShare!==undefined && focus === 'selection' ? splitWidth(size.width, editorShare) : defaultEditorWidth(size.width, size.height, focus);
  const target = singlePane || collapsed === 'preview' ? size.width : collapsed === 'editor' ? 0 : fraction === null ? defaultWidth : splitWidth(size.width, fraction);
  const editorWidth = useSpring(target, studioMotion.panel);
  useEffect(() => {
    if (!root.current) return;
    const element=root.current;
    const measure=()=>{
      const width=element.clientWidth,height=element.clientHeight;
      if(width>0&&height>0)setSize(current=>current.width===width&&current.height===height?current:{width,height});
    };
    const observer = new ResizeObserver(measure);
    observer.observe(root.current);
    measure();
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (dragging || reduced || systemReduced || singlePane) editorWidth.jump(target);
    else editorWidth.set(target);
  }, [target, dragging, reduced, systemReduced, singlePane, editorWidth]);
  const finishDrag = useCallback((cancel = false) => {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    cancelAnimationFrame(pendingFrame.current);
    pendingFrame.current = 0;
    if (!cancel && active.fraction !== null) editorWidth.jump(splitWidth(active.width, active.fraction));
    setFraction(cancel ? active.start : active.fraction);
    setDragging(false);
    if (active.element.hasPointerCapture(active.pointerId)) active.element.releasePointerCapture(active.pointerId);
    active.element.blur();
  }, [editorWidth]);
  useEffect(() => () => cancelAnimationFrame(pendingFrame.current), []);
  useEffect(() => {
    if (!dragging) return;
    const release = () => finishDrag();
    const cancel = () => finishDrag(true);
    const key = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') cancel(); };
    window.addEventListener('pointerup', release, true);
    window.addEventListener('pointercancel', cancel, true);
    window.addEventListener('blur', release);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pointerup', release, true);
      window.removeEventListener('pointercancel', cancel, true);
      window.removeEventListener('blur', release);
      window.removeEventListener('keydown', key);
    };
  }, [dragging, finishDrag]);
  const layout: WorkspaceLayout = collapsed === 'editor' ? 'preview' : collapsed === 'preview' ? 'editor' : 'split';
  const setLayout = useCallback((next: WorkspaceLayout) => {
    finishDrag();
    setCollapsed(next === 'split' ? 'none' : next === 'editor' ? 'preview' : 'editor');
  }, [finishDrag]);
  // Navigation can reveal a pane without depending on the current layout.
  const revealEditor = useCallback(() => setCollapsed(value => value === 'editor' ? 'none' : value), []);
  const revealPreview = useCallback(() => setCollapsed(value => value === 'preview' ? 'none' : value), []);
  const showPreviewPane = useCallback((trigger: HTMLButtonElement) => {
    if (!singlePane) return;
    previewTrigger.current = trigger;
    setCollapsed('editor');
  }, [singlePane]);
  useLayoutEffect(() => {
    if (collapsed === 'editor') return;
    const trigger = previewTrigger.current;
    previewTrigger.current = null;
    if (trigger?.isConnected) trigger.focus({preventScroll:true});
  }, [collapsed]);
  const reset = () => { finishDrag(); setCollapsed('none'); setFocus('selection'); setFraction(null); };
  const separatorProps = {
    role: 'separator', tabIndex: collapsed === 'none' ? 0 : -1, 'aria-hidden': collapsed !== 'none', 'aria-label': '调整左右宽度', 'aria-orientation': 'vertical' as const,
    'aria-valuemin': 0, 'aria-valuemax': 100,
    'aria-valuenow': Math.round(target / size.width * 100),
    onDoubleClick: reset,
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Escape'].includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'Escape') { finishDrag(true); event.currentTarget.blur(); }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') setFraction((target + (event.key === 'ArrowRight' ? 32 : -32)) / size.width);
      if (event.key === 'Home') { setFocus('preview'); setFraction(null); }
      if (event.key === 'End') reset();
    },
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return;
      event.preventDefault();
      drag.current = { pointerId: event.pointerId, element: event.currentTarget, start: fraction, fraction, left: root.current?.getBoundingClientRect().left ?? 0, width: size.width };
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      const active = drag.current;
      if (!active || event.pointerId !== active.pointerId) return;
      if (!(event.buttons & 1)) { finishDrag(); return; }
      active.fraction = (event.clientX - active.left) / active.width;
      if (!pendingFrame.current) pendingFrame.current = requestAnimationFrame(() => {
        pendingFrame.current = 0;
        if (!drag.current || active.fraction === null) return;
        const width = splitWidth(active.width, active.fraction);
        editorWidth.jump(width);
        active.element.setAttribute('aria-valuenow', String(Math.round(width / active.width * 100)));
      });
    },
    onPointerUp: () => finishDrag(),
    onPointerCancel: () => finishDrag(true),
    onLostPointerCapture: () => finishDrag(),
  };
  return { root, focus, dragging, collapsed, singlePane, layout, setLayout, revealEditor, revealPreview, showPreviewPane, editorWidth, separatorProps };
}
