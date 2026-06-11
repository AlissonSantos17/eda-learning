import { Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientProxy } from '@nestjs/microservices';
import { v4 as uuidv4 } from 'uuid';
import { Order, OrderStatus } from './entities/order.entity.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { ROUTING_KEYS, OrderCreatedEvent, PaymentFailedEvent, StockInsufficientEvent } from '@shared';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    @Inject('ORDERS_CLIENT')
    private readonly client: ClientProxy,
  ) {}

  async createOrder(dto: CreateOrderDto): Promise<Order> {
    const totalAmount = dto.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );

    const order = this.orderRepository.create({
      customerId: dto.customerId,
      items: dto.items,
      totalAmount,
      status: OrderStatus.PENDING,
    });

    await this.orderRepository.save(order);

    // Publica evento no RabbitMQ — outros serviços irão reagir
    const event: OrderCreatedEvent = {
      eventId: uuidv4(),
      orderId: order.id,
      customerId: order.customerId,
      items: order.items,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt,
    };

    this.client.emit(ROUTING_KEYS.ORDER_CREATED, event);

    await this.orderRepository.update(order.id, {
      status: OrderStatus.PAYMENT_PROCESSING,
    });

    return order;
  }

  async findById(id: string): Promise<Order | null> {
    return this.orderRepository.findOne({ where: { id } });
  }

  async handlePaymentFailed(event: PaymentFailedEvent): Promise<void> {
    await this.orderRepository.update(event.orderId, {
      status: OrderStatus.CANCELLED,
    });
  }

  async handleStockInsufficient(event: StockInsufficientEvent): Promise<void> {
    await this.orderRepository.update(event.orderId, {
      status: OrderStatus.CANCELLED,
    });
  }

  async confirmOrder(orderId: string): Promise<void> {
    await this.orderRepository.update(orderId, {
      status: OrderStatus.CONFIRMED,
    });
  }
}
