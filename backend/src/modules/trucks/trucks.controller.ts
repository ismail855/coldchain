import { Controller, Get, Patch, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TrucksService } from './trucks.service';

@ApiTags('trucks')
@Controller('trucks')
export class TrucksController {
  constructor(private readonly service: TrucksService) { }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Patch(':id/restart')
  restartTruck(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.restartTruck(id);
  }
}
