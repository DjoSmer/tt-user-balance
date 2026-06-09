import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Queue } from 'bullmq';
import { Repository } from 'typeorm';
import { BillingOperationAction } from '@app/billing/interfaces/billing-operation-action.enum';
import { BillingService } from '@app/billing/billing.service';
import { DatabaseService } from '@app/database/database.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderEntity } from './entities/order.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
    private readonly billingService: BillingService,
    private readonly databaseService: DatabaseService,
    @InjectQueue('orders-queue')
    private ordersQueue: Queue,
  ) {}

  async createOrder({ userId, price }: CreateOrderDto): Promise<OrderEntity> {
    return await this.databaseService.transaction(async (queryRunner) => {
      const billing = await this.billingService.createOperation(
        queryRunner,
        userId,
        price / -1,
        BillingOperationAction.PURCHASE,
      );

      const order = await this.orderRepository.save(
        this.orderRepository.create({
          userId,
          price,
          billingId: billing.id,
        }),
      );

      // В реале consumer скорей всего будет на другом микросервисе, и тогда лучше применить Transactional Outbox
      await this.ordersQueue.add('confirm-order', { orderId: order.id });

      return order;
    });
  }
}
