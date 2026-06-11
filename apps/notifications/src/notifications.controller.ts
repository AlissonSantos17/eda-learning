import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { NotificationsService } from './notifications.service.js';
import {
  ROUTING_KEYS,
  OrderCreatedEvent,
  PaymentProcessedEvent,
  PaymentFailedEvent,
  StockReservedEvent,
  StockInsufficientEvent,
} from '@shared';

// Notifications escuta TODOS os eventos — é um consumer multi-pattern
@Controller()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @EventPattern(ROUTING_KEYS.ORDER_CREATED)
  onOrderCreated(@Payload() event: OrderCreatedEvent) {
    this.notificationsService.onOrderCreated(event);
  }

  @EventPattern(ROUTING_KEYS.PAYMENT_PROCESSED)
  onPaymentProcessed(@Payload() event: PaymentProcessedEvent) {
    this.notificationsService.onPaymentProcessed(event);
  }

  @EventPattern(ROUTING_KEYS.PAYMENT_FAILED)
  onPaymentFailed(@Payload() event: PaymentFailedEvent) {
    this.notificationsService.onPaymentFailed(event);
  }

  @EventPattern(ROUTING_KEYS.STOCK_RESERVED)
  onStockReserved(@Payload() event: StockReservedEvent) {
    this.notificationsService.onStockReserved(event);
  }

  @EventPattern(ROUTING_KEYS.STOCK_INSUFFICIENT)
  onStockInsufficient(@Payload() event: StockInsufficientEvent) {
    this.notificationsService.onStockInsufficient(event);
  }
}
