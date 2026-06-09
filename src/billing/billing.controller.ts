import { Body, Controller, Post } from '@nestjs/common';
import { BillingService } from './billing.service';
import { DepositBillingOperationDto } from './dto/deposit-billing-operation.dto';
import { WithdrawalBillingOperationDto } from './dto/withdrawal-billing-operation.dto';
import { BillingResponse } from './interfaces/billing-response.interface';

@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('deposit')
  deposit(@Body() dto: DepositBillingOperationDto): Promise<BillingResponse> {
    return this.billingService.deposit(dto.userId, dto.amount);
  }

  @Post('withdrawal')
  withdrawal(
    @Body() dto: WithdrawalBillingOperationDto,
  ): Promise<BillingResponse> {
    return this.billingService.withdrawal(dto.userId, dto.amount);
  }
}
