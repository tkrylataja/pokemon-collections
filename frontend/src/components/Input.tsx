import { InputHTMLAttributes, useState } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export default function Input({ label, style, ...rest }: InputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
      {label && (
        <span style={{
          fontSize: '10px',
          letterSpacing: '2px',
          textTransform: 'uppercase',
          color: 'var(--color-text-dim)',
        }}>
          {label}
        </span>
      )}
      <div style={{ position: 'relative', width: '100%' }}>
        {/* Left accent bar */}
        <div style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: '5px',
          background: 'var(--color-accent)',
          borderRadius: '7px 0 0 7px',
          pointerEvents: 'none',
        }} />
        <input
          onFocus={(e) => { setFocused(true); rest.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); rest.onBlur?.(e); }}
          style={{
            width: '100%',
            background: focused ? 'var(--color-accent-mid)' : 'transparent',
            border: `0.5px solid ${focused ? 'rgba(255,203,5,0.6)' : 'var(--color-border)'}`,
            borderRadius: '7px',
            color: focused ? 'var(--color-text)' : 'var(--color-text-muted)',
            padding: '13px 16px 13px 16px',
            fontFamily: 'var(--font-sans)',
            fontSize: '14px',
            outline: 'none',
            transition: 'background 0.15s ease, border-color 0.15s ease, color 0.15s ease',
            ...style,
          }}
          {...rest}
        />
      </div>
    </div>
  );
}
