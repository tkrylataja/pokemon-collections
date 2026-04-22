import { Controller, Get, Query, NotFoundException } from '@nestjs/common';
import { PokemonService } from './pokemon.service';

@Controller('pokemon')
export class PokemonController {
  constructor(private readonly pokemonService: PokemonService) {}

  @Get('names')
  getAllNames() {
    return this.pokemonService.getAllNames();
  }

  @Get()
  async getPaginated(
    @Query('offset') offset = '0',
    @Query('limit') limit = '20',
  ) {
    return this.pokemonService.getPaginated(Number(offset), Number(limit));
  }

  @Get('search')
  async search(@Query('name') name: string) {
    if (!name) throw new NotFoundException('name query param is required');
    return this.pokemonService.searchByName(name);
  }
}
