import { z } from 'zod';

export const CreateBusinessDto = z.object({
  name: z.string().min(2).max(80),
});
export type CreateBusinessDto = z.infer<typeof CreateBusinessDto>;

export interface BusinessSummary {
  id: string;
  name: string;
  ownerId: string;
  memberCount: number;
  createdAt: string;
}

export interface BusinessJoinPayload {
  businessId: string;
  qrPayload: string;
}
