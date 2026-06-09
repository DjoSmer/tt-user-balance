import { Module } from '@nestjs/common';
import { BillingModule } from './billing/billing.module';
import { DatabaseModule } from './database/database.module';
import { IdempotencyModule } from './idempotency/idempotency.module';
import { UserModule } from './user/user.module';
import { OrderModule } from './order/order.module';
import { QueueModule } from './queue/queue.module';

@Module({
  imports: [
    IdempotencyModule,
    QueueModule,
    DatabaseModule,
    BillingModule,
    UserModule,
    OrderModule,
  ],
})
export class AppModule {}
