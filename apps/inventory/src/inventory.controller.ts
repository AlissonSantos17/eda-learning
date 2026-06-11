import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { InventoryService } from './inventory.service.js';
import { ROUTING_KEYS, PaymentProcessedEvent } from '@shared';

@Controller()
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @EventPattern(ROUTING_KEYS.PAYMENT_PROCESSED)
  async onPaymentProcessed(@Payload() event: PaymentProcessedEvent & { items: any[] }) {
    await this.inventoryService.reserveStock(event);
  }
}
