import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PokemonModule } from './pokemon/pokemon.module';
import { ListsModule } from './lists/lists.module';

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/pokemon-collections',
    ),
    PokemonModule,
    ListsModule,
  ],
})
export class AppModule {}
