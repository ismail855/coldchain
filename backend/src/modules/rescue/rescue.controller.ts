import { Body, Controller, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DecidePlanDto } from './dto/decide-plan.dto';
import { RescueService } from './rescue.service';

@ApiTags('rescue')
@Controller()
export class RescueController {
  constructor(private readonly service: RescueService) {}

  @Post('incidents/:id/plans')
  propose(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.propose(id);
  }

  @Post('plans/:id/approve')
  @HttpCode(200)
  approve(@Param('id', ParseUUIDPipe) id: string, @Body() dto: DecidePlanDto) {
    return this.service.approve(id, dto.dispatcher);
  }

  @Post('plans/:id/reject')
  @HttpCode(200)
  reject(@Param('id', ParseUUIDPipe) id: string, @Body() dto: DecidePlanDto) {
    return this.service.reject(id, dto.dispatcher);
  }
}
