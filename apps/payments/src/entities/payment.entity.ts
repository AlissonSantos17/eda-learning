import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export enum PaymentStatus {
  PROCESSED = 'PROCESSED',
  FAILED = 'FAILED',
}

@Entity({ schema: 'payments', name: 'payments' })
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  orderId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'enum', enum: PaymentStatus })
  status: PaymentStatus;

  @Column({ nullable: true })
  failureReason: string;

  // Idempotência: armazena eventIds já processados
  @Column({ type: 'varchar', nullable: true })
  processedEventId: string;

  @CreateDateColumn()
  createdAt: Date;
}
