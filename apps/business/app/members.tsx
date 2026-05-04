import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Link, useFocusEffect } from 'expo-router';
import type { BusinessSummary, MembershipSummary } from '@siboni7/contracts';
import { Card, Screen, TierBadge, colors, fontSize, spacing } from '@siboni7/ui';
import { api } from '@/api/client';
import { t } from '@/i18n';

export default function MembersScreen() {
  const [members, setMembers] = useState<MembershipSummary[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const me = await api.get<BusinessSummary>('/business/me');
    setBusinessId(me.data.id);
    const list = await api.get<MembershipSummary[]>(`/business/${me.data.id}/members`);
    setMembers(list.data);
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

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={members}
        keyExtractor={(m) => m.membershipId}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListHeaderComponent={<Text style={styles.title}>{t('members.title')}</Text>}
        ListEmptyComponent={<Text style={styles.empty}>{t('members.empty')}</Text>}
        renderItem={({ item }) => (
          <Link
            href={{
              pathname: '/member/[uid]',
              params: { uid: item.userId, businessId: businessId ?? '' },
            }}
            asChild
          >
            <Card style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.displayName}</Text>
                <Text style={styles.points}>{item.totalPoints.toLocaleString('he-IL')} נק'</Text>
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
  list: { padding: spacing.lg, gap: spacing.md },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800', textAlign: 'right', marginBottom: spacing.md },
  empty: { color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
  row: { flexDirection: 'row-reverse', alignItems: 'center', gap: spacing.md },
  name: { color: colors.text, fontSize: fontSize.md, fontWeight: '700', textAlign: 'right' },
  points: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'right' },
});
