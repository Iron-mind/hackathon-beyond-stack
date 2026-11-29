export type ButtonVariant = 'primary' | 'secondary' | 'ghost'

export function buttonClassName(variant: ButtonVariant = 'primary', className?: string): string {
  return ['btn', `btn--${variant}`, className].filter(Boolean).join(' ')
}
