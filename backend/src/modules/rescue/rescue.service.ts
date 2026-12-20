import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { AuditLog } from '../audit/entities/audit-log.entity';
import { Truck } from '../trucks/entities/truck.entity';
import { Allocation } from '../bookings/entities/allocation.entity';
import { Incident } from '../incidents/entities/incident.entity';
import { RescuePlan } from './entities/rescue-plan.entity';
import { Move } from './interfaces/move.interface';

@Injectable()
export class RescueService {
  constructor(private db: DataSource) {}

  /** Deterministic planner: proposes moves only, never changes capacity. */
  async propose(incidentId: string) {
    const m = this.db.manager;
    const incident = await m.findOneBy(Incident, { id: incidentId, status: 'OPEN' });
    if (!incident) throw new NotFoundException('No open incident with this id');
    const failed = await m.findOneByOrFail(Truck, { id: incident.truckId });
    const stranded = await m.findBy(Allocation, { truckId: failed.id, active: true });
    const distance = (t: Truck) => Math.hypot(t.lat - failed.lat, t.lng - failed.lng);
    const targets = (await m.findBy(Truck, { tempZone: failed.tempZone, destination: failed.destination, status: 'ACTIVE' }))
      .sort((a, b) => distance(a) - distance(b));

    const moves: Move[] = [];
    const unplaced: string[] = [];
    // Largest first. Each stranded allocation moves completely or not at all.
    for (const a of stranded.sort((x, y) => y.pallets - x.pallets)) {
      if (targets.reduce((s, t) => s + t.capacity - t.usedSlots, 0) < a.pallets) { unplaced.push(a.shipmentId); continue; }
      let remaining = a.pallets;
      for (const t of targets) {
        const n = Math.min(t.capacity - t.usedSlots, remaining);
        if (n <= 0) continue;
        t.usedSlots += n; // in memory only
        moves.push({ allocationId: a.id, shipmentId: a.shipmentId, fromTruckId: failed.id, toTruckId: t.id, pallets: n });
        remaining -= n;
        if (remaining === 0) break;
      }
    }
    return m.save(RescuePlan, m.create(RescuePlan, { incidentId, moves, unplaced }));
  }

  approve(planId: string, dispatcher: string) {
    return this.db.transaction(async (tx) => {
      const found = await tx.findOneBy(RescuePlan, { id: planId });
      if (!found) throw new NotFoundException();
      // All decisions on one incident queue here; only the first sees it OPEN.
      const incident = await tx.findOneOrFail(Incident, { where: { id: found.incidentId }, lock: { mode: 'pessimistic_write' } });
      const plan = await tx.findOneByOrFail(RescuePlan, { id: planId });
      if (incident.status !== 'OPEN' || plan.status !== 'PROPOSED')
        throw new ConflictException('This incident or plan was already decided');
      if (plan.moves.length === 0) throw new ConflictException('Plan has no moves');

      const trucks = await tx.find(Truck, {
        where: { id: In(plan.moves.map((x) => x.toTruckId)) },
        order: { id: 'ASC' },
        lock: { mode: 'pessimistic_write' },
      });
      const failed = await tx.findOneByOrFail(Truck, { id: incident.truckId });

      // Revalidate against current data: the plan may be stale.
      for (const move of plan.moves) {
        const t = trucks.find((x) => x.id === move.toTruckId)!;
        if (t.status !== 'ACTIVE' || t.tempZone !== failed.tempZone || t.capacity - t.usedSlots < move.pallets)
          throw new ConflictException('Plan is stale, generate a new one');
        t.usedSlots += move.pallets;
        failed.usedSlots -= move.pallets;
        await tx.update(Allocation, { id: move.allocationId }, { active: false });
        await tx.save(Allocation, { shipmentId: move.shipmentId, truckId: t.id, pallets: move.pallets });
      }
      await tx.save([...trucks, failed]);
      plan.status = 'APPROVED';
      await tx.save(plan);
      if ((await tx.countBy(Allocation, { truckId: failed.id, active: true })) === 0) {
        incident.status = 'RESOLVED';
        await tx.save(incident);
      }
      await tx.save(AuditLog, { action: 'PLAN_APPROVED', actor: dispatcher, details: { planId, moves: plan.moves } });
      return plan;
    });
  }

  reject(planId: string, dispatcher: string) {
    return this.db.transaction(async (tx) => {
      const res = await tx.update(RescuePlan, { id: planId, status: 'PROPOSED' }, { status: 'REJECTED' });
      if (!res.affected) throw new ConflictException('Plan not found or already decided');
      await tx.save(AuditLog, { action: 'PLAN_REJECTED', actor: dispatcher, details: { planId } });
      return { planId, status: 'REJECTED' };
    });
  }
}
