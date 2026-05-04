import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import type { ChatMessageView } from '@siboni7/contracts';
import { Screen, colors, fontSize, radius, spacing } from '@siboni7/ui';
import { api } from '@/api/client';
import { t } from '@/i18n';

const BENEFIT_PRESETS = [25, 50, 100];

export default function ChatDetail() {
  const { threadId, name } = useLocalSearchParams<{ threadId: string; name?: string }>();
  const [messages, setMessages] = useState<ChatMessageView[]>([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList<ChatMessageView>>(null);

  const load = useCallback(async () => {
    const res = await api.get<ChatMessageView[]>(`/chat/threads/${threadId}/messages`);
    setMessages(res.data);
  }, [threadId]);

  useEffect(() => {
    void (async () => {
      try {
        await load();
        await api.post(`/chat/threads/${threadId}/read`).catch(() => undefined);
      } finally {
        setLoading(false);
      }
    })();
  }, [load, threadId]);

  const send = useCallback(async () => {
    const trimmed = body.trim();
    if (!trimmed) return;
    setSending(true);
    try {
      const res = await api.post<ChatMessageView>(`/chat/threads/${threadId}/messages`, {
        body: trimmed,
        kind: 'TEXT',
      });
      setMessages((prev) => [...prev, res.data]);
      setBody('');
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    } finally {
      setSending(false);
    }
  }, [body, threadId]);

  const sendBenefit = useCallback(
    async (points: number) => {
      setSending(true);
      try {
        const res = await api.post<ChatMessageView>(`/chat/threads/${threadId}/messages`, {
          body: `הטבה: +${points} נקודות`,
          kind: 'BENEFIT',
          payload: { points },
        });
        setMessages((prev) => [...prev, res.data]);
      } catch (err) {
        Alert.alert(t('common.error'), (err as Error).message);
      } finally {
        setSending(false);
      }
    },
    [threadId],
  );

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: name ?? '', headerShown: true }} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <MessageBubble msg={item} />}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        />
        <View style={styles.benefitRow}>
          {BENEFIT_PRESETS.map((p) => (
            <Pressable key={p} onPress={() => sendBenefit(p)} style={styles.benefitBtn} disabled={sending}>
              <Text style={styles.benefitText}>🎁 +{p}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.inputRow}>
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder={t('chat.placeholder')}
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            multiline
          />
          <Pressable
            onPress={send}
            disabled={sending || !body.trim()}
            style={[styles.sendBtn, sending || !body.trim() ? styles.sendBtnDisabled : null]}
          >
            <Text style={styles.sendText}>{t('common.send')}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

function MessageBubble({ msg }: { msg: ChatMessageView }) {
  const isMine = msg.senderRole === 'OWNER';
  const isBenefit = msg.kind === 'BENEFIT';
  const points = (msg.payload as { points?: number } | null)?.points;
  return (
    <View style={[styles.bubbleRow, isMine ? styles.rowMine : styles.rowTheirs]}>
      <View
        style={[
          styles.bubble,
          isMine ? styles.bubbleMine : styles.bubbleTheirs,
          isBenefit ? styles.bubbleBenefit : null,
        ]}
      >
        {isBenefit ? (
          <>
            <Text style={styles.benefitTitle}>{t('chat.benefitTitle')}</Text>
            {typeof points === 'number' ? (
              <Text style={styles.benefitPoints}>+{points.toLocaleString('he-IL')} נק'</Text>
            ) : null}
            <Text style={styles.bodyText}>{msg.body}</Text>
          </>
        ) : (
          <Text style={styles.bodyText}>{msg.body}</Text>
        )}
        <Text style={styles.time}>{new Date(msg.createdAt).toLocaleTimeString('he-IL').slice(0, 5)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.md, gap: spacing.sm },
  bubbleRow: { flexDirection: 'row' },
  rowMine: { justifyContent: 'flex-end' },
  rowTheirs: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '78%',
    padding: spacing.md,
    borderRadius: radius.lg,
    gap: spacing.xs,
  },
  bubbleMine: { backgroundColor: colors.primary },
  bubbleTheirs: { backgroundColor: colors.bgElevated, borderColor: colors.border, borderWidth: 1 },
  bubbleBenefit: { borderColor: colors.warning, borderWidth: 1 },
  benefitTitle: { color: colors.warning, fontWeight: '800', textAlign: 'right' },
  benefitPoints: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800', textAlign: 'right' },
  bodyText: { color: colors.text, fontSize: fontSize.md, textAlign: 'right' },
  time: { color: colors.textMuted, fontSize: fontSize.xs, textAlign: 'right' },
  benefitRow: {
    flexDirection: 'row-reverse',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  benefitBtn: {
    backgroundColor: colors.bgElevated,
    borderColor: colors.warning,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  benefitText: { color: colors.warning, fontWeight: '700' },
  inputRow: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
    gap: spacing.sm,
    padding: spacing.md,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    backgroundColor: colors.bg,
  },
  input: {
    flex: 1,
    backgroundColor: colors.bgElevated,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    textAlign: 'right',
    maxHeight: 120,
  },
  sendBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendText: { color: colors.bg, fontWeight: '800' },
});
