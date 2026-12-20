import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('incidents')
@Index(['truckId'], { unique: true, where: `"status" = 'OPEN'` })
export class Incident {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) eventId: string;
  @Column('uuid') truckId: string;
  @Column() type: string;
  @Column({ default: 'OPEN' }) status: 'OPEN' | 'RESOLVED';
  @CreateDateColumn() createdAt: Date;
}
