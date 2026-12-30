import * as React from 'react'
import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { cn } from '../../lib/utils'

export const TooltipProvider = TooltipPrimitive.Provider

export const Tooltip: React.FC<{
  content: React.ReactNode
  children: React.ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
}> = ({ content, children, side = 'bottom' }) => (
  <TooltipPrimitive.Root delayDuration={250}>
    <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        side={side}
        sideOffset={6}
        className={cn(
          'z-[250] rounded-lg bg-[var(--btn-primary-bg)] px-2.5 py-1.5 text-[11.5px] font-medium text-[var(--btn-primary-fg)] shadow-lg select-none'
        )}
      >
        {content}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  </TooltipPrimitive.Root>
)
