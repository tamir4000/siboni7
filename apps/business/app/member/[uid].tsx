import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import type { BusinessSummary, MembershipSummary } from '@siboni7/contracts';
import { Button, Card, Screen, TierBadge, colors, fontSize, radius, spacing } from '@siboni7/ui';
import { api } from '@/api/client';
import { t } from '@/i18n';

const QUICK_PICKS = [10, 25, 50, 100];

export default function MemberDetail() {
  const { uid, businessId } = useLocalSearchParams<{ uid: string; businessId: string }>();
  const router = useRouter();

  const [member, setMember] = useState<MembershipSummary | null>(null);
  const [resolvedBusinessId, setResolvedBusinessId] = useState<string | null>(businessId ?? null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        let bid = businessId;
        if (!bid) {
          const me = await api.get<BusinessSummary>('/business/me');
          bid = me.data.id;
          setResolvedBusinessId(bid);
        }
        const members = await api.get<MembershipSummary[]>(`/business/${bid}/members`);
        setMember(members.data.find((m) => m.userId === uid) ?? null);
      } finally {
        setLoading(false);
      }
    })();
  }, [businessId, uid]);

  const award = async (delta: number) => {
    if (!resolvedBusinessId || !uid) return;
    setBusy(true);
    try {
      await api.post(`/business/${resolvedBusinessId}/member/${uid}/points`, {
        delta,
        reason: reason.trim() || undefined,
      });
      router.back();
    } catch (err) {
      Alert.alert(t('common.error'), (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  if (!member) {
    return (
      <Screen>
        <Text style={styles.error}>{t('common.error')}</Text>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={styles.title}>{member.displayName}</Text>
      <Card>
        <Text style={styles.label}>{t('memberDetail.balance')}</Text>
        <Text style={styles.points}>{member.totalPoints.toLocaleString('he-IL')}</Text>
        <View style={styles.tierRow}>
          <Text style={styles.label}>{t('members.tier')}</Text>
          <TierBadge tier={member.tier} size="md" />
        </View>
      </Card>
      <View style={styles.field}>
        <Text style={styles.label}>{t('memberDetail.reasonLabel')}</Text>
        <TextInput
          value={reason}
          onChangeText={setReason}
          style={styles.input}
          placeholderTextColor={colors.textMuted}
        />
      </View>
      <Text style={styles.section}>{t('memberDetail.awardPoints')}</Text>
      <View style={styles.row}>
        {QUICK_PICKS.map((n) => (
          <Button key={`add-${n}`} label={`+${n}`} onPress={() => award(n)} loading={busy} />
        ))}
      </View>
      <Text style={styles.section}>{t('memberDetail.deductPoints')}</Text>
      <View style={styles.row}>
        {QUICK_PICKS.map((n) => (
          <Button
            key={`sub-${n}`}
            label={`−${n}`}
            variant="secondary"
            onPress={() => award(-n)}
            loading={busy}
          />
        ))}
      </View>
      {resolvedBusinessId && uid ? (
        <Link
          href={{
            pathname: '/member/[uid]/report',
            params: { uid, businessId: resolvedBusinessId },
          }}
          asChild
        >
          <Button label={t('memberDetail.reportCta')} variant="secondary" onPress={() => undefined} />
        </Link>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800', textAlign: 'right' },
  label: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'right' },
  points: { color: colors.text, fontSize: 40, fontWeight: '800', textAlign: 'right', marginVertical: spacing.sm },
  tierRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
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
  section: { color: colors.text, fontSize: fontSize.md, fontWeight: '700', textAlign: 'right', marginTop: spacing.sm },
  row: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: spacing.sm },
  error: { color: colors.danger, textAlign: 'center' },
});
