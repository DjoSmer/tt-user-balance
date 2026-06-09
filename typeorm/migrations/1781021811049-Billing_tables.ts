import { MigrationInterface, QueryRunner } from 'typeorm';

export class Billing_tables_1781021811049 implements MigrationInterface {
  name = 'Billing_tables_1781021811049';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "user_balance" ("userId" uuid NOT NULL, "balance" integer NOT NULL DEFAULT '0', "version" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_4cac061e709256ecb43cc39d3f4" PRIMARY KEY ("userId"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."billing_operation_action_enum" AS ENUM('deposited', 'withdrawal', 'purchase')`,
    );
    await queryRunner.query(
      `CREATE TABLE "billing_operation" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "userId" uuid NOT NULL, "action" "public"."billing_operation_action_enum" NOT NULL, "amount" integer NOT NULL DEFAULT '0', "balanceVersion" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_5cf1d8ae454ead61ddb5cc72b80" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "billing_operation" ADD CONSTRAINT "FK_a6ae47b6a5319b6c1655786b730" FOREIGN KEY ("userId") REFERENCES "user_balance"("userId") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "balance_history" DROP CONSTRAINT "FK_a6ae47b6a5319b6c1655786b730"`,
    );
    await queryRunner.query(`DROP TABLE "billing_operation"`);
    await queryRunner.query(
      `DROP TYPE "public"."billing_operation_action_enum"`,
    );
    await queryRunner.query(`DROP TABLE "user_balance"`);
  }
}
