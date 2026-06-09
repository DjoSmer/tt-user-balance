import {
  Injectable,
  Logger,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';

@Injectable()
export class DatabaseService {
  private readonly logger = new Logger(DatabaseService.name);

  constructor(private readonly dataSource: DataSource) {}

  async transaction<Result>(
    callback: (queryRunner: QueryRunner) => Promise<Result>,
    errorPrefix?: string,
  ): Promise<Result> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const result = await callback(queryRunner);

      await queryRunner.commitTransaction();

      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();

      const message =
        (errorPrefix ? `${errorPrefix}: ` : '') + (error as Error).message;

      this.logger.error(message);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException(message);
    } finally {
      await queryRunner.release();
    }
  }
}
