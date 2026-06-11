import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { InventoryModule } from './inventory.module.js';
import { QUEUES } from '@shared';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    InventoryModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672'],
        queue: QUEUES.INVENTORY,
        queueOptions: {
          durable: true,
          deadLetterExchange: 'eda.dlx',
        },
        noAck: false,
      },
    },
  );

  await app.listen();
  console.log('Inventory microservice running');
}

bootstrap();
