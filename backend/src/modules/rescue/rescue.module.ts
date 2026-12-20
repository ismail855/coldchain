import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RescuePlan } from './entities/rescue-plan.entity';
import { RescueController } from './rescue.controller';
import { RescueService } from './rescue.service';

@Module({
  imports: [TypeOrmModule.forFeature([RescuePlan])],
  controllers: [RescueController],
  providers: [RescueService],
})
export class RescueModule {}
