import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { DatabaseService } from '@app/database/database.service';
import { OrderEntity } from './entities/order.entity';
import { OrderStatus } from './interfaces/order.status.enum';

@Processor('orders-queue')
export class OrderProcessor extends WorkerHost {
  constructor(private readonly databaseService: DatabaseService) {
    super();
  }

  async process(job: Job<{ orderId: string }>): Promise<void> {
    const { orderId } = job.data;
    await this.databaseService.transaction(async (queryRunner) => {
      const orderRepository = queryRunner.manager.getRepository(OrderEntity);
      const order = await orderRepository.findOne({ where: { id: orderId } });

      if (!order || order.status !== OrderStatus.PENDING) return;

      // бизнес-логика

      order.status = OrderStatus.APPROVED;
      await orderRepository.save(order);
    });
  }
}
