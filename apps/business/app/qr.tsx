import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import type { BusinessJoinPayload, BusinessSummary } from '@siboni7/contracts';
import { Card, Screen, colors, fontSize, spacing } from '@siboni7/ui';
import { api } from '@/api/client';
import { t } from '@/i18n';

export default function QrScreen() {
  const [payload, setPayload] = useState<BusinessJoinPayload | null>(null);
  const [businessName, setBusinessName] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const me = await api.get<BusinessSummary>('/business/me');
        setBusinessName(me.data.name);
        const p = await api.get<BusinessJoinPayload>(`/business/${me.data.id}/join`);
        setPayload(p.data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading || !payload) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.title}>{t('qr.title')}</Text>
      <Text style={styles.business}>{businessName}</Text>
      <Card style={styles.qrCard}>
        <View style={styles.qrWrap}>
          <QRCode value={payload.qrPayload} size={240} backgroundColor="#FFFFFF" color="#0B1226" />
        </View>
      </Card>
      <Text style={styles.body}>{t('qr.instruction')}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800', textAlign: 'right' },
  business: { color: colors.textMuted, fontSize: fontSize.md, textAlign: 'right' },
  qrCard: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xl },
  qrWrap: { backgroundColor: '#FFFFFF', padding: spacing.md, borderRadius: 12 },
  body: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'right' },
});
