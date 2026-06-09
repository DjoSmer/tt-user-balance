import { IsNumber, IsPositive, IsUUID } from 'class-validator';

export class DepositBillingOperationDto {
  @IsUUID()
  userId: string;

  @IsNumber()
  @IsPositive()
  amount: number;
}
