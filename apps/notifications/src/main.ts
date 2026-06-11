import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { NotificationsModule } from './notifications.module.js';
import { QUEUES } from '@shared';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    NotificationsModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672'],
        queue: QUEUES.NOTIFICATIONS,
        queueOptions: {
          durable: true,
          deadLetterExchange: 'eda.dlx',
        },
        noAck: false,
      },
    },
  );

  await app.listen();
  console.log('Notifications microservice running');
}

bootstrap();
