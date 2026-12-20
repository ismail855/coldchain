import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { TempZone } from '../../../common/enums/temp-zone.enum';
@Entity('shipments')
export class Shipment {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() customer: string;
  @Column({ type: 'enum', enum: TempZone }) tempZone: TempZone;
  @Column('int') pallets: number;
  @Column() origin: string;
  @Column() destination: string;
  @CreateDateColumn() createdAt: Date;
}
