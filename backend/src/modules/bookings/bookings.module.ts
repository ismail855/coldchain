import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Allocation } from './entities/allocation.entity';
import { IdempotencyKey } from './entities/idempotency-key.entity';
import { Shipment } from './entities/shipment.entity';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

@Module({
  imports: [TypeOrmModule.forFeature([Shipment, Allocation, IdempotencyKey])],
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}
