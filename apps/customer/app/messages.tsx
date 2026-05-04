import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Link, useFocusEffect } from 'expo-router';
import type { ChatThreadView } from '@siboni7/contracts';
import { Card, Screen, colors, fontSize, radius, spacing } from '@siboni7/ui';
import { api } from '@/api/client';
import { t } from '@/i18n';

export default function Messages() {
  const [threads, setThreads] = useState<ChatThreadView[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const res = await api.get<ChatThreadView[]>('/chat/threads');
    setThreads(res.data);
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
      <Text style={styles.title}>{t('messages.title')}</Text>
      <FlatList
        data={threads}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={<Text style={styles.empty}>{t('messages.empty')}</Text>}
        renderItem={({ item }) => (
          <Link href={{ pathname: '/chat/[threadId]', params: { threadId: item.id, name: item.businessName } }} asChild>
            <Card style={styles.item}>
              <View style={styles.itemTop}>
                <Text style={styles.itemTitle}>{item.businessName}</Text>
                {item.unreadCount > 0 ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.unreadCount}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.preview} numberOfLines={1}>
                {item.lastMessagePreview ?? '—'}
              </Text>
            </Card>
          </Link>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: '800',
    textAlign: 'right',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  list: { padding: spacing.lg, gap: spacing.sm },
  empty: { color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
  item: { gap: spacing.xs },
  itemTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  itemTitle: { color: colors.text, fontSize: fontSize.md, fontWeight: '700', textAlign: 'right' },
  preview: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'right' },
  badge: {
    backgroundColor: colors.primary,
    minWidth: 24,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  badgeText: { color: colors.bg, fontSize: fontSize.xs, fontWeight: '800' },
});
