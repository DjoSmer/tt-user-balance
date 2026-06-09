import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '@app/app.module';
import { UserService } from '@app/user/user.service';

describe('POST /api/billing', () => {
  let app: INestApplication<App>;
  let apiRequest: ReturnType<typeof request>;
  let userId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe());

    await app.init();

    apiRequest = request(app.getHttpServer());

    const userService = moduleFixture.get(UserService);
    const testUser = await userService.create({
      email: `billing_${Date.now()}@test.com`,
    });
    userId = testUser.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('should deposit 100 to user balance', async () => {
    const billingBody = {
      userId,
      amount: 100,
    };
    const billingRes = await apiRequest
      .post('/api/billing/deposit')
      .send(billingBody);

    expect(billingRes.status).toBe(201);
    expect(billingRes.body.userId).toBe(userId);
    expect(billingRes.body.balance).toBe(100);
  });

  it('should withdrawal 20 to user balance', async () => {
    const billingBody = {
      userId,
      amount: -20,
    };
    const billingRes = await apiRequest
      .post('/api/billing/withdrawal')
      .send(billingBody);

    expect(billingRes.status).toBe(201);
    expect(billingRes.body.userId).toBe(userId);
    expect(billingRes.body.balance).toBe(80);
  });

  it('should error Bad Request when deposit amount is negative', async () => {
    const billingBody = {
      userId,
      amount: -10,
    };
    const billingRes = await apiRequest
      .post('/api/billing/deposit')
      .send(billingBody);

    expect(billingRes.status).toBe(400);
  });

  it('should error Bad Request when withdrawal amount is positive', async () => {
    const billingBody = {
      userId,
      amount: 10,
    };
    const billingRes = await apiRequest
      .post('/api/billing/withdrawal')
      .send(billingBody);

    expect(billingRes.status).toBe(400);
  });

  it('try do deposit operations with equal idempotency key', async () => {
    const billingBody = {
      userId,
      amount: 5,
    };
    const idempotencyKey = crypto.randomUUID();

    const billingRes1 = await apiRequest
      .post('/api/billing/deposit')
      .set('Idempotency-Key', idempotencyKey)
      .send(billingBody);
    const billingRes2 = await apiRequest
      .post('/api/billing/deposit')
      .set('Idempotency-Key', idempotencyKey)
      .send(billingBody);

    expect(billingRes1.status).toBe(201);
    expect(billingRes1.body.balance).toBe(85);
    expect(billingRes2.status).toBe(201);
    expect(billingRes2.body.balance).toBe(85);
  });

  describe('Withdrawal (Concurrency & Limits)', () => {
    it('should reject withdrawal request if user balance is insufficient', async () => {
      const billingBody = {
        userId,
        amount: -45,
      };

      const billingRes1 = await apiRequest
        .post('/api/billing/withdrawal')
        .send(billingBody);
      const billingRes2 = await apiRequest
        .post('/api/billing/withdrawal')
        .send(billingBody);

      expect(billingRes1.status).toBe(201);
      expect(billingRes1.body.balance).toBe(40);
      expect(billingRes2.status).toBe(400);
    });

    it('should prevent double-spending and reject the second request when processed concurrently', async () => {
      const billingBody = {
        userId,
        amount: -15,
      };

      const billingRes = await Promise.all([
        apiRequest.post('/api/billing/withdrawal?delay=300').send(billingBody),
        apiRequest.post('/api/billing/withdrawal').send(billingBody),
      ]);

      const sortedRes = billingRes.sort((a, b) => a.status - b.status);

      expect(sortedRes[0].status).toBe(201);
      expect(sortedRes[0].body.balance).toBe(25);
      expect(sortedRes[1].status).toBe(500);
    });
  });
});
