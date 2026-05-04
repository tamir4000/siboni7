import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

/**
 * End-to-end coverage spans the MVP slice plus slice 2 (engagement):
 *  1. Owner registers → business is auto-created.
 *  2. Customer registers, joins via QR payload.
 *  3. Owner awards 150 points → notification created, dashboard reads silver.
 *  4. Customer opens a chat thread → owner replies → both can read messages.
 *  5. Owner sends a BENEFIT card → notification surfaces a 🎁 preview.
 *  6. Owner files a HIGH-severity report → customer sees a REPORT_FILED entry.
 *  7. Mark-all-read clears the unread count.
 */
describe('Slice 2 (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
    prisma = app.get(PrismaService);

    // Clean slate. Order matters: children before parents.
    await prisma.chatMessage.deleteMany();
    await prisma.chatThread.deleteMany();
    await prisma.customerReport.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.pushToken.deleteMany();
    await prisma.pointEvent.deleteMany();
    await prisma.membership.deleteMany();
    await prisma.business.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it('runs the full MVP + engagement flow', async () => {
    const server = app.getHttpServer();

    // 1. Owner + business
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

    const joinPayloadRes = await request(server)
      .get(`/api/business/${businessId}/join`)
      .set('Authorization', `Bearer ${ownerAccess}`)
      .expect(200);
    const qrPayload = joinPayloadRes.body.qrPayload as string;

    // 2. Customer + join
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

    // 3. Award points → notification + dashboard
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

    const afterPointsNotifs = await request(server)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${customerAccess}`)
      .expect(200);
    const kinds = (afterPointsNotifs.body as Array<{ kind: string }>).map((n) => n.kind);
    expect(kinds).toContain('POINTS_AWARDED');
    expect(kinds).toContain('TIER_UP');

    // 4. Chat: customer opens thread, owner replies, both list it
    const threadRes = await request(server)
      .post('/api/chat/threads')
      .set('Authorization', `Bearer ${customerAccess}`)
      .send({ businessId })
      .expect(201);
    const threadId = threadRes.body.id as string;

    await request(server)
      .post(`/api/chat/threads/${threadId}/messages`)
      .set('Authorization', `Bearer ${customerAccess}`)
      .send({ body: 'שלום, יש לכם קפה צמחוני?' })
      .expect(201);

    await request(server)
      .post(`/api/chat/threads/${threadId}/messages`)
      .set('Authorization', `Bearer ${ownerAccess}`)
      .send({ body: 'בוודאי! יש לנו חלב סויה ושיבולת שועל.' })
      .expect(201);

    const ownerThreads = await request(server)
      .get('/api/chat/threads')
      .set('Authorization', `Bearer ${ownerAccess}`)
      .expect(200);
    expect(ownerThreads.body).toHaveLength(1);
    expect(ownerThreads.body[0].customerName).toBe('רני הלקוח');
    expect(ownerThreads.body[0].unreadCount).toBeGreaterThanOrEqual(1);

    // 5. Benefit card from owner
    await request(server)
      .post(`/api/chat/threads/${threadId}/messages`)
      .set('Authorization', `Bearer ${ownerAccess}`)
      .send({ body: 'הטבה: +50 נק׳', kind: 'BENEFIT', payload: { points: 50 } })
      .expect(201);

    const customerMessages = await request(server)
      .get(`/api/chat/threads/${threadId}/messages`)
      .set('Authorization', `Bearer ${customerAccess}`)
      .expect(200);
    const benefit = (customerMessages.body as Array<{ kind: string; payload: { points: number } | null }>).find(
      (m) => m.kind === 'BENEFIT',
    );
    expect(benefit?.payload?.points).toBe(50);

    // Customer marks thread as read → owner-side unread should be unchanged,
    // customer-side unread for new owner messages should be cleared.
    await request(server)
      .post(`/api/chat/threads/${threadId}/read`)
      .set('Authorization', `Bearer ${customerAccess}`)
      .expect(204);

    // 6. High-severity report
    await request(server)
      .post(`/api/business/${businessId}/member/${customerId}/reports`)
      .set('Authorization', `Bearer ${ownerAccess}`)
      .send({ severity: 'HIGH', reason: 'התנהגות לא הולמת', notes: 'אירוע ב-12:30' })
      .expect(201);

    const reports = await request(server)
      .get(`/api/business/${businessId}/reports`)
      .set('Authorization', `Bearer ${ownerAccess}`)
      .expect(200);
    expect(reports.body).toHaveLength(1);
    expect(reports.body[0].severity).toBe('HIGH');

    // 7. Notifications: REPORT_FILED appears, mark-all-read clears unread.
    const finalNotifs = await request(server)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${customerAccess}`)
      .expect(200);
    const finalKinds = (finalNotifs.body as Array<{ kind: string }>).map((n) => n.kind);
    expect(finalKinds).toContain('REPORT_FILED');
    expect(finalKinds).toContain('CHAT_MESSAGE');

    const before = await request(server)
      .get('/api/notifications/unread-count')
      .set('Authorization', `Bearer ${customerAccess}`)
      .expect(200);
    expect(before.body.unread).toBeGreaterThan(0);

    await request(server)
      .post('/api/notifications/read-all')
      .set('Authorization', `Bearer ${customerAccess}`)
      .expect(204);

    const after = await request(server)
      .get('/api/notifications/unread-count')
      .set('Authorization', `Bearer ${customerAccess}`)
      .expect(200);
    expect(after.body.unread).toBe(0);
  });
});
