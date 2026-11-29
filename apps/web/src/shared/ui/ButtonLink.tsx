import type { AnchorHTMLAttributes, ReactNode } from 'react'

import { buttonClassName, type ButtonVariant } from './buttonStyles'
import './Button.css'

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: ButtonVariant
  children: ReactNode
}

export function ButtonLink({
  variant = 'primary',
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <a className={buttonClassName(variant, className)} {...props}>
      {children}
    </a>
  )
}
