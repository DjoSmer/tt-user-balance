# TT User Balance

Небольшой веб-сервер на **Nest.js**, реализующий надежную систему списания баланса пользователя с защитой
от двойного расходования (Double-Spending) и ведением истории операций. Паттерн **Event Sourcing**.

## Особенности реализации
1. **Защита от Race Conditions (Distributed Lock):** Использование `PESSIMISTIC_WRITE` блокировок на уровне базы данных PostgreSQL для атомарной обработки параллельных запросов на списание.
2. **Консистентность данных:** Операции (проверка, списание, запись операции) объединены в единую ACID-транзакцию.
3. **Валидация:** Входные DTO валидируются.
4. **Покрытие тестами:** Написаны E2E-тесты на конкурентность и верификации работы блокировок при одновременных запросах.
5. **Идемпотентность:** Поддержка заголовка Idempotency-Key для предотвращения повторной отправки одного и того же платежа из-за сетевых сбоев.

## Запуск проекта

### Запуск через Docker Compose
```bash
docker compose up -d --build
```

### Тестирование

```bash
docker compose exec app npm run test
```

```bash
docker compose exec app npm run test:e2e
```

[Список покрытых сценариев](#список-покрытых-сценариев)

## API

### Postman
* [tt_user_balance.postman_collection.json](tt_user_balance.postman_collection.json)

### Адреса по умолчанию
- APP: http://localhost:13000
- PostgreSQL: localhost:6432
- Redis: localhost:7379

### Создание пользователя
#### `POST /api/users`

```json
{
    "email": "test@test.test"
}
```

### Пополнения баланса пользователя
#### `POST /api/billing/deposit`

Headers:

```text
Idempotency-Key: uuid
```

Body:

```json
{
    "userId": "UUID",
    "amount": 100
}
```


### Списание средств с баланса пользователя
#### `POST /api/billing/withdrawal`

Headers:
```text
Idempotency-Key: uuid
```

Body:

```json
{
    "userId": "UUID",
    "amount": -100
}
```

### Создание заказа
#### `POST /api/orders`

Headers:

```text
Idempotency-Key: uuid
```

Body:

```json
{
    "userId": "UUID",
    "price": 100
}
```


## Бизнес-логика заказа
### Создание заказа

```mermaid
sequenceDiagram
    actor Client
    participant Controller as OrderController
    participant Service as OrderService
    participant DB as PostgreSQL
    participant Billing as BillingService
    participant Queue as Queue (confirm-order)

    rect rgb(240, 248, 255)
        note right of Client: HTTP
        Client->>+Controller: POST /api/orders (Idempotency-Key: abc)
        Controller->>+Service: createOrder({userId, price})

        note over Service, Billing: BEGIN TRANSACTION
        Service->>+Billing: createOperation(-amount)

        Billing->>+DB: find User Balance { userId } and Lock(pessimistic_write)
        DB-->>-Billing: User Balance

        Billing->>Billing: balance += amount and version + 1
        Billing->>Billing: Check balance < 0

        Billing->>+DB: Save User Balance
        DB-->>-Billing: Saved
        Billing->>+DB: Save New Operation
        DB-->>-Billing: Saved

        Billing-->>-Service: Operation Created

        Service->>+DB: Save Order (Status: PENDING)
        DB-->>-Service: Order Saved

        Service->>Queue: Publish { orderId }
        Queue-->>Service: ACK

        note over Service, Billing: END TRANSACTION (COMMIT)

        Service-->>-Controller: return Order
        Controller-->>-Client: 201 Created (Order)
    end
```

### Асинхронное подтверждение в фоне
```mermaid
sequenceDiagram
    autonumber
    participant Queue as Queue (confirm-order)
    participant Processor as Processor (confirm-order)
    participant DB as PostgreSQL

    rect rgb(255, 245, 238)
        note right of Queue: Async Processor
        Queue->>+Processor: Task { orderId }

        note over Processor, DB: BEGIN TRANSACTION
        Processor->>DB: find Order { orderId }
        DB-->>Processor: Order

        alt Order not found and status != PENDING
            note over Processor: skip
        else Order and status == PENDING
            note over Processor: some kind of logic
            Processor->>DB: update status: APPROVED
            DB-->>Processor: Updated
        end
        
        note over Processor, DB: END TRANSACTION (COMMIT)
        Processor-->>Queue: Task finished (ACK)
    end
```

## Список покрытых сценариев

### Тесты
*   **UserService**:
    * should find by id a user.
    * should throw NotFoundException when user does not exist.
    * should create a user.
    * should throw ConflictException when user exist.

### E2E тесты
*   **POST /api/billing**:
    * should deposit 100 to user balance.
    * should withdrawal 20 to user balance.
    * should error Bad Request when deposit amount is negative.
    * should error Bad Request when withdrawal amount is positive.
    * try to do deposit operations with equal idempotency key.
    * should reject withdrawal request if user balance is insufficient.
    * should prevent double-spending and reject the second request when processed concurrently.

*   **POST /api/orders**:
    * should create a order.
    * should deposit 10 and balance = 60 after created a order.

## 🛠 Стек технологий
* **Framework:** Nest.js (TypeScript)
* **Database:** PostgreSQL + TypeORM (pessimistic locking)
* **Testing:** Jest + Supertest
