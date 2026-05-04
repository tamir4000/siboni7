import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NotificationView } from '@siboni7/contracts';
import { Card, Screen, colors, fontSize, spacing } from '@siboni7/ui';
import { api } from '@/api/client';
import { t } from '@/i18n';

export default function Inbox() {
  const [items, setItems] = useState<NotificationView[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const res = await api.get<NotificationView[]>('/notifications');
    setItems(res.data);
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

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  const markAllRead = useCallback(async () => {
    await api.post('/notifications/read-all');
    await load();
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
      <View style={styles.header}>
        <Text style={styles.title}>{t('inbox.title')}</Text>
        {items.some((n) => !n.readAt) ? (
          <Pressable onPress={markAllRead}>
            <Text style={styles.action}>{t('inbox.markAllRead')}</Text>
          </Pressable>
        ) : null}
      </View>
      <FlatList
        data={items}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={<Text style={styles.empty}>{t('inbox.empty')}</Text>}
        renderItem={({ item }) => (
          <Card style={[styles.item, item.readAt ? styles.itemRead : null]}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemBody}>{item.body}</Text>
            <Text style={styles.itemTime}>{new Date(item.createdAt).toLocaleString('he-IL')}</Text>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800', textAlign: 'right' },
  action: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '600' },
  list: { padding: spacing.lg, gap: spacing.sm },
  empty: { color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
  item: { gap: spacing.xs },
  itemRead: { opacity: 0.55 },
  itemTitle: { color: colors.text, fontSize: fontSize.md, fontWeight: '700', textAlign: 'right' },
  itemBody: { color: colors.text, fontSize: fontSize.sm, textAlign: 'right' },
  itemTime: { color: colors.textMuted, fontSize: fontSize.xs, textAlign: 'right' },
});
