import { Injectable, Inject, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientProxy } from '@nestjs/microservices';
import { v4 as uuidv4 } from 'uuid';
import { Payment, PaymentStatus } from './entities/payment.entity.js';
import {
  OrderCreatedEvent,
  PaymentProcessedEvent,
  PaymentFailedEvent,
  ROUTING_KEYS,
} from '@shared';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,

    @Inject('PAYMENTS_CLIENT')
    private readonly client: ClientProxy,
  ) {}

  async processPayment(event: OrderCreatedEvent): Promise<void> {
    // Idempotência: evita reprocessar o mesmo evento
    const existing = await this.paymentRepository.findOne({
      where: { processedEventId: event.eventId },
    });
    if (existing) {
      this.logger.warn(`Event ${event.eventId} already processed — skipping`);
      return;
    }

    // Simulação de gateway de pagamento
    const success = Math.random() > 0.2; // 80% de sucesso

    const payment = this.paymentRepository.create({
      orderId: event.orderId,
      amount: event.totalAmount,
      status: success ? PaymentStatus.PROCESSED : PaymentStatus.FAILED,
      failureReason: success ? undefined : 'Insufficient funds (simulated)',
      processedEventId: event.eventId,
    });

    await this.paymentRepository.save(payment);

    if (success) {
      const processed: PaymentProcessedEvent = {
        eventId: uuidv4(),
        paymentId: payment.id,
        orderId: event.orderId,
        amount: event.totalAmount,
        processedAt: new Date(),
      };
      this.client.emit(ROUTING_KEYS.PAYMENT_PROCESSED, processed);
      this.logger.log(`Payment processed for order ${event.orderId}`);
    } else {
      const failed: PaymentFailedEvent = {
        eventId: uuidv4(),
        orderId: event.orderId,
        reason: payment.failureReason,
        failedAt: new Date(),
      };
      this.client.emit(ROUTING_KEYS.PAYMENT_FAILED, failed);
      this.logger.warn(`Payment failed for order ${event.orderId}`);
    }
  }
}
