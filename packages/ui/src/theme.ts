/**
 * Palette pulled from the spec: dark navy background, cyan accent for primary
 * actions, magenta for secondary, plus tier-coloured highlights. Numeric values
 * intentionally kept open so screens can compose them without imports.
 */
export const colors = {
  bg: '#0B1226',
  bgElevated: '#141C36',
  border: '#1F2A4A',
  text: '#E8ECF7',
  textMuted: '#9AA3BD',
  primary: '#22D3EE',
  primaryPressed: '#0EA5B7',
  danger: '#F43F5E',
  warning: '#F59E0B',
  success: '#10B981',
  tier: {
    bronze: '#C97B3F',
    silver: '#C7CDD8',
    gold: '#F4C13A',
    platinum: '#9AC0DE',
    diamond: '#9AE6F4',
    king: '#A78BFA',
    legend: '#F472B6',
    champion: '#FACC15',
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 26,
  xxl: 34,
} as const;
