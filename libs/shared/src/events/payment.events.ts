export interface PaymentProcessedEvent {
  eventId: string;
  paymentId: string;
  orderId: string;
  amount: number;
  processedAt: Date;
}

export interface PaymentFailedEvent {
  eventId: string;
  orderId: string;
  reason: string;
  failedAt: Date;
}
