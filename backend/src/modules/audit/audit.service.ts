import { Injectable, forwardRef, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { TrucksService } from '../trucks/trucks.service';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly repo: Repository<AuditLog>,

    @Inject(forwardRef(() => TrucksService))
    private readonly trucksService: TrucksService,
  ) { }

  async findAll() {
    const logs = await this.repo.find({
      order: { id: 'DESC' },
      take: 100,
    });

    const truckIds = logs.flatMap((log) =>
      (log.details as any)?.moves?.flatMap((move: any) => [
        move.fromTruckId,
        move.toTruckId,
      ]) ?? [],
    ).filter(Boolean);

    const trucks = await this.trucksService.findByIds([
      ...new Set(truckIds),
    ]);

    const truckMap = new Map(
      trucks.map((truck) => [truck.id, truck]),
    );

    return logs.map((log) => {
      const details = log.details as any;

      if (!details?.moves?.length) {
        return log;
      }

      return {
        ...log,
        details: {
          ...details,
          moves: details.moves.map((move: any) => ({
            ...move,
            fromTruck: truckMap.get(move.fromTruckId) ?? null,
            toTruck: truckMap.get(move.toTruckId) ?? null,
          })),
        },
      };
    });
  }
}