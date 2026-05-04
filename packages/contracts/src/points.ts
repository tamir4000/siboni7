import { z } from 'zod';
import type { TierId } from './tier';

export const AwardPointsDto = z.object({
  delta: z.number().int().refine((n) => n !== 0, 'delta must be non-zero'),
  reason: z.string().max(140).optional(),
});
export type AwardPointsDto = z.infer<typeof AwardPointsDto>;

export interface PointEvent {
  id: string;
  delta: number;
  reason: string | null;
  createdAt: string;
  businessId: string;
  businessName: string;
}

export interface DashboardSummary {
  totalPoints: number;
  tier: TierId;
  nextTier: TierId | null;
  pointsToNextTier: number | null;
  clubCount: number;
  recentEvents: PointEvent[];
}
