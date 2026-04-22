import { Controller, Get, Post, Delete, Param, Body, Query } from '@nestjs/common';
import { ListsService } from './lists.service';
import { CreateListDto } from './create-list.dto';

@Controller('lists')
export class ListsController {
  constructor(private readonly listsService: ListsService) {}

  @Get()
  findAll(@Query('deviceId') deviceId: string) {
    return this.listsService.findAll(deviceId || '');
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.listsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateListDto) {
    return this.listsService.create(dto);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    await this.listsService.delete(id);
    return { success: true };
  }
}
