import { DataSource } from 'typeorm';
import { dataSourceOptions } from './data-source.options';

const dataSource = new DataSource({
  ...dataSourceOptions,
  entities: ['src/**/*.entity.ts'],
  migrations: ['typeorm/migrations/*.ts'],
  migrationsTransactionMode: 'each',
});

export default dataSource;
