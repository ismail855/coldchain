import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Move } from '../interfaces/move.interface';
@Entity('rescue_plans')
export class RescuePlan {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column('uuid') incidentId: string;
  @Column({ type: 'jsonb' }) moves: Move[];
  @Column({ type: 'jsonb' }) unplaced: string[];
  @Column({ default: 'PROPOSED' }) status: 'PROPOSED' | 'APPROVED' | 'REJECTED';
  @CreateDateColumn() createdAt: Date;
}
