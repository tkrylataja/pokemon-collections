import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, PokemonEntry, PokemonList } from '../api/client';
import PageGlow from '../components/PageGlow';
import TypeBadge from '../components/TypeBadge';
import Button from '../components/Button';
import Card from '../components/Card';

export default function ListDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [list, setList] = useState<PokemonList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.getList(id).then(setList).catch(() => setError('List not found')).finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!id || !window.confirm('Delete this list?')) return;
    setDeleting(true);
    try {
      await api.deleteList(id);
      navigate('/');
    } catch {
      setDeleting(false);
    }
  };

  const handleDownload = () => {
    if (!list) return;
    const payload = { listName: list.name, pokemon: list.pokemon };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${list.name.replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <PageShell><div style={{ color: 'var(--color-text-muted)', padding: '40px 24px' }}>Loading...</div></PageShell>;
  if (error || !list) return <PageShell><div style={{ color: 'var(--color-error-text)', padding: '40px 24px' }}>{error || 'Not found'}</div></PageShell>;

  const createdDate = new Date(list.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <PageShell>
      {/* Topbar */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '28px' }}>
        <Button variant="ghost" onClick={() => navigate('/')} style={{ fontSize: '14px', padding: '6px 0' }}>
          ← Back
        </Button>
        <span style={{ flex: 1, textAlign: 'center', fontSize: '16px', fontWeight: 500 }}>{list.name}</span>
        <div style={{ width: '60px' }} />
      </div>

      {/* Meta strip */}
      <div style={{
        border: '0.5px solid var(--color-border-dim)', borderRadius: 'var(--radius-lg)',
        display: 'flex', alignItems: 'center', marginBottom: '24px', overflow: 'hidden',
      }}>
        <MetaItem label="Pokémon" value={String(list.pokemon.length)} />
        <div style={{ width: '1px', alignSelf: 'stretch', background: 'var(--color-border-dim)' }} />
        <MetaItem label="Total weight" value={`${list.totalWeight} hg`} accent />
        <div style={{ width: '1px', alignSelf: 'stretch', background: 'var(--color-border-dim)' }} />
        <MetaItem label="Created" value={createdDate} />
      </div>

      {/* Action row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--color-text-muted)' }}>
          Pokémon in this list
        </span>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button variant="outline" onClick={handleDelete} disabled={deleting} style={{ fontSize: '13px', padding: '9px 16px' }}>
            {deleting ? 'Deleting...' : '🗑 Delete list'}
          </Button>
          <Button onClick={handleDownload} style={{ fontSize: '13px', padding: '9px 18px' }}>
            ↓ Download
          </Button>
        </div>
      </div>

      {/* Pokémon grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px' }}>
        {list.pokemon.map((p) => <PokemonCard key={p.id} pokemon={p} />)}
      </div>
    </PageShell>
  );
}

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', position: 'relative', overflow: 'hidden' }}>
      <PageGlow />
      <div style={{ position: 'relative', zIndex: 1, padding: '24px' }}>{children}</div>
    </div>
  );
}

function MetaItem({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div style={{ flex: 1, padding: '16px', textAlign: 'center' }}>
      <div style={{ fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--color-text-dim)', marginBottom: '4px' }}>{label}</div>
      <div style={{ fontSize: '16px', fontWeight: 500, color: accent ? 'var(--color-accent)' : 'var(--color-text)' }}>{value}</div>
    </div>
  );
}

function PokemonCard({ pokemon }: { pokemon: PokemonEntry }) {
  const idFormatted = `#${String(pokemon.id).padStart(3, '0')}`;
  return (
    <Card>
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
        <div style={{
          width: '72px', height: '72px', borderRadius: '12px',
          background: 'rgba(255,255,255,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {pokemon.spriteUrl ? (
            <img src={pokemon.spriteUrl} alt={pokemon.name} style={{ width: '60px', height: '60px' }} />
          ) : (
            <span style={{ fontSize: '28px', opacity: 0.3 }}>?</span>
          )}
        </div>
        <div style={{ fontSize: '14px', fontWeight: 500, textAlign: 'center' }}>{pokemon.name}</div>
        <div style={{ fontSize: '11px', color: 'var(--color-text-dim)' }}>{idFormatted}</div>
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {pokemon.types.map((t) => <TypeBadge key={t} type={t} />)}
        </div>
      </div>
      <div style={{ borderTop: '0.5px solid var(--color-border-dim)', padding: '10px 16px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px' }}>
        <Stat label="Weight" value={`${pokemon.weight}`} accent />
        <Stat label="Height" value={`${pokemon.height}`} />
        <Stat label="Exp" value={`${pokemon.base_experience}`} />
      </div>
    </Card>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '9px', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--color-text-dim)', marginBottom: '2px' }}>{label}</div>
      <div style={{ fontSize: '13px', fontWeight: 500, color: accent ? 'var(--color-accent)' : 'var(--color-text-muted)' }}>{value}</div>
    </div>
  );
}
