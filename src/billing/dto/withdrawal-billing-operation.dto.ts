import { IsNegative, IsNumber, IsUUID } from 'class-validator';

export class WithdrawalBillingOperationDto {
  @IsUUID()
  userId: string;

  @IsNumber()
  @IsNegative()
  amount: number;
}
