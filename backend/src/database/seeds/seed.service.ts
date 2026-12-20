import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TempZone } from '../../common/enums/temp-zone.enum';
import { Truck } from '../../modules/trucks/entities/truck.entity';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(private readonly db: DataSource) {}

  async onApplicationBootstrap() {
    const base = { origin: 'Dhaka', destination: 'Chattogram' };
    await this.db.createQueryBuilder().insert().into(Truck).values([
      { ...base, code: 'TRK-A', tempZone: TempZone.FROZEN, capacity: 10, lat: 23.81, lng: 90.41 },
      { ...base, code: 'TRK-B', tempZone: TempZone.FROZEN, capacity: 10, lat: 23.46, lng: 91.18 },
      { ...base, code: 'TRK-C', tempZone: TempZone.CHILLED, capacity: 12, lat: 23.70, lng: 90.50 },
      { ...base, code: 'TRK-D', tempZone: TempZone.FROZEN, capacity: 8, lat: 23.01, lng: 91.40 },
    ]).orIgnore().execute();
  }
}
