import { Injectable, Logger } from '@nestjs/common';
import {
  OrderCreatedEvent,
  PaymentProcessedEvent,
  PaymentFailedEvent,
  StockReservedEvent,
  StockInsufficientEvent,
} from '@shared';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  onOrderCreated(event: OrderCreatedEvent) {
    // TODO: integrar com serviço de e-mail (SendGrid, SES, etc.)
    this.logger.log(
      `[EMAIL] Order ${event.orderId} created for customer ${event.customerId}. Total: R$${event.totalAmount}`,
    );
  }

  onPaymentProcessed(event: PaymentProcessedEvent) {
    this.logger.log(
      `[EMAIL] Payment confirmed for order ${event.orderId}. Amount: R$${event.amount}`,
    );
  }

  onPaymentFailed(event: PaymentFailedEvent) {
    this.logger.warn(
      `[EMAIL] Payment failed for order ${event.orderId}. Reason: ${event.reason}`,
    );
  }

  onStockReserved(event: StockReservedEvent) {
    this.logger.log(
      `[EMAIL] Stock reserved — order ${event.orderId} confirmed and being prepared`,
    );
  }

  onStockInsufficient(event: StockInsufficientEvent) {
    this.logger.warn(
      `[EMAIL] Order ${event.orderId} cancelled — product ${event.productId} out of stock`,
    );
  }
}
