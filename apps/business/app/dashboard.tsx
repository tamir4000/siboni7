import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Link, useFocusEffect } from 'expo-router';
import type { BusinessSummary } from '@siboni7/contracts';
import { Button, Card, Screen, colors, fontSize, spacing } from '@siboni7/ui';
import { api } from '@/api/client';
import { t } from '@/i18n';

export default function Dashboard() {
  const [business, setBusiness] = useState<BusinessSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await api.get<BusinessSummary>('/business/me');
    setBusiness(res.data);
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        await load();
      } finally {
        setLoading(false);
      }
    })();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  if (!business) {
    return (
      <Screen>
        <Text style={styles.label}>{t('common.error')}</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.title}>{business.name}</Text>
      <Card>
        <Text style={styles.label}>{t('dashboard.members')}</Text>
        <Text style={styles.metric}>{business.memberCount.toLocaleString('he-IL')}</Text>
      </Card>
      <View style={styles.actions}>
        <Link href="/qr" asChild>
          <Button label={t('dashboard.qrCta')} onPress={() => undefined} />
        </Link>
        <Link href="/members" asChild>
          <Button label={t('dashboard.membersCta')} variant="secondary" onPress={() => undefined} />
        </Link>
        <Link href="/messages" asChild>
          <Button label={t('dashboard.messagesCta')} variant="secondary" onPress={() => undefined} />
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: fontSize.xxl, fontWeight: '800', textAlign: 'right' },
  label: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'right' },
  metric: { color: colors.text, fontSize: 40, fontWeight: '800', textAlign: 'right', marginTop: spacing.sm },
  actions: { gap: spacing.md, marginTop: spacing.lg },
});
