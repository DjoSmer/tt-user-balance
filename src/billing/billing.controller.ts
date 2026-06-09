import { Body, Controller, Post, Query } from '@nestjs/common';
import { Idempotent } from '@nestjs-redisx/idempotency';
import { BillingService } from './billing.service';
import { DepositBillingOperationDto } from './dto/deposit-billing-operation.dto';
import { WithdrawalBillingOperationDto } from './dto/withdrawal-billing-operation.dto';
import { BillingResponse } from './interfaces/billing-response.interface';

@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('deposit')
  @Idempotent()
  deposit(@Body() dto: DepositBillingOperationDto): Promise<BillingResponse> {
    return this.billingService.deposit(dto.userId, dto.amount);
  }

  @Post('withdrawal')
  @Idempotent()
  withdrawal(
    @Body() dto: WithdrawalBillingOperationDto,
    @Query('delay') delay: number,
  ): Promise<BillingResponse> {
    return this.billingService.withdrawal(dto.userId, dto.amount, { delay });
  }
}
