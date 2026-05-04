import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TIERS, type TierId } from '@siboni7/contracts';
import { colors, fontSize, radius, spacing } from './theme';

interface TierBadgeProps {
  tier: TierId;
  size?: 'sm' | 'md' | 'lg';
}

export function TierBadge({ tier, size = 'md' }: TierBadgeProps) {
  const meta = TIERS.find((t) => t.id === tier) ?? TIERS[0];
  const accent = colors.tier[tier];
  const padV = size === 'sm' ? spacing.xs : size === 'lg' ? spacing.md : spacing.sm;
  const padH = size === 'sm' ? spacing.sm : size === 'lg' ? spacing.lg : spacing.md;
  const fSize = size === 'sm' ? fontSize.xs : size === 'lg' ? fontSize.md : fontSize.sm;

  return (
    <View
      style={[
        styles.badge,
        {
          paddingVertical: padV,
          paddingHorizontal: padH,
          borderColor: accent,
        },
      ]}
    >
      <Text style={[styles.label, { color: accent, fontSize: fSize }]}>{meta.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  label: {
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
