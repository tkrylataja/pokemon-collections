import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, PokemonList } from '../api/client';
import { useDeviceId } from '../hooks/useDeviceId';
import PageGlow from '../components/PageGlow';
import Button from '../components/Button';
import Card from '../components/Card';

export default function HomePage() {
  const navigate = useNavigate();
  const deviceId = useDeviceId();
  const [lists, setLists] = useState<PokemonList[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getLists(deviceId).then(setLists).finally(() => setLoading(false));
  }, [deviceId]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', position: 'relative', overflow: 'hidden' }}>
      <PageGlow />
      <div style={{ position: 'relative', zIndex: 1, padding: '28px 24px' }}>
        {/* Navbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '36px' }}>
          <div>
            <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--color-accent)', opacity: 0.7, marginBottom: '4px' }}>
              Your Pokédex
            </div>
            <div style={{ fontSize: '26px', fontWeight: 500, color: 'var(--color-text)' }}>
              Pokémon <span style={{ color: 'var(--color-accent)' }}>Collections</span>
            </div>
          </div>
          <Button onClick={() => navigate('/create')}>
            Create New List
          </Button>
        </div>

        {/* Grid */}
        {loading ? (
          <div style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>Loading...</div>
        ) : lists.length === 0 ? (
          <EmptyState onCreate={() => navigate('/create')} />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '14px' }}>
            {lists.map((list) => (
              <CollectionCard key={list._id} list={list} onClick={() => navigate(`/lists/${list._id}`)} />
            ))}
            <NewCollectionCard onClick={() => navigate('/create')} />
          </div>
        )}
      </div>
    </div>
  );
}

function CollectionCard({ list, onClick }: { list: PokemonList; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  const previewed = list.pokemon.slice(0, 3);
  const extra = list.pokemon.length - previewed.length;

  return (
    <Card
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        border: `0.5px solid ${hovered ? 'rgba(255,203,5,0.45)' : 'var(--color-border-dim)'}`,
        cursor: 'pointer',
        transform: hovered ? 'translateY(-3px)' : 'none',
        transition: 'all 0.2s ease',
      }}
    >
      <div style={{ padding: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
          <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--color-text)' }}>{list.name}</span>
          <span style={{ color: hovered ? 'var(--color-accent)' : 'var(--color-text-muted)', transition: 'color 0.2s', fontSize: '16px' }}>↗</span>
        </div>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '16px' }}>
          {previewed.map((p) => (
            <div key={p.id} style={{
              width: '44px', height: '44px', borderRadius: '12px',
              background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {p.spriteUrl && <img src={p.spriteUrl} alt={p.name} style={{ width: '36px', height: '36px' }} />}
            </div>
          ))}
          {extra > 0 && <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>+{extra}</span>}
        </div>
        <div style={{ borderTop: '0.5px solid var(--color-border-dim)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '18px', fontWeight: 500, color: 'var(--color-accent)' }}>{list.totalWeight} hg</span>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{list.pokemon.length} Pokémon</span>
        </div>
      </div>
    </Card>
  );
}

function NewCollectionCard({ onClick }: { onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        border: `1px dashed ${hovered ? 'rgba(255,203,5,0.45)' : 'var(--color-border)'}`,
        borderRadius: 'var(--radius-xl)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '40px 18px', cursor: 'pointer', minHeight: '160px',
        transition: 'all 0.2s ease',
      }}
    >
      <div style={{
        width: '36px', height: '36px', borderRadius: '50%',
        border: `1px dashed ${hovered ? 'rgba(255,203,5,0.6)' : 'var(--color-border)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '20px', color: 'var(--color-text-muted)', marginBottom: '10px',
      }}>+</div>
      <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>New collection</span>
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div style={{
      border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-xl)',
      padding: '80px 40px', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '16px',
    }}>
      <div style={{ fontSize: '48px', opacity: 0.3 }}>⚡</div>
      <div style={{ fontSize: '18px', fontWeight: 500, color: 'var(--color-text)' }}>No collections yet</div>
      <div style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>Create your first Pokémon collection to get started</div>
      <Button onClick={onCreate} style={{ marginTop: '8px' }}>
        Create New List
      </Button>
    </div>
  );
}
