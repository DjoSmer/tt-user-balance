import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import QueueConfig from './queue.config';

@Module({
  imports: [BullModule.forRootAsync(QueueConfig.asProvider())],
})
export class QueueModule {}
