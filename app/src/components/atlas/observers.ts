type SizeListener = (entry: ResizeObserverEntry) => void;
type VisibilityListener = (entry: IntersectionObserverEntry) => void;

// One observer per document/options group, rather than one pair per sample.
const sizes = new WeakMap<Document, { observer: ResizeObserver; listeners: Map<Element, Set<SizeListener>> }>();
const visibility = new WeakMap<Document, Map<string, { observer: IntersectionObserver; listeners: Map<Element, Set<VisibilityListener>> }>>();

export function observeSize(element: Element, listener: SizeListener) {
  const document = element.ownerDocument;
  let pool = sizes.get(document);
  if (!pool) {
    const listeners = new Map<Element, Set<SizeListener>>();
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) listeners.get(entry.target)?.forEach(notify => notify(entry));
    });
    pool = { observer, listeners };
    sizes.set(document, pool);
  }
  let listeners = pool.listeners.get(element);
  if (!listeners) {
    listeners = new Set();
    pool.listeners.set(element, listeners);
    pool.observer.observe(element);
  }
  listeners.add(listener);
  let active = true;
  return () => {
    if (!active) return;
    active = false;
    listeners.delete(listener);
    if (!listeners.size) { pool.listeners.delete(element); pool.observer.unobserve(element); }
    if (!pool.listeners.size) { pool.observer.disconnect(); sizes.delete(document); }
  };
}

export function observeVisibility(element: Element, listener: VisibilityListener, rootMargin = '160px') {
  const document = element.ownerDocument;
  let groups = visibility.get(document);
  if (!groups) { groups = new Map(); visibility.set(document, groups); }
  let pool = groups.get(rootMargin);
  if (!pool) {
    const listeners = new Map<Element, Set<VisibilityListener>>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) listeners.get(entry.target)?.forEach(notify => notify(entry));
    }, { rootMargin });
    pool = { observer, listeners };
    groups.set(rootMargin, pool);
  }
  let listeners = pool.listeners.get(element);
  if (!listeners) {
    listeners = new Set();
    pool.listeners.set(element, listeners);
    pool.observer.observe(element);
  }
  listeners.add(listener);
  let active = true;
  return () => {
    if (!active) return;
    active = false;
    listeners.delete(listener);
    if (!listeners.size) { pool.listeners.delete(element); pool.observer.unobserve(element); }
    if (!pool.listeners.size) { pool.observer.disconnect(); groups.delete(rootMargin); }
    if (!groups.size) visibility.delete(document);
  };
}
