# EDA Learning — Event-Driven Architecture com NestJS

Projeto de aprendizado sobre **Event-Driven Architecture** usando NestJS Monorepo, RabbitMQ e PostgreSQL.

## Arquitetura

```
[Cliente HTTP]
      │  POST /orders
      ▼
┌─────────────────┐
│  orders-service  │  ← único serviço com HTTP + consumer RabbitMQ
└────────┬────────┘
         │ publica: order.created
         ▼
   [RabbitMQ - eda.exchange]
         │
    ┌────┴────┬──────────────┐
    ▼         ▼              ▼
payments   inventory   notifications
 service    service      service
    │         │
    │ payment │ stock.reserved /
    │ .pro-   │ stock.insufficient
    │ cessed  │
    └────┬────┘
         │ (compensação)
         ▼
   orders-service
   cancela pedido
```

## Conceitos cobertos

| Conceito | Onde ver |
|---|---|
| Event Publishing | `orders.service.ts` — `client.emit()` |
| Event Consuming | `*.controller.ts` — `@EventPattern()` |
| Saga Coreografada | Fluxo orders → payments → inventory |
| Compensação | Orders cancela quando payment falha |
| Dead Letter Queue | `queueOptions.deadLetterExchange` |
| Idempotência | `payments.service.ts` — check por `eventId` |
| Shared Types | `libs/shared/src/events/` |

## Pré-requisitos

- Node.js 20+
- Docker e Docker Compose

## Como rodar

### 1. Subir a infra (RabbitMQ + PostgreSQL)

```bash
docker compose up -d
```

- RabbitMQ Management UI: http://localhost:15672 (guest/guest)
- PostgreSQL: localhost:5432

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

### 3. Rodar os serviços (terminais separados)

```bash
# Terminal 1 — Orders (HTTP + consumer)
npm run start:dev orders

# Terminal 2 — Payments
npm run start:dev payments

# Terminal 3 — Inventory
npm run start:dev inventory

# Terminal 4 — Notifications
npm run start:dev notifications
```

### 4. Testar o fluxo

```bash
# Criar um pedido
curl -X POST http://localhost:3001/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "customer-123",
    "items": [
      { "productId": "product-abc", "quantity": 2, "unitPrice": 49.90 }
    ]
  }'
```

Acompanhe os logs dos 4 serviços para ver o fluxo de eventos acontecendo em tempo real.

## Estrutura do projeto

```
eda-learning/
├── apps/
│   ├── orders/          # HTTP API + consumer (payment.failed, stock.*)
│   ├── payments/        # Consumer (order.created) → publica payment.*
│   ├── inventory/       # Consumer (payment.processed) → publica stock.*
│   └── notifications/   # Consumer de TODOS os eventos
├── libs/
│   └── shared/
│       └── src/
│           ├── events/       # Interfaces dos eventos (contratos)
│           └── constants/    # Nomes de filas e routing keys
├── docker/
│   └── postgres/init.sql
├── docker-compose.yml
└── .env.example
```

## Próximos passos (para explorar depois)

- [ ] Outbox Pattern — garantir entrega de eventos mesmo com falha no banco
- [ ] Circuit Breaker — resiliência com `@nestjs/terminus`
- [ ] Event Sourcing — guardar todos os eventos como fonte de verdade
- [ ] CQRS — separar comandos de consultas
- [ ] OpenTelemetry — rastreamento distribuído entre serviços
