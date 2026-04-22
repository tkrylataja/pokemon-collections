import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, PokemonEntry } from '../api/client';
import { useDeviceId } from '../hooks/useDeviceId';
import PageGlow from '../components/PageGlow';
import Input from '../components/Input';
import Button from '../components/Button';
import Card from '../components/Card';

const LIMIT = 40;
const MAX_WEIGHT = 1300;

export default function CreatePage() {
  const navigate = useNavigate();
  const deviceId = useDeviceId();

  const [listName, setListName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Cache of full pokemon details (id → PokemonEntry)
  const detailsCache = useRef<Map<number, PokemonEntry>>(new Map());
  // Full list of names (for searching across all 1302)
  const allNamesRef = useRef<{ id: number; name: string }[]>([]);
  // Tracks the latest search query to avoid stale async results
  const latestSearchRef = useRef('');

  const [catalogue, setCatalogue] = useState<PokemonEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loadingCatalogue, setLoadingCatalogue] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  const [selected, setSelected] = useState<PokemonEntry[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Load the first 40 with details + all names in parallel
  useEffect(() => {
    const init = async () => {
      setLoadingCatalogue(true);
      try {
        const [firstBatch, allNames] = await Promise.all([
          api.getPokemon(0, LIMIT),
          api.getPokemonNames(),
        ]);

        // Save the first batch details to the cache
        firstBatch.results.forEach((p) => detailsCache.current.set(p.id, p));

        allNamesRef.current = allNames;
        setTotal(firstBatch.total);
        setOffset(LIMIT);
        setCatalogue(firstBatch.results);
      } finally {
        setLoadingCatalogue(false);
      }
    };
    init();
  }, []);

  // Load the next 40 with details
  const loadMore = async () => {
    setLoadingCatalogue(true);
    try {
      const data = await api.getPokemon(offset, LIMIT);
      data.results.forEach((p) => detailsCache.current.set(p.id, p));
      setOffset((prev) => prev + LIMIT);
      setCatalogue((prev) => [...prev, ...data.results]);
    } finally {
      setLoadingCatalogue(false);
    }
  };

  const handleSearch = async (val: string) => {
    setSearchQuery(val);
    latestSearchRef.current = val;
    if (!val.trim()) {
      // Restore the catalogue from the cache (preserved order)
      setCatalogue(Array.from(detailsCache.current.values()));
      return;
    }

    const q = val.trim().toLowerCase();
    const matched = allNamesRef.current.filter((p) => p.name.toLowerCase().includes(q));

    // Those already in the cache — show immediately
    const cached = matched
      .filter((p) => detailsCache.current.has(p.id))
      .map((p) => detailsCache.current.get(p.id)!);

    setCatalogue(cached);

    // Those not in the cache — fetch their details
    const missing = matched.filter((p) => !detailsCache.current.has(p.id));
    if (missing.length === 0) return;

    setSearchLoading(true);
    try {
      const details = await Promise.all(missing.map((p) => api.searchPokemon(p.name)));
      details.forEach((p) => detailsCache.current.set(p.id, p));

      // Update the catalogue only if the search is still current (race condition guard)
      if (latestSearchRef.current !== val) return;
      const allMatched = allNamesRef.current
        .filter((p) => p.name.toLowerCase().includes(val.trim().toLowerCase()))
        .map((p) => detailsCache.current.get(p.id))
        .filter(Boolean) as PokemonEntry[];
      setCatalogue(allMatched);
    } finally {
      setSearchLoading(false);
    }
  };

  const toggleSelect = (p: PokemonEntry) => {
    setSelected((prev) => {
      const exists = prev.find((x) => x.id === p.id);
      if (exists) return prev.filter((x) => x.id !== p.id);
      return [...prev, p];
    });
  };

  const totalWeight = selected.reduce((s, p) => s + p.weight, 0);
  const uniqueSpecies = new Set(selected.map((p) => p.name.toLowerCase())).size;

  const handleSave = async () => {
    if (uniqueSpecies < 3) {
      setError('Your list must contain at least 3 Pokémon of different species.');
      return;
    }
    if (totalWeight > MAX_WEIGHT) {
      setError(`Total weight exceeds the 1300 hg limit (current: ${totalWeight} hg).`);
      return;
    }
    if (!listName.trim()) {
      setError('Please enter a list name.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const created = await api.createList({ name: listName.trim(), deviceId, pokemon: selected });
      navigate(`/lists/${created._id}`);
    } catch (e: any) {
      setError(e.message || 'Failed to save list.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = JSON.parse(ev.target?.result as string);
        if (json.listName) setListName(json.listName);
        if (Array.isArray(json.pokemon)) setSelected(json.pokemon);
      } catch {
        setError('Invalid file format.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', position: 'relative', display: 'flex', flexDirection: 'column' }}>
      <PageGlow />
      <div style={{ position: 'relative', zIndex: 1, flex: 1, paddingBottom: '180px' }}>
        {/* Topbar */}
        <div style={{ padding: '24px 24px 0', display: 'flex', alignItems: 'center', marginBottom: '28px' }}>
          <Button variant="ghost" onClick={() => navigate('/')} style={{ fontSize: '14px', padding: '6px 0' }}>
            ← Back
          </Button>
          <span style={{ flex: 1, textAlign: 'center', fontSize: '16px', fontWeight: 500 }}>New List</span>
          <div style={{ width: '60px' }} />
        </div>

        <div style={{ padding: '0 24px' }}>
          {/* List name */}
          <div style={{ marginBottom: '28px' }}>
            <Input
              label="List Name"
              value={listName}
              onChange={(e) => setListName(e.target.value)}
              placeholder="e.g. Dream Team"
            />
          </div>

          {/* Toolbar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '28px', paddingBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
              <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--color-text-muted)' }}>Catalogue</span>
              <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>1302 pokémon</span>
            </div>
            <div style={{ width: '180px' }}>
              <Input
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search..."
                style={{ fontSize: '13px' }}
              />
            </div>
          </div>

          {/* Catalogue grid */}
          {loadingCatalogue && catalogue.length === 0 ? (
            <div style={{ color: 'var(--color-text-muted)', fontSize: '14px', padding: '40px 0', textAlign: 'center' }}>
              Loading pokémon...
            </div>
          ) : catalogue.length === 0 && searchQuery ? (
            <div style={{ color: 'var(--color-text-muted)', fontSize: '14px', padding: '40px 0', textAlign: 'center' }}>
              No pokémon found for "{searchQuery}"
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '8px' }}>
              {catalogue.map((p) => {
                const isSelected = !!selected.find((x) => x.id === p.id);
                return (
                  <CatalogueCard key={p.id} pokemon={p} selected={isSelected} onToggle={() => toggleSelect(p)} />
                );
              })}
            </div>
          )}

          {/* Load more — only when not searching */}
          {!searchQuery && offset < total && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
              <Button variant="outline" onClick={loadMore} disabled={loadingCatalogue}>
                {loadingCatalogue ? 'Loading...' : 'Load more'}
              </Button>
            </div>
          )}

          {/* Search loading indicator */}
          {searchLoading && (
            <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '12px', color: 'var(--color-text-dim)' }}>
              Fetching details...
            </div>
          )}
        </div>
      </div>

      {/* Sticky bottom panel */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: 'rgba(8,11,20,0.97)',
        borderTop: '0.5px solid var(--color-border-dim)',
        padding: '20px 24px 22px',
        zIndex: 10, display: 'flex', flexDirection: 'column', gap: '14px',
      }}>
        {/* Error row */}
        {error && (
          <div style={{
            background: 'var(--color-error-bg)', border: '1px solid var(--color-error-border)',
            borderRadius: '8px', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-error-text)', flexShrink: 0 }} />
            <span style={{ fontSize: '13px', color: 'var(--color-error-text)' }}>{error}</span>
          </div>
        )}

        {/* Selected chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--color-text-dim)', flexShrink: 0 }}>Selected</span>
          {selected.map((p) => (
            <span key={p.id} style={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              background: 'var(--color-accent-low)', border: '0.5px solid rgba(255,203,5,0.3)',
              borderRadius: '20px', padding: '4px 10px 4px 6px',
              fontSize: '12px', color: 'var(--color-text)',
            }}>
              {p.spriteUrl && <img src={p.spriteUrl} alt={p.name} style={{ width: '18px', height: '18px' }} />}
              {p.name}
              <button
                onClick={() => toggleSelect(p)}
                style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: '12px', padding: '0 0 0 2px', lineHeight: 1 }}
              >×</button>
            </span>
          ))}
        </div>

        {/* Stats + actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {/* Weight bar */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
              <span style={{ fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--color-text-dim)' }}>Weight</span>
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{totalWeight} hg / {MAX_WEIGHT} hg</span>
            </div>
            <div style={{ height: '3px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px' }}>
              <div style={{
                height: '100%', borderRadius: '2px',
                width: `${Math.min((totalWeight / MAX_WEIGHT) * 100, 100)}%`,
                background: totalWeight > MAX_WEIGHT ? 'var(--color-error-text)' : 'var(--color-accent)',
                transition: 'width 0.3s ease',
              }} />
            </div>
          </div>

          <div style={{ width: '1px', height: '36px', background: 'var(--color-border-dim)' }} />

          {/* Species */}
          <div style={{ textAlign: 'center', flexShrink: 0 }}>
            <div style={{ fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--color-text-dim)', marginBottom: '2px' }}>Species</div>
            <div style={{ fontSize: '16px', fontWeight: 500, color: uniqueSpecies >= 3 ? 'var(--color-accent)' : 'var(--color-text-muted)' }}>{uniqueSpecies}</div>
          </div>

          <div style={{ width: '1px', height: '36px', background: 'var(--color-border-dim)' }} />

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px', flexShrink: 0 }}>
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleUpload} style={{ display: 'none' }} />
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} style={{ fontSize: '13px', padding: '9px 16px' }}>
              ↑ Upload file
            </Button>
            <Button onClick={handleSave} disabled={saving} style={{ fontSize: '13px', padding: '9px 20px' }}>
              {saving ? 'Saving...' : 'Save List'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CatalogueCard({ pokemon, selected, onToggle }: { pokemon: PokemonEntry; selected: boolean; onToggle: () => void }) {
  const [hovered, setHovered] = useState(false);

  return (
    <Card
      onClick={onToggle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      showAccent={selected}
      accentWidth="100%"
      style={{
        position: 'relative', cursor: 'pointer',
        border: `0.5px solid ${selected ? 'rgba(255,203,5,0.45)' : hovered ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.08)'}`,
        transform: hovered ? 'translateY(-1px)' : 'none',
        transition: 'all 0.15s ease',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', padding: '8px 6px 10px', position: 'relative' }}>
        {/* Checkmark — inside the card, does not overflow */}
        {selected && (
          <div style={{
            position: 'absolute', top: '6px', right: '6px',
            width: '14px', height: '14px', borderRadius: '50%',
            background: 'var(--color-accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '8px', color: '#080b14', fontWeight: 700,
          }}>✓</div>
        )}
        <div style={{
          width: '60px', height: '60px', borderRadius: '8px',
          background: 'rgba(255,255,255,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {pokemon.spriteUrl ? (
            <img src={pokemon.spriteUrl} alt={pokemon.name} style={{ width: '52px', height: '52px' }} />
          ) : (
            <span style={{ fontSize: '24px', opacity: 0.3 }}>?</span>
          )}
        </div>
        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', textAlign: 'center', wordBreak: 'break-word' }}>{pokemon.name}</span>
        <span style={{ fontSize: '11px', color: 'var(--color-text-dim)' }}>{pokemon.weight} hg</span>
      </div>
    </Card>
  );
}
