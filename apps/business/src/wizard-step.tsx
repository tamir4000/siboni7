import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '@siboni7/ui';

export function StepHeader({ stepIndex, total, title }: { stepIndex: number; total: number; title: string }) {
  return (
    <View style={styles.headerWrap}>
      <View style={styles.dots}>
        {Array.from({ length: total }).map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i <= stepIndex - 1 ? styles.dotActive : styles.dotInactive]}
          />
        ))}
      </View>
      <Text style={styles.stepLabel}>שלב {stepIndex} מתוך {total}</Text>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

export function Field({
  label,
  value,
  onChange,
  secure,
  keyboardType,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  secure?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        secureTextEntry={secure}
        autoCapitalize="none"
        keyboardType={keyboardType ?? 'default'}
        style={styles.input}
        placeholderTextColor={colors.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrap: { gap: spacing.sm, marginBottom: spacing.lg },
  dots: { flexDirection: 'row-reverse', gap: spacing.xs },
  dot: { height: 4, flex: 1, borderRadius: radius.pill },
  dotActive: { backgroundColor: colors.primary },
  dotInactive: { backgroundColor: colors.border },
  stepLabel: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'right' },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800', textAlign: 'right' },
  field: { gap: spacing.xs, marginBottom: spacing.md },
  fieldLabel: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'right' },
  input: {
    backgroundColor: colors.bgElevated,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
    textAlign: 'right',
    fontSize: fontSize.md,
  },
});
