import { z } from 'zod';
import type { TierId } from './tier';

export const JoinBusinessDto = z.object({
  qrPayload: z.string().min(8),
});
export type JoinBusinessDto = z.infer<typeof JoinBusinessDto>;

export interface MembershipSummary {
  membershipId: string;
  userId: string;
  displayName: string;
  joinedAt: string;
  totalPoints: number;
  tier: TierId;
}

export interface ClubSummary {
  membershipId: string;
  businessId: string;
  businessName: string;
  totalPoints: number;
  tier: TierId;
  joinedAt: string;
}
