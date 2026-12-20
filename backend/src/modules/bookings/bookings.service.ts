import { BadRequestException, ConflictException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { createHash } from 'crypto';
import { DataSource } from 'typeorm';
import { AuditLog } from '../audit/entities/audit-log.entity';
import { Truck } from '../trucks/entities/truck.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { Allocation } from './entities/allocation.entity';
import { IdempotencyKey } from './entities/idempotency-key.entity';
import { Shipment } from './entities/shipment.entity';

@Injectable()
export class BookingsService {
  constructor(private db: DataSource) { }

  book(key: string | undefined, dto: CreateBookingDto) {
    if (!key) throw new BadRequestException('Idempotency-Key header is required');
    const { customer, tempZone, pallets, origin, destination } = dto;
    const requestHash = createHash('sha256')
      .update(JSON.stringify([customer, tempZone, pallets, origin, destination])).digest('hex');

    return this.db.transaction(async (tx) => {
      // A concurrent duplicate blocks on this insert until the first transaction ends.
      const claim = await tx.createQueryBuilder().insert().into(IdempotencyKey)
        .values({ key, requestHash }).orIgnore().returning('key').execute();
      if (claim.raw.length === 0) {
        const saved = await tx.findOneByOrFail(IdempotencyKey, { key });
        if (saved.requestHash !== requestHash)
          throw new UnprocessableEntityException('Idempotency-Key reused with a different request');
        return saved.response!;
      }

      // Row locks, always taken in id order, so bookings cannot oversell or deadlock each other.
      const trucks = await tx.find(Truck, {
        where: { tempZone, origin, destination, status: 'ACTIVE' },
        order: { id: 'ASC' },
        lock: { mode: 'pessimistic_write' },
      });
      const free = (t: Truck) => t.capacity - t.usedSlots;
      if (trucks.reduce((sum, t) => sum + free(t), 0) < pallets)
        throw new ConflictException('Not enough capacity, nothing was booked'); // rolls back everything

      const shipment = await tx.save(Shipment, tx.create(Shipment, dto));
      let remaining = pallets;
      const allocations: { truckCode: string; pallets: number }[] = [];
      for (const truck of [...trucks].sort((a, b) => free(b) - free(a))) {
        const n = Math.min(free(truck), remaining);
        if (n <= 0) continue;
        truck.usedSlots += n;
        await tx.save(truck);
        await tx.save(Allocation, { shipmentId: shipment.id, truckId: truck.id, pallets: n });
        allocations.push({ truckCode: truck.code, pallets: n });
        remaining -= n;
        if (remaining === 0) break;
      }

      const response = { shipmentId: shipment.id, allocations };
      await tx.update(IdempotencyKey, { key }, { response });
      await tx.save(AuditLog, { action: 'BOOKED', actor: customer, details: response });
      return response;
    });
  }

  async get(id: string) {
    const shipment = await this.db.manager.findOneBy(Shipment, { id });
    if (!shipment) throw new NotFoundException();
    const allocations = await this.db.manager.findBy(Allocation, { shipmentId: id, active: true });
    return { ...shipment, allocations };
  }
}
