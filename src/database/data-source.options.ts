import { config } from 'dotenv';
import * as env from 'env-var';
import { DataSourceOptions } from 'typeorm';

config();

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: env.get('POSTGRES_HOST').required().default('localhost').asString(),
  port: env.get('POSTGRES_PORT').required().default('5432').asPortNumber(),
  database: env.get('POSTGRES_DB').required().asString(),
  username: env.get('POSTGRES_USER').required().asString(),
  password: env.get('POSTGRES_PASSWORD').required().asString(),
  synchronize: false,
  logging: env.get('DB_LOG').default('false').asBool(),
};
