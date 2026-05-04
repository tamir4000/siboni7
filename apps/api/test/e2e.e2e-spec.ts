import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

/**
 * End-to-end MVP slice:
 *  1. Owner registers → business is auto-created.
 *  2. Owner fetches their business join QR payload.
 *  3. Customer registers.
 *  4. Customer joins the business via the QR payload.
 *  5. Owner awards 150 points to that customer.
 *  6. Customer's dashboard reports 150 points and tier 'silver'.
 *
 * Requires DATABASE_URL to point at a Postgres instance the test can mutate
 * (docker compose up -d postgres + prisma migrate deploy).
 */
describe('MVP slice (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.setGlobalPrefix('api');
    await app.init();
    prisma = app.get(PrismaService);

    // Clean slate. Order matters: PointEvent → Membership → Business → User.
    await prisma.pointEvent.deleteMany();
    await prisma.membership.deleteMany();
    await prisma.business.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it('runs the full owner→customer→points flow', async () => {
    const server = app.getHttpServer();

    const registerOwner = await request(server)
      .post('/api/auth/register/business')
      .send({
        ownerEmail: 'owner@example.com',
        ownerPassword: 'password123',
        ownerDisplayName: 'דני העסק',
        businessName: 'בית קפה דני',
      })
      .expect(201);
    const ownerAccess = registerOwner.body.accessToken as string;
    const businessId = registerOwner.body.business.id as string;
    expect(businessId).toBeTruthy();

    const joinPayloadRes = await request(server)
      .get(`/api/business/${businessId}/join`)
      .set('Authorization', `Bearer ${ownerAccess}`)
      .expect(200);
    const qrPayload = joinPayloadRes.body.qrPayload as string;
    expect(qrPayload.startsWith('siboni7:')).toBe(true);

    const registerCustomer = await request(server)
      .post('/api/auth/register/customer')
      .send({
        email: 'customer@example.com',
        password: 'password123',
        displayName: 'רני הלקוח',
      })
      .expect(201);
    const customerAccess = registerCustomer.body.accessToken as string;
    const customerId = registerCustomer.body.user.id as string;

    await request(server)
      .post('/api/business/join')
      .set('Authorization', `Bearer ${customerAccess}`)
      .send({ qrPayload })
      .expect(201);

    await request(server)
      .post(`/api/business/${businessId}/member/${customerId}/points`)
      .set('Authorization', `Bearer ${ownerAccess}`)
      .send({ delta: 150, reason: 'first purchase' })
      .expect(201);

    const dashboard = await request(server)
      .get('/api/user/me/dashboard')
      .set('Authorization', `Bearer ${customerAccess}`)
      .expect(200);
    expect(dashboard.body.totalPoints).toBe(150);
    expect(dashboard.body.tier).toBe('silver');
    expect(dashboard.body.clubCount).toBe(1);
    expect(dashboard.body.recentEvents).toHaveLength(1);
    expect(dashboard.body.recentEvents[0].delta).toBe(150);
  });
});
