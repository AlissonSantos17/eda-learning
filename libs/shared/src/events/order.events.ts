export interface OrderCreatedEvent {
  eventId: string;
  orderId: string;
  customerId: string;
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
  }>;
  totalAmount: number;
  createdAt: Date;
}

export interface OrderCancelledEvent {
  eventId: string;
  orderId: string;
  reason: 'PAYMENT_FAILED' | 'STOCK_INSUFFICIENT';
  cancelledAt: Date;
}

export interface OrderConfirmedEvent {
  eventId: string;
  orderId: string;
  confirmedAt: Date;
}
