import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn() id: number;
  @Column() action: string;
  @Column() actor: string;
  @Column({ type: 'jsonb' }) details: object;
  @CreateDateColumn() createdAt: Date;
}
