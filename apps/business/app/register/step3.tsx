import React, { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Screen, colors, fontSize, spacing } from '@siboni7/ui';
import { StepHeader } from '@/wizard-step';
import { useWizard } from '@/register-wizard-store';
import { useAuth } from '@/auth-store';
import { t } from '@/i18n';

export default function Step3() {
  const router = useRouter();
  const wizard = useWizard();
  const { signUp } = useAuth();
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await signUp({
        ownerDisplayName: wizard.ownerDisplayName.trim(),
        ownerEmail: wizard.ownerEmail.trim(),
        ownerPhone: wizard.ownerPhone.trim() || undefined,
        ownerPassword: wizard.ownerPassword,
        businessName: wizard.businessName.trim(),
      });
      wizard.reset();
      router.replace('/dashboard');
    } catch (err) {
      Alert.alert(t('common.error'), (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <StepHeader stepIndex={3} total={3} title={t('auth.step3')} />
      <Card>
        <Row label={t('auth.ownerNameLabel')} value={wizard.ownerDisplayName} />
        <Row label={t('auth.emailLabel')} value={wizard.ownerEmail} />
        {wizard.ownerPhone ? <Row label={t('auth.phoneLabel')} value={wizard.ownerPhone} /> : null}
        <Row label={t('auth.businessNameLabel')} value={wizard.businessName} />
      </Card>
      <Button label={t('auth.registerCta')} onPress={submit} loading={busy} />
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </>
  );
}

const styles = StyleSheet.create({
  rowLabel: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'right', marginTop: spacing.sm },
  rowValue: { color: colors.text, fontSize: fontSize.md, textAlign: 'right' },
});
