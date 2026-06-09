import { DatabaseService } from '@app/database/database.service';
import { UserService } from '@app/user/user.service';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryRunner, Repository } from 'typeorm';
import { BillingOperationEntity } from './entities/billing-operation.entity';
import { UserBalanceEntity } from './entities/user-balance.entity';
import { InsufficientFundsException } from './exceptions/insufficient-funds.exception';
import { BillingOperationAction } from './interfaces/billing-operation-action.enum';
import { BillingResponse } from './interfaces/billing-response.interface';

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(UserBalanceEntity)
    private userBalanceRepository: Repository<UserBalanceEntity>,
    @InjectRepository(BillingOperationEntity)
    private readonly billingOperationRepository: Repository<BillingOperationEntity>,
    private readonly userService: UserService,
    private readonly databaseService: DatabaseService,
  ) {}

  async deposit(userId: string, amount: number): Promise<BillingResponse> {
    //сначала проверяем пользователя, после создаем транзакцию
    await this.userService.findByIdOrFail(userId);

    return this.databaseService.transaction((queryRunner) =>
      this.createOperation(
        queryRunner,
        userId,
        amount,
        BillingOperationAction.DEPOSITED,
      ),
    );
  }

  async withdrawal(
    userId: string,
    amount: number,
    options?: { delay?: number },
  ): Promise<BillingResponse> {
    //сначала проверяем пользователя, после создаем транзакцию
    await this.userService.findByIdOrFail(userId);

    return this.databaseService.transaction((queryRunner) =>
      this.createOperation(
        queryRunner,
        userId,
        amount,
        BillingOperationAction.WITHDRAWAL,
        options,
      ),
    );
  }

  async createOperation(
    queryRunner: QueryRunner,
    userId: string,
    amount: number,
    action: BillingOperationAction,
    options?: { delay?: number },
  ) {
    let userBalance = await this.userBalanceRepository
      .createQueryBuilder('ub', queryRunner)
      .setLock('pessimistic_write') //Distributed lock
      .setOnLocked('nowait')
      .where('ub.userId = :userId', { userId })
      .getOne();

    // Лучше Lock делать через Redis, тестировать было бы проще
    if (options?.delay) {
      await new Promise((resolve) => setTimeout(resolve, options.delay));
    }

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
    const newOperation = this.billingOperationRepository.create({
      userId,
      action,
      amount,
      balanceVersion: userBalance.version,
    });
    const operation = await queryRunner.manager.save(newOperation);

    return {
      id: operation.id,
      userId,
      balance: userBalance.balance,
    };
  }
}
