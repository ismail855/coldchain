import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Truck } from './entities/truck.entity';

@Injectable()
export class TrucksService {
  constructor(@InjectRepository(Truck) private readonly truckRepository: Repository<Truck>) { }

  findAll() {
    return this.truckRepository.find({ order: { code: 'ASC' } });
  }
  async findByIds(ids: string[]) {
    if (!ids.length) return [];

    return this.truckRepository.find({
      where: { id: In(ids) },
    });
  }

  async restartTruck(truckId: string) {
    const truck = await this.truckRepository.findOne({
      where: { id: truckId },
    });

    if (!truck) {
      throw new NotFoundException('Truck not found');
    }

    if (truck.status !== 'FAILED') {
      throw new BadRequestException('Only failed trucks can be restarted');
    }

    truck.status = 'ACTIVE';
    truck.usedSlots = 0;

    return this.truckRepository.save(truck);
  }
}
