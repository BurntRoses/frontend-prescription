import { useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import * as RadioGroup from '@radix-ui/react-radio-group';
import { Check } from '@phosphor-icons/react/Check';

export type ChoiceOption<T extends string = string> = {
  id: T;
  label: string;
  shortLabel?: string;
  detail?: string;
  ariaDescription?: string;
  visual?: ReactNode;
  style?: CSSProperties;
  disabled?: boolean;
};

export type ChoiceGroupProps<T extends string = string> = {
  label: string;
  value: T | null;
  options: readonly ChoiceOption<T>[];
  onChange: (value: T) => void;
  variant?: 'compact' | 'visual';
  className?: string;
  disabled?: boolean;
};

type RadioGroupNavigationOptions<T extends string> = {
  value: T | null;
  onChange: (value: T) => void;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
};

/** Synchronous selection avoids Radix's deferred arrow-focus/key-up race. */
export function useRadioGroupNavigation<T extends string>({
  value, onChange, disabled = false, orientation,
}: RadioGroupNavigationOptions<T>) {
  const movingFocus = useRef(false);
  const selectValue = (next: string) => {
    if (!disabled && next !== value) onChange(next as T);
  };

  return {
    onValueChange: (next: string) => {
      // A Radix onFocus click can run during focus(); commit that value once below.
      if (!movingFocus.current) selectValue(next);
    },
    onKeyDownCapture: (event: KeyboardEvent<HTMLDivElement>) => {
      if (disabled || event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
      const vertical = event.key === 'ArrowUp' || event.key === 'ArrowDown';
      if ((orientation === 'horizontal' && vertical) || (orientation === 'vertical' && horizontal)) return;

      const group = event.currentTarget;
      // A preview iframe has its own Element constructor.
      const current = (event.target as Element).closest?.<HTMLElement>('[role="radio"]');
      if (!current || current.closest('[role="radiogroup"]') !== group) return;
      const items = Array.from(group.querySelectorAll<HTMLElement>('[role="radio"]')).filter(item =>
        item.closest('[role="radiogroup"]') === group
        && !item.matches(':disabled, [aria-disabled="true"], [data-disabled]'));
      if (!items.length) return;

      const currentIndex = items.indexOf(current);
      const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
      const rtl = horizontal && group.ownerDocument.defaultView?.getComputedStyle(group).direction === 'rtl';
      const step = (forward ? 1 : -1) * (rtl ? -1 : 1);
      const index = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
        : currentIndex < 0 ? (step > 0 ? 0 : items.length - 1)
        : (currentIndex + step + items.length) % items.length;
      const next = items[index];
      const nextValue = next.getAttribute('value');
      if (nextValue === null) return;

      // Capture runs before Radix schedules focus; keep its document key flag idle.
      event.preventDefault();
      event.stopPropagation();
      movingFocus.current = true;
      try {
        next.focus();
        selectValue(nextValue);
      } finally {
        movingFocus.current = false;
      }
    },
  };
}

/** A persistent single value with Radix radio semantics. */
export function ChoiceGroup<T extends string>({
  label, value, options, onChange, variant = 'compact', className = '', disabled = false,
}: ChoiceGroupProps<T>) {
  const navigation = useRadioGroupNavigation({ value, disabled, onChange: next => {
    const option = options.find(option => option.id === next);
    if (option && !option.disabled) onChange(option.id);
  } });

  return <RadioGroup.Root
    className={'choice-group ' + className}
    data-variant={variant}
    data-option-count={options.length}
    aria-label={label}
    value={value}
    disabled={disabled}
    loop
    {...navigation}
  >{options.map(option => <RadioGroup.Item
    key={option.id}
    value={option.id}
    className="choice-group-option"
    aria-label={option.label}
    aria-description={option.ariaDescription ?? option.detail}
    title={option.shortLabel&&option.shortLabel!==option.label?option.label:undefined}
    disabled={option.disabled}
    style={option.style}
  >
    <span className="choice-group-label sample-name">{option.shortLabel??option.label}</span>
    {option.detail && <span className="choice-group-detail" aria-hidden="true">{option.detail}</span>}
    {option.shortLabel&&option.shortLabel!==option.label&&<span className="choice-full-name" aria-hidden="true">{option.label}</span>}
    <RadioGroup.Indicator forceMount className="choice-group-indicator" aria-hidden="true"><Check size={14} weight="bold"/></RadioGroup.Indicator>
    {option.visual != null && <span className="choice-group-visual" aria-hidden="true">{option.visual}</span>}
  </RadioGroup.Item>)}</RadioGroup.Root>;
}
