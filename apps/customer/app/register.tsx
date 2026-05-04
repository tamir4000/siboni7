import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Button, Screen, colors, fontSize, radius, spacing } from '@siboni7/ui';
import { t } from '@/i18n';
import { useAuth } from '@/auth-store';

export default function Register() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await signUp({
        displayName: displayName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
      });
      router.replace('/home');
    } catch (err) {
      Alert.alert(t('common.error'), (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.title}>{t('auth.registerTitle')}</Text>
      <View style={styles.fields}>
        <Field label={t('auth.displayNameLabel')} value={displayName} onChange={setDisplayName} />
        <Field label={t('auth.emailLabel')} value={email} onChange={setEmail} keyboardType="email-address" />
        <Field label={t('auth.phoneLabel')} value={phone} onChange={setPhone} keyboardType="phone-pad" />
        <Field label={t('auth.passwordLabel')} value={password} onChange={setPassword} secure />
      </View>
      <Button label={t('auth.registerCta')} onPress={submit} loading={busy} />
      <Link href="/login" style={styles.switch}>
        {t('auth.switchToLogin')}
      </Link>
    </Screen>
  );
}

function Field({
  label,
  value,
  onChange,
  secure,
  keyboardType,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  secure?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        secureTextEntry={secure}
        autoCapitalize="none"
        keyboardType={keyboardType ?? 'default'}
        style={styles.input}
        placeholderTextColor={colors.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '800',
    textAlign: 'right',
  },
  fields: {
    gap: spacing.lg,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: 'right',
  },
  input: {
    backgroundColor: colors.bgElevated,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
    textAlign: 'right',
    fontSize: fontSize.md,
  },
  switch: {
    color: colors.primary,
    textAlign: 'center',
    fontSize: fontSize.sm,
  },
});
