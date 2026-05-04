import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ChatThreadView, ClubSummary, DashboardSummary, PointEvent } from '@siboni7/contracts';
import { Button, Card, Screen, TierBadge, colors, fontSize, spacing } from '@siboni7/ui';
import { api } from '@/api/client';
import { t } from '@/i18n';

export default function ClubDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [club, setClub] = useState<ClubSummary | null>(null);
  const [events, setEvents] = useState<PointEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [openingChat, setOpeningChat] = useState(false);

  const openChat = async (businessId: string, businessName: string) => {
    setOpeningChat(true);
    try {
      const res = await api.post<ChatThreadView>('/chat/threads', { businessId });
      router.push({ pathname: '/chat/[threadId]', params: { threadId: res.data.id, name: businessName } });
    } finally {
      setOpeningChat(false);
    }
  };

  useEffect(() => {
    void (async () => {
      try {
        const [clubsRes, dashRes] = await Promise.all([
          api.get<ClubSummary[]>('/user/me/clubs'),
          api.get<DashboardSummary>('/user/me/dashboard'),
        ]);
        const found = clubsRes.data.find((c) => c.membershipId === id) ?? null;
        setClub(found);
        setEvents(found ? dashRes.data.recentEvents.filter((e) => e.businessId === found.businessId) : []);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  if (!club) {
    return (
      <Screen>
        <Text style={styles.error}>{t('common.error')}</Text>
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={events}
        keyExtractor={(e) => e.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>{club.businessName}</Text>
            <Card>
              <Text style={styles.label}>{t('club.myPoints')}</Text>
              <Text style={styles.points}>{club.totalPoints.toLocaleString('he-IL')}</Text>
              <View style={styles.tierRow}>
                <Text style={styles.label}>{t('club.tier')}</Text>
                <TierBadge tier={club.tier} size="md" />
              </View>
            </Card>
            <Button
              label={t('club.openChat')}
              variant="secondary"
              loading={openingChat}
              onPress={() => openChat(club.businessId, club.businessName)}
            />
            <Text style={styles.section}>{t('club.recentActivity')}</Text>
          </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>{t('club.empty')}</Text>}
        renderItem={({ item }) => (
          <Card style={styles.event}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eventReason}>{item.reason ?? '—'}</Text>
              <Text style={styles.eventDate}>{new Date(item.createdAt).toLocaleString('he-IL')}</Text>
            </View>
            <Text style={[styles.delta, { color: item.delta >= 0 ? colors.success : colors.danger }]}>
              {item.delta > 0 ? `+${item.delta}` : item.delta}
            </Text>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md },
  header: { gap: spacing.lg, marginBottom: spacing.md },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800', textAlign: 'right' },
  label: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'right' },
  points: { color: colors.text, fontSize: 40, fontWeight: '800', textAlign: 'right', marginVertical: spacing.sm },
  tierRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  section: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700', textAlign: 'right' },
  empty: { color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
  event: { flexDirection: 'row-reverse', alignItems: 'center', gap: spacing.md },
  eventReason: { color: colors.text, fontSize: fontSize.md, textAlign: 'right' },
  eventDate: { color: colors.textMuted, fontSize: fontSize.xs, textAlign: 'right' },
  delta: { fontSize: fontSize.lg, fontWeight: '800' },
  error: { color: colors.danger, textAlign: 'center' },
});
