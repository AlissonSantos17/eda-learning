import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { ValidationPipe } from '@nestjs/common';
import { OrdersModule } from './orders.module.js';
import { QUEUES } from '@shared';

async function bootstrap() {
  // HTTP server — recebe requisições do cliente
  const app = await NestFactory.create(OrdersModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  // Microservice consumer — escuta eventos do RabbitMQ (ex: payment.failed)
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672'],
      queue: QUEUES.ORDERS,
      queueOptions: {
        durable: true,
        deadLetterExchange: 'eda.dlx',
      },
      noAck: false,
    },
  });

  await app.startAllMicroservices();
  await app.listen(process.env.ORDERS_PORT ?? 3001);
  console.log(`Orders service running on port ${process.env.ORDERS_PORT ?? 3001}`);
}

bootstrap();
