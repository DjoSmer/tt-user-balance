import { registerAs } from '@nestjs/config';
import * as env from 'env-var';

export default registerAs('idempotency-config', () => ({
  host: env.get('REDIS_HOST').required().default('localhost').asString(),
  port: env.get('REDIS_PORT').required().default('6739').asPortNumber(),
  username: env.get('REDIS_USER')
    ? env.get('REDIS_USER').asString()
    : undefined,
  password: env.get('REDIS_PASSWORD')
    ? env.get('REDIS_PASSWORD').asString()
    : undefined,
}));
