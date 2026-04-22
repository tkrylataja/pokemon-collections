import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ListDocument = List & Document;

class PokemonEntry {
  @Prop({ required: true }) id: number;
  @Prop({ required: true }) name: string;
  @Prop({ required: true }) weight: number;
  @Prop({ required: true }) height: number;
  @Prop({ required: true }) base_experience: number;
  @Prop({ type: [String], required: true }) types: string[];
  @Prop() spriteUrl: string;
}

@Schema({ timestamps: { createdAt: 'createdAt', updatedAt: false } })
export class List {
  @Prop({ required: true }) name: string;
  @Prop({ required: true }) deviceId: string;
  @Prop({ type: [Object], required: true }) pokemon: PokemonEntry[];
  @Prop({ required: true }) totalWeight: number;
}

export const ListSchema = SchemaFactory.createForClass(List);
