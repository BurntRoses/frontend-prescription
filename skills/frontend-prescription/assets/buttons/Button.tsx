import { useMemo, type ComponentProps, type ReactNode, type Ref } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { buttonMotionSpec } from './button-motion'
import { useButtonTimeline, type ButtonFrame, type ButtonTimeline } from './useButtonTimeline'
import './button.css'

export type ButtonMotion = 'surface' | 'smooth' | 'spring'

export type ButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  label: string
  icon?: ReactNode
  iconPosition?: 'start' | 'end' | 'only'
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger'
  feedbackMotion?: ButtonMotion
  springStrength?: number
  timelineRef?: Ref<ButtonTimeline>
  onMotionFrame?: (frame: ButtonFrame) => void
}

export function Button({
  label,
  icon,
  iconPosition = 'start',
  variant = 'secondary',
  feedbackMotion = 'surface',
  springStrength = 50,
  timelineRef,
  onMotionFrame,
  ref,
  type = 'button',
  className,
  disabled,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...props
}: ButtonProps) {
  const blocked = disabled || props['aria-disabled'] === true || props['aria-disabled'] === 'true'
  const reduced = !!useReducedMotion()
  const spec = useMemo(
    () => buttonMotionSpec(feedbackMotion === 'surface' ? 'surface' : 'compress',
      feedbackMotion === 'spring' ? 'spring' : 'smooth', springStrength),
    [feedbackMotion, springStrength],
  )
  const timeline = useButtonTimeline(spec, reduced, timelineRef, onMotionFrame)
  const iconOnly = !!icon && iconPosition === 'only'
  const keyActivates = (key: string) => key === ' ' || key === 'Enter'

  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={props['aria-label'] ?? (iconOnly ? label : undefined)}
      className={['rx-button', className].filter(Boolean).join(' ')}
      data-variant={variant}
      data-icon-only={iconOnly || undefined}
      onPointerDown={event => {
        onPointerDown?.(event)
        if (!blocked && !event.defaultPrevented && event.button === 0) timeline.press()
      }}
      onPointerUp={event => {
        onPointerUp?.(event)
        timeline.release()
      }}
      onPointerLeave={event => {
        onPointerLeave?.(event)
        timeline.release()
      }}
      onPointerCancel={event => {
        onPointerCancel?.(event)
        timeline.release()
      }}
      onKeyDown={event => {
        onKeyDown?.(event)
        if (!blocked && !event.defaultPrevented && !event.repeat && keyActivates(event.key)) timeline.press()
      }}
      onKeyUp={event => {
        onKeyUp?.(event)
        if (keyActivates(event.key)) timeline.release()
      }}
      onBlur={event => {
        onBlur?.(event)
        timeline.release()
      }}
      onClick={event => {
        if (blocked) event.preventDefault()
        else props.onClick?.(event)
      }}
    >
      <motion.span className="rx-button-face" style={{ scale: timeline.scale }}>
        {icon && iconPosition !== 'end' && <span className="rx-button-icon" aria-hidden="true">{icon}</span>}
        {!iconOnly && <span>{label}</span>}
        {icon && iconPosition === 'end' && <span className="rx-button-icon" aria-hidden="true">{icon}</span>}
        {props['aria-pressed'] !== undefined && <span className="rx-button-selection" aria-hidden="true">✓</span>}
      </motion.span>
    </button>
  )
}
