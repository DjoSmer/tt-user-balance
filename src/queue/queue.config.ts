import { registerAs } from '@nestjs/config';
import * as env from 'env-var';

export default registerAs('queue-config', () => ({
  connection: {
    host: env.get('REDIS_HOST').default('localhost').asString(),
    port: env.get('REDIS_PORT').default('6739').asPortNumber(),
    username: env.get('REDIS_USER')
      ? env.get('REDIS_USER').asString()
      : undefined,
    password: env.get('REDIS_PASSWORD')
      ? env.get('REDIS_PASSWORD').asString()
      : undefined,
  },
}));
