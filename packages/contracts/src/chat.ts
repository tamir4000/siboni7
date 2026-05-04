import { z } from 'zod';

export const ChatKind = z.enum(['TEXT', 'BENEFIT']);
export type ChatKind = z.infer<typeof ChatKind>;

export const SendChatMessageDto = z
  .object({
    body: z.string().min(1).max(2000),
    kind: ChatKind.default('TEXT'),
    payload: z
      .object({
        points: z.number().int().optional(),
        reason: z.string().max(140).optional(),
      })
      .optional(),
  })
  .superRefine((val, ctx) => {
    if (val.kind === 'BENEFIT' && !val.payload?.points) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'BENEFIT messages must include payload.points',
        path: ['payload', 'points'],
      });
    }
  });
export type SendChatMessageDto = z.infer<typeof SendChatMessageDto>;

export const OpenChatThreadDto = z.object({
  businessId: z.string().min(1),
});
export type OpenChatThreadDto = z.infer<typeof OpenChatThreadDto>;

export interface ChatMessageView {
  id: string;
  threadId: string;
  senderId: string;
  senderRole: 'CUSTOMER' | 'OWNER';
  body: string;
  kind: ChatKind;
  payload: Record<string, unknown> | null;
  createdAt: string;
}

export interface ChatThreadView {
  id: string;
  businessId: string;
  businessName: string;
  customerId: string;
  customerName: string;
  lastMessageAt: string | null;
  lastMessagePreview: string | null;
  unreadCount: number;
}
