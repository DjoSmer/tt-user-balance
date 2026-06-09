import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '@app/user/user.module';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { BillingOperationEntity } from './entities/billing-operation.entity';
import { UserBalanceEntity } from './entities/user-balance.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([BillingOperationEntity, UserBalanceEntity]),
    UserModule,
  ],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}
