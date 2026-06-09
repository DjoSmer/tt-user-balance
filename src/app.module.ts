import { Module } from '@nestjs/common';
import { BillingModule } from './billing/billing.module';
import { DatabaseModule } from './database/database.module';
import { IdempotencyModule } from './idempotency/idempotency.module';
import { UserModule } from './user/user.module';

@Module({
  imports: [IdempotencyModule, DatabaseModule, BillingModule, UserModule],
})
export class AppModule {}
