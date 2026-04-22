import { IsArray, IsString, ValidateNested, IsNumber, ArrayMinSize, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class PokemonEntryDto {
  @IsNumber() id: number;
  @IsString() name: string;
  @IsNumber() weight: number;
  @IsNumber() height: number;
  @IsNumber() base_experience: number;
  @IsArray() @IsString({ each: true }) types: string[];
  @IsOptional() @IsString() spriteUrl?: string;
}

export class CreateListDto {
  @IsString() name: string;
  @IsString() deviceId: string;
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PokemonEntryDto)
  pokemon: PokemonEntryDto[];
}
