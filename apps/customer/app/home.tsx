import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Link, useFocusEffect } from 'expo-router';
import type { ClubSummary, DashboardSummary } from '@siboni7/contracts';
import { Button, Card, Screen, TierBadge, colors, fontSize, spacing } from '@siboni7/ui';
import { api } from '@/api/client';
import { t } from '@/i18n';

export default function Home() {
  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [clubs, setClubs] = useState<ClubSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [d, c] = await Promise.all([
      api.get<DashboardSummary>('/user/me/dashboard').then((r) => r.data),
      api.get<ClubSummary[]>('/user/me/clubs').then((r) => r.data),
    ]);
    setDashboard(d);
    setClubs(c);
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

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  if (loading || !dashboard) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={clubs}
        keyExtractor={(c) => c.membershipId}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <Card>
              <Text style={styles.label}>{t('home.totalPoints')}</Text>
              <Text style={styles.points}>{dashboard.totalPoints.toLocaleString('he-IL')}</Text>
              <View style={styles.tierRow}>
                <Text style={styles.label}>{t('home.myTier')}</Text>
                <TierBadge tier={dashboard.tier} size="lg" />
              </View>
              {dashboard.nextTier && dashboard.pointsToNextTier !== null ? (
                <Text style={styles.nextTier}>
                  {t('home.nextTier')}: {dashboard.pointsToNextTier.toLocaleString('he-IL')}
                </Text>
              ) : null}
            </Card>
            <Link href="/scan" asChild>
              <Button label={t('home.scanCta')} onPress={() => undefined} />
            </Link>
            <View style={styles.quickRow}>
              <Link href="/inbox" asChild>
                <Button label={t('home.inboxCta')} variant="secondary" onPress={() => undefined} />
              </Link>
              <Link href="/messages" asChild>
                <Button label={t('home.messagesCta')} variant="secondary" onPress={() => undefined} />
              </Link>
            </View>
            <Text style={styles.sectionTitle}>{t('home.myClubs')}</Text>
          </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>{t('home.noClubs')}</Text>}
        renderItem={({ item }) => (
          <Link href={{ pathname: '/club/[id]', params: { id: item.membershipId } }} asChild>
            <Card style={styles.clubCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.clubName}>{item.businessName}</Text>
                <Text style={styles.clubPoints}>
                  {item.totalPoints.toLocaleString('he-IL')} נק'
                </Text>
              </View>
              <TierBadge tier={item.tier} size="sm" />
            </Card>
          </Link>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  headerWrap: {
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  label: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: 'right',
  },
  points: {
    color: colors.text,
    fontSize: 48,
    fontWeight: '800',
    textAlign: 'right',
    marginVertical: spacing.sm,
  },
  tierRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  nextTier: {
    color: colors.primary,
    fontSize: fontSize.sm,
    textAlign: 'right',
    marginTop: spacing.sm,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
    textAlign: 'right',
  },
  empty: {
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  clubCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
  },
  clubName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
    textAlign: 'right',
  },
  clubPoints: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: 'right',
  },
  quickRow: {
    flexDirection: 'row-reverse',
    gap: spacing.md,
  },
});
