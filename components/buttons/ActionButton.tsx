import { useRef, useState } from 'react'
import { Button, type ButtonProps } from './Button'

type Feedback = 'idle' | 'pending' | 'success' | 'error'

export type ActionButtonProps = Omit<ButtonProps, 'type' | 'onClick' | 'aria-busy' | 'aria-disabled'> & {
  onAction: () => void | Promise<unknown>
  messages: Record<Exclude<Feedback, 'idle'>, string>
}

export function ActionButton({ onAction, messages, disabled, ...props }: ActionButtonProps) {
  const [feedback, setFeedback] = useState<Feedback>('idle')
  const running = useRef(false)

  async function run() {
    if (disabled || running.current) return
    running.current = true
    setFeedback('pending')
    try {
      await onAction()
      setFeedback('success')
    } catch {
      setFeedback('error')
    } finally {
      running.current = false
    }
  }

  const pending = feedback === 'pending'

  return (
    <span className="rx-action">
      <Button {...props} type="button" disabled={disabled} aria-busy={pending}
        aria-disabled={pending || undefined} onClick={run} />
      <span className="rx-action-feedback" data-feedback={feedback}>
        {Object.entries(messages).map(([state, message]) => (
          <span key={state} aria-hidden="true">{message}</span>
        ))}
        <span role="status">{feedback === 'idle' ? '' : messages[feedback]}</span>
      </span>
    </span>
  )
}
