import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { PaymentsService } from './payments.service.js';
import { ROUTING_KEYS, OrderCreatedEvent } from '@shared';

@Controller()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @EventPattern(ROUTING_KEYS.ORDER_CREATED)
  async onOrderCreated(@Payload() event: OrderCreatedEvent) {
    await this.paymentsService.processPayment(event);
  }
}
