import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { List, ListDocument } from './list.schema';
import { CreateListDto } from './create-list.dto';

@Injectable()
export class ListsService {
  constructor(@InjectModel(List.name) private listModel: Model<ListDocument>) {}

  async findAll(deviceId: string): Promise<List[]> {
    return this.listModel.find({ deviceId }).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<List> {
    const list = await this.listModel.findById(id).exec();
    if (!list) throw new NotFoundException('List not found');
    return list;
  }

  async create(dto: CreateListDto): Promise<List> {
    this.validate(dto);

    const totalWeight = dto.pokemon.reduce((sum, p) => sum + p.weight, 0);

    const created = new this.listModel({
      name: dto.name,
      deviceId: dto.deviceId,
      pokemon: dto.pokemon,
      totalWeight,
    });

    return created.save();
  }

  async delete(id: string): Promise<void> {
    const result = await this.listModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('List not found');
  }

  private validate(dto: CreateListDto): void {
    const uniqueSpecies = new Set(dto.pokemon.map((p) => p.name.toLowerCase()));
    if (uniqueSpecies.size < 3) {
      throw new BadRequestException(
        'Your list must contain at least 3 Pokémon of different species.',
      );
    }

    const totalWeight = dto.pokemon.reduce((sum, p) => sum + p.weight, 0);
    if (totalWeight > 1300) {
      throw new BadRequestException(
        `Total weight exceeds the 1300 hg limit (current: ${totalWeight} hg).`,
      );
    }
  }
}
