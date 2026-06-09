import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DatabaseService } from '@app/database/database.service';
import { UserService } from '@app/user/user.service';
import { BalanceHistoryEntity } from './entities/balance-history.entity';
import { UserBalanceEntity } from './entities/user-balance.entity';
import { InsufficientFundsException } from './exceptions/insufficient-funds.exception';
import { BalanceAction } from './interfaces/balance-action.enum';
import { BillingResponse } from './interfaces/billing-response.interface';

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(UserBalanceEntity)
    private userBalanceRepository: Repository<UserBalanceEntity>,
    @InjectRepository(BalanceHistoryEntity)
    private readonly balanceHistoryRepository: Repository<BalanceHistoryEntity>,
    private readonly userService: UserService,
    private readonly databaseService: DatabaseService,
  ) {}

  deposit(userId: string, amount: number): Promise<BillingResponse> {
    return this.createHistory(userId, amount, BalanceAction.DEPOSITED);
  }

  withdrawal(userId: string, amount: number): Promise<BillingResponse> {
    return this.createHistory(userId, amount, BalanceAction.WITHDRAWAL);
  }

  purchase(userId: string, amount: number): Promise<BillingResponse> {
    return this.createHistory(userId, amount, BalanceAction.PURCHASE);
  }

  private async createHistory(
    userId: string,
    amount: number,
    action: BalanceAction,
  ): Promise<BillingResponse> {
    //сначала проверяем пользователя, после создаем транзакцию
    await this.userService.findByIdOrFail(userId);

    return this.databaseService.transaction(async (queryRunner) => {
      let userBalance = await this.userBalanceRepository
        .createQueryBuilder('ub', queryRunner)
        .setLock('pessimistic_write')
        .where('ub.userId = :userId', { userId })
        .getOne();

      if (!userBalance) {
        userBalance = this.userBalanceRepository.create({
          userId: userId,
          balance: 0,
          version: 0,
        });
      }

      userBalance.balance += amount;
      userBalance.version++;

      if (userBalance.balance < 0) {
        throw new InsufficientFundsException();
      }

      userBalance = await queryRunner.manager.save(userBalance);
      const newBalanceHistory = this.balanceHistoryRepository.create({
        userId,
        action,
        amount,
        version: userBalance.version,
      });
      await queryRunner.manager.save(newBalanceHistory);

      return {
        userId,
        balance: userBalance.balance,
      };
    });
  }
}
