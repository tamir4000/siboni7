import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ReportSeverity, type CustomerReportView } from '@siboni7/contracts';
import { Button, Card, Screen, colors, fontSize, radius, spacing } from '@siboni7/ui';
import { api } from '@/api/client';
import { t } from '@/i18n';

const SEVERITIES: { id: 'LOW' | 'MEDIUM' | 'HIGH'; label: string; tint: string }[] = [
  { id: 'LOW', label: 'נמוכה', tint: colors.warning },
  { id: 'MEDIUM', label: 'בינונית', tint: '#F97316' },
  { id: 'HIGH', label: 'גבוהה', tint: colors.danger },
];

export default function ReportMember() {
  const { uid, businessId } = useLocalSearchParams<{ uid: string; businessId: string }>();
  const router = useRouter();
  const [severity, setSeverity] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!businessId || !uid) return;
    const parsed = ReportSeverity.safeParse(severity);
    if (!parsed.success || reason.trim().length < 3) {
      Alert.alert(t('common.error'), 'יש לבחור חומרה ולמלא סיבה');
      return;
    }
    setBusy(true);
    try {
      await api.post<CustomerReportView>(`/business/${businessId}/member/${uid}/reports`, {
        severity,
        reason: reason.trim(),
        notes: notes.trim() || undefined,
      });
      router.back();
    } catch (err) {
      Alert.alert(t('common.error'), (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.title}>{t('report.title')}</Text>
      <Card>
        <Text style={styles.label}>{t('report.severity')}</Text>
        <View style={styles.row}>
          {SEVERITIES.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => setSeverity(s.id)}
              style={[
                styles.chip,
                { borderColor: s.tint },
                severity === s.id ? { backgroundColor: s.tint } : null,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: severity === s.id ? colors.bg : s.tint, fontWeight: '700' },
                ]}
              >
                {s.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>
      <View style={styles.field}>
        <Text style={styles.label}>{t('report.reason')}</Text>
        <TextInput
          value={reason}
          onChangeText={setReason}
          style={styles.input}
          placeholderTextColor={colors.textMuted}
          maxLength={80}
        />
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>{t('report.notes')}</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          style={[styles.input, styles.multiline]}
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={500}
        />
      </View>
      <Button label={t('report.submit')} onPress={submit} loading={busy} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800', textAlign: 'right' },
  label: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'right' },
  row: { flexDirection: 'row-reverse', gap: spacing.sm, marginTop: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipText: { fontSize: fontSize.sm },
  field: { gap: spacing.xs },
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
  multiline: { minHeight: 80, textAlignVertical: 'top' },
});
