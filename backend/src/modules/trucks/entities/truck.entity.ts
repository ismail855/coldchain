import { Check, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { TempZone } from '../../../common/enums/temp-zone.enum';
@Entity('trucks')
@Check('"usedSlots" >= 0 AND "usedSlots" <= "capacity"')
export class Truck {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) code: string;
  @Column({ type: 'enum', enum: TempZone }) tempZone: TempZone;
  @Column('int') capacity: number;
  @Column('int', { default: 0 }) usedSlots: number;
  @Column() origin: string;
  @Column() destination: string;
  @Column('float') lat: number;
  @Column('float') lng: number;
  @Column({ default: 'ACTIVE' }) status: 'ACTIVE' | 'FAILED';
}
