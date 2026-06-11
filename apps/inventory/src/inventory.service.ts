import { Injectable, Inject, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientProxy } from '@nestjs/microservices';
import { v4 as uuidv4 } from 'uuid';
import { Product } from './entities/product.entity.js';
import {
  PaymentProcessedEvent,
  StockReservedEvent,
  StockInsufficientEvent,
  ROUTING_KEYS,
} from '@shared';

@Injectable()
export class InventoryService {
  private readonly logger = new Logger(InventoryService.name);

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @Inject('INVENTORY_CLIENT')
    private readonly client: ClientProxy,
  ) {}

  async reserveStock(event: PaymentProcessedEvent & { items: Array<{ productId: string; quantity: number }> }): Promise<void> {
    // Verifica disponibilidade de todos os itens
    for (const item of event.items) {
      const product = await this.productRepository.findOne({
        where: { id: item.productId },
      });

      if (!product || product.stock < item.quantity) {
        const insufficient: StockInsufficientEvent = {
          eventId: uuidv4(),
          orderId: event.orderId,
          productId: item.productId,
          requested: item.quantity,
          available: product?.stock ?? 0,
          failedAt: new Date(),
        };
        this.client.emit(ROUTING_KEYS.STOCK_INSUFFICIENT, insufficient);
        this.logger.warn(`Insufficient stock for product ${item.productId}`);
        return;
      }
    }

    // Decrementa estoque de todos os itens
    for (const item of event.items) {
      await this.productRepository.decrement({ id: item.productId }, 'stock', item.quantity);
    }

    const reserved: StockReservedEvent = {
      eventId: uuidv4(),
      orderId: event.orderId,
      items: event.items,
      reservedAt: new Date(),
    };
    this.client.emit(ROUTING_KEYS.STOCK_RESERVED, reserved);
    this.logger.log(`Stock reserved for order ${event.orderId}`);
  }
}
