export const RABBITMQ_EXCHANGE = 'eda.exchange';

export const ROUTING_KEYS = {
  ORDER_CREATED: 'order.created',
  PAYMENT_PROCESSED: 'payment.processed',
  PAYMENT_FAILED: 'payment.failed',
  STOCK_RESERVED: 'stock.reserved',
  STOCK_INSUFFICIENT: 'stock.insufficient',
  ORDER_CANCELLED: 'order.cancelled',
  ORDER_CONFIRMED: 'order.confirmed',
} as const;

export const QUEUES = {
  ORDERS: 'orders.queue',
  PAYMENTS: 'payments.queue',
  INVENTORY: 'inventory.queue',
  NOTIFICATIONS: 'notifications.queue',
  DEAD_LETTER: 'dead-letter.queue',
} as const;
