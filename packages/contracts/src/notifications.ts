import { z } from 'zod';

export const NotificationKind = z.enum([
  'POINTS_AWARDED',
  'TIER_UP',
  'CHAT_MESSAGE',
  'CAMPAIGN',
  'REPORT_FILED',
  'SYSTEM',
]);
export type NotificationKind = z.infer<typeof NotificationKind>;

export interface NotificationView {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  payload: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
}

export const PushPlatform = z.enum(['ios', 'android', 'web']);
export type PushPlatform = z.infer<typeof PushPlatform>;

export const RegisterPushTokenDto = z.object({
  token: z.string().min(8).max(512),
  platform: PushPlatform,
});
export type RegisterPushTokenDto = z.infer<typeof RegisterPushTokenDto>;

export interface UnreadCount {
  unread: number;
}
