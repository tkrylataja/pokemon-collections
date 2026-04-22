import { HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  accentWidth?: string
  showAccent?: boolean
}

export default function Card({
  children,
  style,
  accentWidth = '40%',
  showAccent = true,
  ...rest
}: CardProps) {
  return (
    <div
      style={{
        background: 'transparent',
        border: '0.5px solid var(--color-border-dim)',
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
        ...style,
      }}
      {...rest}
    >
      {showAccent && (
        <div
          style={{
            height: '3px',
            background: 'var(--color-accent)',
            width: accentWidth,
            opacity: 0.85,
          }}
        />
      )}
      {children}
    </div>
  )
}
