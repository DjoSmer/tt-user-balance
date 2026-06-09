import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '@app/user/user.module';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { UserBalanceEntity } from './entities/user-balance.entity';
import { BalanceHistoryEntity } from './entities/balance-history.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([BalanceHistoryEntity, UserBalanceEntity]),
    UserModule,
  ],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}
