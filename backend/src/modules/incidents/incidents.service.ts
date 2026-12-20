import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AuditLog } from '../audit/entities/audit-log.entity';
import { Truck } from '../trucks/entities/truck.entity';
import { CreateAlertDto } from './dto/create-alert.dto';
import { Incident } from './entities/incident.entity';
import { RescuePlan } from '../rescue/entities/rescue-plan.entity';

@Injectable()
export class IncidentsService {
  constructor(private db: DataSource) { }

  report(dto: CreateAlertDto) {
    return this.db.transaction(async (tx) => {
      // Locking the truck serializes retried and simultaneous alerts for it.
      const truck = await tx.findOne(Truck, { where: { code: dto.truckCode }, lock: { mode: 'pessimistic_write' } });
      if (!truck) throw new NotFoundException('Unknown truck');
      const seen = await tx.findOneBy(Incident, { eventId: dto.eventId });
      if (seen) return seen;
      const open = await tx.findOneBy(Incident, { truckId: truck.id, status: 'OPEN' });
      if (open) return open;

      truck.status = 'FAILED';
      await tx.save(truck);
      const incident = await tx.save(Incident, tx.create(Incident, { eventId: dto.eventId, truckId: truck.id, type: dto.type }));
      await tx.save(AuditLog, { action: 'INCIDENT_OPENED', actor: 'iot', details: { incidentId: incident.id, ...dto } });
      return incident;
    });
  }

  findAll() {
    return this.db.manager.find(Incident, { order: { createdAt: 'DESC' } });
  }
  findByIncident(incidentId: string) {
    return this.db.manager.find(RescuePlan, {
      where: { incidentId },
      order: { createdAt: 'DESC' },
    });
  }
}
