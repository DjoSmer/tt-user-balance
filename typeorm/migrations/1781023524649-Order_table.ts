import { MigrationInterface, QueryRunner } from 'typeorm';

export class Order_table_1781023524649 implements MigrationInterface {
  name = 'Order_table_1781023524649';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."order_status_enum" AS ENUM('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "order" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "userId" uuid NOT NULL, "billingId" uuid NOT NULL, "price" integer NOT NULL DEFAULT '0', "status" "public"."order_status_enum" NOT NULL DEFAULT 'PENDING', CONSTRAINT "PK_1031171c13130102495201e3e20" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "order"`);
    await queryRunner.query(`DROP TYPE "public"."order_status_enum"`);
  }
}
