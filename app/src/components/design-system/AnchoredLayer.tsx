import { useContext, useId, useState, type ReactNode } from 'react';
import {
  autoUpdate,
  flip,
  shift,
  offset,
  size,
  useFloating,
  useClick,
  useDismiss,
  useRole,
  useInteractions,
  FloatingFocusManager,
  FloatingPortal,
} from '@floating-ui/react';
import { CaretDown } from '@phosphor-icons/react';
import { Surface, SystemContext } from './SystemEffects';

/** Position, interaction and presentation stay separate; mounted surfaces own their observers. */
export function AnchoredLayer({
  label,
  children,
}: {
  label: string;
  children: ReactNode | ((close: () => void) => ReactNode);
}) {
  const [open, setOpen] = useState(false),
    titleId = useId();
  const system = useContext(SystemContext);
  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    strategy: 'fixed',
    placement: 'bottom-start',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(9),
      flip({ padding: 16 }),
      shift({ padding: 16 }),
      size({
        padding: 16,
        apply({ availableWidth, availableHeight, elements }) {
          Object.assign(elements.floating.style, {
            maxWidth: Math.max(0, availableWidth) + 'px',
            maxHeight: Math.max(0, availableHeight) + 'px',
          });
        },
      }),
    ],
  });
  const click = useClick(context),
    dismiss = useDismiss(context),
    role = useRole(context, { role: 'dialog' });
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role]);
  return (
    <>
      <button
        ref={refs.setReference}
        type="button"
        className="ds-button"
        data-variant="secondary"
        {...getReferenceProps()}
      >
        {label}
        <CaretDown />
      </button>
      {open && (
        <FloatingPortal root={system?.root ?? undefined}>
          <FloatingFocusManager context={context} modal={false} returnFocus>
            <div
              ref={refs.setFloating}
              style={floatingStyles}
              className="ds-anchored-panel"
              aria-labelledby={titleId}
              {...getFloatingProps()}
            >
              <Surface scope="overlay">
                <section>
                  <h3 id={titleId}>{label}</h3>
                  {typeof children === 'function' ? children(() => setOpen(false)) : children}
                </section>
              </Surface>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </>
  );
}
