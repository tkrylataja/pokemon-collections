import { ButtonHTMLAttributes, useState } from 'react';

type Variant = 'accent' | 'outline' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const baseStyles: Record<Variant, React.CSSProperties> = {
  accent: {
    background: 'var(--color-accent)',
    color: '#080b14',
    border: 'none',
    boxShadow: 'var(--glow-accent)',
    fontWeight: 500,
  },
  outline: {
    background: 'transparent',
    color: 'var(--color-text-muted)',
    border: '0.5px solid var(--color-border)',
  },
  ghost: {
    background: 'none',
    color: 'var(--color-text-muted)',
    border: 'none',
  },
};

const hoverStyles: Record<Variant, React.CSSProperties> = {
  accent: {
    background: 'rgba(255, 203, 5, 0.82)',
  },
  outline: {
    background: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'var(--color-border)',
    color: 'var(--color-text)',
  },
  ghost: {
    background: 'rgba(255, 255, 255, 0.05)',
    color: 'var(--color-text)',
  },
};

export default function Button({
  variant = 'accent',
  children,
  style,
  disabled,
  onMouseEnter,
  onMouseLeave,
  ...rest
}: ButtonProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      disabled={disabled}
      onMouseEnter={(e) => { setHovered(true); onMouseEnter?.(e); }}
      onMouseLeave={(e) => { setHovered(false); onMouseLeave?.(e); }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        borderRadius: 'var(--radius-md)',
        padding: '10px 20px',
        fontFamily: 'var(--font-sans)',
        fontSize: '14px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        transition: 'background 0.18s ease, color 0.18s ease, border-color 0.18s ease',
        whiteSpace: 'nowrap',
        ...baseStyles[variant],
        ...(hovered && !disabled ? hoverStyles[variant] : {}),
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
