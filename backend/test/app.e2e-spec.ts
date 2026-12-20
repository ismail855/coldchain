import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/app.setup';

// Wipes the database: point DATABASE_URL at a throwaway one.
describe('Cold-chain API', () => {
  let app: INestApplication;
  const booking = { customer: 'acme', tempZone: 'FROZEN', pallets: 4, origin: 'Dhaka', destination: 'Chattogram' };
  const book = (key: string) =>
    request(app.getHttpServer()).post('/api/bookings').set('Idempotency-Key', key).send(booking);
  const post = (url: string, body: object = {}) => request(app.getHttpServer()).post(url).send(body);

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
    await app.get(DataSource).query(
      'TRUNCATE shipments, allocations, idempotency_keys, incidents, rescue_plans, audit_logs; UPDATE trucks SET "usedSlots" = 0, status = \'ACTIVE\'',
    );
    await app.listen(0);
  });
  afterAll(() => app.close());

  it('books once for concurrent duplicates', async () => {
    const res = await Promise.all([1, 2, 3, 4, 5].map(() => book('same')));
    expect(new Set(res.map((r) => r.body.shipmentId)).size).toBe(1);
  });

  it('lets only one of two approvals win', async () => {
    await Promise.all(['a', 'b', 'c'].map(book));
    const incident = await post('/api/telemetry/alerts', { eventId: 'e1', truckCode: 'TRK-D', type: 'COOLING_FAILURE' });
    const url = `/api/incidents/${incident.body.id}/plans`;
    const plans = [await post(url), await post(url)];
    const res = await Promise.all(plans.map((p) => post(`/api/plans/${p.body.id}/approve`, { dispatcher: 'x' })));
    expect(res.map((r) => r.status).sort()).toEqual([200, 409]);
  });

  it('never oversells under a surge', async () => {
    await Promise.all(Array.from({ length: 30 }, (_, i) => book(`surge-${i}`)));
    const trucks = await request(app.getHttpServer()).get('/api/trucks');
    for (const t of trucks.body) expect(t.usedSlots).toBeLessThanOrEqual(t.capacity);
  });
});
