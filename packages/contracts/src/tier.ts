export const TIERS = [
  { id: 'bronze', name: 'ארד', min: 0 },
  { id: 'silver', name: 'כסף', min: 100 },
  { id: 'gold', name: 'זהב', min: 500 },
  { id: 'platinum', name: 'פלטינה', min: 1500 },
  { id: 'diamond', name: 'יהלום', min: 5000 },
  { id: 'king', name: 'מלך', min: 12000 },
  { id: 'legend', name: 'אגדה', min: 25000 },
  { id: 'champion', name: 'אלוף', min: 50000 },
] as const;

export type TierId = (typeof TIERS)[number]['id'];
export type Tier = (typeof TIERS)[number];

export function tierFor(points: number): Tier {
  const reversed = [...TIERS].reverse();
  const match = reversed.find((t) => points >= t.min);
  return match ?? TIERS[0];
}

export function nextTier(points: number): Tier | null {
  const current = tierFor(points);
  const idx = TIERS.findIndex((t) => t.id === current.id);
  return TIERS[idx + 1] ?? null;
}
