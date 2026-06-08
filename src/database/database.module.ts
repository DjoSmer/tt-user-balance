import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import databaseConfig from './database.config';
import { DatabaseService } from './database.service';

@Global()
@Module({
  imports: [TypeOrmModule.forRootAsync(databaseConfig.asProvider())],
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}
