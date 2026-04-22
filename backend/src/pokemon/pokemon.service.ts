import { Injectable, NotFoundException } from '@nestjs/common';

export interface PokemonSummary {
  id: number;
  name: string;
  weight: number;
  height: number;
  base_experience: number;
  types: string[];
  spriteUrl: string;
}

@Injectable()
export class PokemonService {
  private readonly baseUrl = 'https://pokeapi.co/api/v2';

  async getPaginated(offset: number, limit: number): Promise<{ results: PokemonSummary[]; total: number }> {
    const listRes = await fetch(`${this.baseUrl}/pokemon?offset=${offset}&limit=${limit}`);
    if (!listRes.ok) throw new Error('PokeAPI list request failed');
    const listData = await listRes.json();

    const details: PokemonSummary[] = await Promise.all(
      listData.results.map((p: { url: string }) => this.fetchDetail(p.url)),
    );

    return { results: details, total: listData.count };
  }

  async getAllNames(): Promise<{ id: number; name: string }[]> {
    const res = await fetch(`${this.baseUrl}/pokemon?limit=100000`);
    if (!res.ok) throw new Error('PokeAPI names request failed');
    const data = await res.json();
    return data.results.map((p: { name: string; url: string }) => ({
      name: p.name,
      id: Number(p.url.split('/').filter(Boolean).pop()),
    }));
  }

  async searchByName(name: string): Promise<PokemonSummary> {
    const res = await fetch(`${this.baseUrl}/pokemon/${name.toLowerCase().trim()}`);
    if (!res.ok) throw new NotFoundException(`Pokémon "${name}" not found`);
    return this.parseDetail(await res.json());
  }

  private async fetchDetail(url: string): Promise<PokemonSummary> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch ${url}`);
    return this.parseDetail(await res.json());
  }

  private parseDetail(data: any): PokemonSummary {
    return {
      id: data.id,
      name: data.name,
      weight: data.weight,
      height: data.height,
      base_experience: data.base_experience,
      types: data.types.map((t: any) => t.type.name),
      spriteUrl: data.sprites?.front_default ?? null,
    };
  }
}
