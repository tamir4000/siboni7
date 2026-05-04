import React, { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import type { ClubSummary } from '@siboni7/contracts';
import { Button, Screen, colors, fontSize, radius, spacing } from '@siboni7/ui';
import { api } from '@/api/client';
import { t } from '@/i18n';

export default function Scan() {
  const router = useRouter();
  const [perm, requestPerm] = useCameraPermissions();
  const [busy, setBusy] = useState(false);
  const handled = useRef(false);

  useEffect(() => {
    if (perm && !perm.granted && perm.canAskAgain) {
      void requestPerm();
    }
  }, [perm, requestPerm]);

  const onScan = async (qrPayload: string) => {
    if (handled.current || busy) return;
    handled.current = true;
    setBusy(true);
    try {
      const res = await api.post<ClubSummary>('/business/join', { qrPayload });
      router.replace({ pathname: '/club/[id]', params: { id: res.data.membershipId } });
    } catch (err) {
      handled.current = false;
      Alert.alert(t('common.error'), (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!perm) {
    return (
      <Screen>
        <Text style={styles.body}>{t('common.loading')}</Text>
      </Screen>
    );
  }

  if (!perm.granted) {
    return (
      <Screen>
        <Text style={styles.body}>{t('scan.permissionDenied')}</Text>
        <Button label={t('scan.openSettings')} onPress={() => requestPerm()} variant="secondary" />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <View style={styles.cameraWrap}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => void onScan(data)}
        />
        <View pointerEvents="none" style={styles.frame} />
      </View>
      <View style={styles.bottom}>
        <Text style={styles.title}>{t('scan.title')}</Text>
        <Text style={styles.body}>{t('scan.instruction')}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cameraWrap: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  frame: {
    width: 240,
    height: 240,
    borderColor: colors.primary,
    borderWidth: 2,
    borderRadius: radius.lg,
  },
  bottom: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
    textAlign: 'right',
  },
  body: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: 'right',
  },
});
