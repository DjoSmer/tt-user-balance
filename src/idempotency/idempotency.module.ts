import IdempotencyConfig from '@app/idempotency/idempotency.config';
import { Module } from '@nestjs/common';
import { RedisModule } from '@nestjs-redisx/core';
import { IdempotencyPlugin } from '@nestjs-redisx/idempotency';
import { ConfigModule, ConfigType } from '@nestjs/config';

@Module({
  imports: [
    RedisModule.forRootAsync({
      imports: [ConfigModule.forFeature(IdempotencyConfig)],
      inject: [IdempotencyConfig.KEY],
      plugins: [new IdempotencyPlugin()],
      useFactory: (config: ConfigType<typeof IdempotencyConfig>) => ({
        clients: {
          type: 'single',
          ...config,
        },
      }),
    }),
  ],
})
export class IdempotencyModule {}
