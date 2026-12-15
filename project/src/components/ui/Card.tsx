import type { HTMLAttributes } from 'react'

type CardProps = HTMLAttributes<HTMLDivElement>

export function Card({ children, className = '', ...props }: CardProps) {
  return (
    <div
      className={`rounded-3xl border border-line bg-surface shadow-card ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
