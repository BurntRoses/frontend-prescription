import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react';

export type MediaSequenceItem = { id: string; label: string; content: ReactNode };
export type MediaSequenceProps = {
  label: string;
  items: readonly MediaSequenceItem[];
  value?: string;
  onChange?: (id: string) => void;
  reduced?: boolean;
  loop?: boolean;
};

/** Embla owns drag physics and measurement; the project owns content and selection identity. */
export function MediaSequence({
  label,
  items,
  value,
  onChange,
  reduced = false,
  loop = false,
}: MediaSequenceProps) {
  const viewportId = useId();
  const [viewport, api] = useEmblaCarousel({
    align: 'start',
    loop,
    containScroll: 'trimSnaps',
    watchFocus: true,
    watchSlides: false,
  });
  const [selected, setSelected] = useState(0),
    [visible, setVisible] = useState<number[]>([0]);
  const [canPrevious, setCanPrevious] = useState(false),
    [canNext, setCanNext] = useState(false);
  const model = useRef({ items, onChange, value });
  model.current = { items, onChange, value };
  const selectedId = useRef(items[0]?.id);
  const reordering = useRef(false);
  const signature = items.map((item) => item.id).join('\u0000');

  const sync = useCallback(() => {
    if (!api || reordering.current) return;
    const index = api.selectedScrollSnap(),
      item = model.current.items[index];
    setSelected(index);
    setVisible(api.slidesInView());
    setCanPrevious(api.canScrollPrev());
    setCanNext(api.canScrollNext());
    if (item && selectedId.current !== item.id) {
      selectedId.current = item.id;
      model.current.onChange?.(item.id);
    }
  }, [api]);

  useEffect(() => {
    if (!api) return;
    sync();
    api.on('select', sync).on('reInit', sync).on('slidesInView', sync);
    return () => {
      api.off('select', sync).off('reInit', sync).off('slidesInView', sync);
    };
  }, [api, sync]);
  useEffect(() => {
    if (!api) return;
    const wanted = model.current.value ?? selectedId.current;
    const index = model.current.items.findIndex((item) => item.id === wanted);
    reordering.current = true;
    api.reInit();
    if (index >= 0) api.scrollTo(index, true);
    reordering.current = false;
    sync();
  }, [api, signature, sync]);
  useEffect(() => {
    if (!api || value === undefined) return;
    const index = model.current.items.findIndex((item) => item.id === value);
    if (index >= 0 && (api.selectedScrollSnap() !== index || reduced)) api.scrollTo(index, reduced);
  }, [api, value, reduced]);

  return (
    <section className="ds-media-sequence" role="region" aria-roledescription="轮播" aria-label={label}>
      <header>
        <h3>{label}</h3>
        <div>
          <button
            type="button"
            className="ds-icon"
            aria-label="上一项"
            aria-controls={viewportId}
            disabled={!canPrevious}
            onClick={() => api?.scrollPrev(reduced)}
          >
            <ArrowLeft />
          </button>
          <span aria-live="polite" aria-atomic="true">
            {items.length ? selected + 1 : 0} / {items.length}
          </span>
          <button
            type="button"
            className="ds-icon"
            aria-label="下一项"
            aria-controls={viewportId}
            disabled={!canNext}
            onClick={() => api?.scrollNext(reduced)}
          >
            <ArrowRight />
          </button>
        </div>
      </header>
      <div
        className="ds-media-viewport"
        id={viewportId}
        ref={viewport}
        tabIndex={0}
        aria-label={label + '内容'}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            api?.scrollPrev(reduced);
          }
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            api?.scrollNext(reduced);
          }
        }}
      >
        <div className="ds-media-track">
          {items.map((item, index) => (
            <div
              className="ds-media-slide"
              role="group"
              aria-roledescription="内容"
              aria-label={`${index + 1} / ${items.length} · ${item.label}`}
              key={item.id}
              inert={!visible.includes(index)}
            >
              {item.content}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
