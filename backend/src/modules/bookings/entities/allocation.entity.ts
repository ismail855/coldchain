import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('allocations')
export class Allocation {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column('uuid') shipmentId: string;
  @Index() @Column('uuid') truckId: string;
  @Column('int') pallets: number;
  @Column({ default: true }) active: boolean;
}
