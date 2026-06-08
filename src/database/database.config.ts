import { registerAs } from '@nestjs/config';
import { DataSourceOptions } from 'typeorm';
import { dataSourceOptions } from './data-source.options';

export default registerAs<DataSourceOptions>('database-config', () => ({
  ...dataSourceOptions,
  autoLoadEntities: true,
}));
