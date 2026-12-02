import type {ReactElement} from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import {useControlPortal} from './useControlPortal';

/** Keep the hint in the same document and theme as the triggering icon, including detached previews. */
export function IconHint({label, children}: {label: string; children: ReactElement}) {
  const {attachTrigger, container} = useControlPortal();
  return <Tooltip.Provider delayDuration={360}>
    <Tooltip.Root>
      <Tooltip.Trigger asChild ref={attachTrigger}>{children}</Tooltip.Trigger>
      <Tooltip.Portal container={container}>
        <Tooltip.Content className="prescription-icon-hint" sideOffset={5} collisionPadding={8}>{label}</Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  </Tooltip.Provider>;
}
