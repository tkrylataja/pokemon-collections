const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface PokemonEntry {
  id: number;
  name: string;
  weight: number;
  height: number;
  base_experience: number;
  types: string[];
  spriteUrl: string;
}

export interface PokemonList {
  _id: string;
  name: string;
  deviceId: string;
  pokemon: PokemonEntry[];
  totalWeight: number;
  createdAt: string;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  getPokemon: (offset: number, limit: number) =>
    request<{ results: PokemonEntry[]; total: number }>(
      `/pokemon?offset=${offset}&limit=${limit}`,
    ),

  getPokemonNames: () =>
    request<{ id: number; name: string }[]>('/pokemon/names'),

  searchPokemon: (name: string) =>
    request<PokemonEntry>(`/pokemon/search?name=${encodeURIComponent(name)}`),

  getLists: (deviceId: string) =>
    request<PokemonList[]>(`/lists?deviceId=${encodeURIComponent(deviceId)}`),

  getList: (id: string) => request<PokemonList>(`/lists/${id}`),

  createList: (data: { name: string; deviceId: string; pokemon: PokemonEntry[] }) =>
    request<PokemonList>('/lists', { method: 'POST', body: JSON.stringify(data) }),

  deleteList: (id: string) => request<{ success: boolean }>(`/lists/${id}`, { method: 'DELETE' }),
};
