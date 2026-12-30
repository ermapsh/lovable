import * as React from 'react'
import { cn } from '../../lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'publish' | 'icon' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  active?: boolean
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = 'secondary', size = 'md', active, asChild = false, type = 'button', children, ...props },
    ref
  ) => {
    const variantClass =
      variant === 'primary'
        ? 'btn btn-primary'
        : variant === 'publish'
          ? 'btn btn-publish'
          : variant === 'ghost'
            ? 'btn btn-ghost'
            : variant === 'icon'
              ? cn('btn-icon', active && 'active')
              : variant === 'danger'
                ? 'btn bg-red-600 text-white hover:bg-red-700'
                : 'btn btn-secondary'
    const sizeClass =
      variant === 'icon' ? '' : size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : ''

    const mergedClassName = cn(variantClass, sizeClass, className)

    if (asChild && React.isValidElement<{ className?: string }>(children)) {
      return React.cloneElement(children, {
        ...props,
        className: cn(mergedClassName, children.props.className),
      } as React.HTMLAttributes<HTMLElement>)
    }

    return (
      <button ref={ref} type={type} className={mergedClassName} {...props}>
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'
