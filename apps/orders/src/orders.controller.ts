import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { OrdersService } from './orders.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { ROUTING_KEYS, PaymentFailedEvent, StockInsufficientEvent, StockReservedEvent } from '@shared';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // --- HTTP endpoints ---

  @Post()
  create(@Body() dto: CreateOrderDto) {
    return this.ordersService.createOrder(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findById(id);
  }

  // --- Event consumers (RabbitMQ) ---
  // Compensação: cancela pedido quando pagamento falha

  @EventPattern(ROUTING_KEYS.PAYMENT_FAILED)
  async onPaymentFailed(@Payload() event: PaymentFailedEvent) {
    await this.ordersService.handlePaymentFailed(event);
  }

  @EventPattern(ROUTING_KEYS.STOCK_INSUFFICIENT)
  async onStockInsufficient(@Payload() event: StockInsufficientEvent) {
    await this.ordersService.handleStockInsufficient(event);
  }

  @EventPattern(ROUTING_KEYS.STOCK_RESERVED)
  async onStockReserved(@Payload() event: StockReservedEvent) {
    await this.ordersService.confirmOrder(event.orderId);
  }
}
