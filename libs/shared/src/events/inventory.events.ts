export interface StockReservedEvent {
  eventId: string;
  orderId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  reservedAt: Date;
}

export interface StockInsufficientEvent {
  eventId: string;
  orderId: string;
  productId: string;
  requested: number;
  available: number;
  failedAt: Date;
}
