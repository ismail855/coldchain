import { Body, Controller, Get, Post, ParseUUIDPipe, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateAlertDto } from './dto/create-alert.dto';
import { IncidentsService } from './incidents.service';

@ApiTags('incidents')
@Controller()
export class IncidentsController {
  constructor(private readonly service: IncidentsService) { }

  @Post('telemetry/alerts')
  report(@Body() dto: CreateAlertDto) {
    return this.service.report(dto);
  }

  @Get('incidents')
  findAll() {
    return this.service.findAll();
  }

  @Get('incidents/:id/plans')
  findByIncident(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findByIncident(id);
  }
}
