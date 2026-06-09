import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '@app/app.module';
import { BillingService } from '@app/billing/billing.service';
import { BillingResponse } from '@app/billing/interfaces/billing-response.interface';
import { UserService } from '@app/user/user.service';

describe('POST /api/orders', () => {
  let app: INestApplication<App>;
  let apiRequest: ReturnType<typeof request>;

  let userId: string;
  let billingResponse: BillingResponse;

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
      email: `order_${Date.now()}@test.com`,
    });
    userId = testUser.id;
    const billingService = moduleFixture.get(BillingService);
    billingResponse = await billingService.deposit(userId, 100);
  });

  afterAll(async () => {
    await app.close();
  });

  it('should create a order', async () => {
    const orderBody = {
      userId,
      price: 50,
    };
    const orderRes = await apiRequest
      .post('/api/orders')
      .send(orderBody);

    expect(orderRes.body.userId).toBe(userId);
    expect(orderRes.body.price).toBe(orderBody.price);
  });

  it('should deposit 10 and balance = 60 after created a order', async () => {
    const billingBody = {
      userId,
      amount: 10,
    };
    const billingRes = await apiRequest
      .post('/api/billing/deposit')
      .send(billingBody);

    expect(billingRes.status).toBe(201);
    expect(billingRes.body.userId).toBe(userId);
    expect(billingRes.body.balance).toBe(60);
  });
});
