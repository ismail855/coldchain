import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('idempotency_keys')
export class IdempotencyKey {
  @PrimaryColumn() key: string;
  @Column() requestHash: string;
  @Column({ type: 'jsonb', nullable: true }) response: object | null;
}
