const TYPE_COLORS: Record<string, string> = {
  fire: 'var(--type-fire)',
  water: 'var(--type-water)',
  grass: 'var(--type-grass)',
  electric: 'var(--type-electric)',
  poison: 'var(--type-poison)',
  ghost: 'var(--type-ghost)',
  rock: 'var(--type-rock)',
  ground: 'var(--type-ground)',
  normal: 'var(--type-normal)',
  fighting: 'var(--type-fighting)',
  flying: 'var(--type-flying)',
  psychic: 'var(--type-psychic)',
  bug: 'var(--type-bug)',
  dark: 'var(--type-dark)',
  steel: 'var(--type-steel)',
  ice: 'var(--type-ice)',
  dragon: 'var(--type-dragon)',
  fairy: 'var(--type-fairy)',
};

export default function TypeBadge({ type }: { type: string }) {
  const color = TYPE_COLORS[type] || 'rgba(160,160,160,0.8)';
  return (
    <span
      style={{
        fontSize: '9px',
        letterSpacing: '1px',
        textTransform: 'uppercase',
        padding: '2px 7px',
        borderRadius: '20px',
        border: `1px solid ${color}`,
        color,
        display: 'inline-block',
      }}
    >
      {type}
    </span>
  );
}
