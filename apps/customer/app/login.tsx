import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Button, Screen, colors, fontSize, radius, spacing } from '@siboni7/ui';
import { t } from '@/i18n';
import { useAuth } from '@/auth-store';

export default function Login() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/home');
    } catch (err) {
      Alert.alert(t('common.error'), (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={styles.body}>
        <Text style={styles.title}>{t('auth.loginTitle')}</Text>
        <View style={styles.fields}>
          <Field label={t('auth.emailLabel')} value={email} onChange={setEmail} keyboardType="email-address" />
          <Field label={t('auth.passwordLabel')} value={password} onChange={setPassword} secure />
        </View>
        <Button label={t('auth.loginCta')} onPress={submit} loading={busy} />
        <Link href="/register" style={styles.switch}>
          {t('auth.switchToRegister')}
        </Link>
      </View>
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
  keyboardType?: 'default' | 'email-address';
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
  body: {
    flex: 1,
    gap: spacing.xl,
    paddingTop: spacing.xxl,
  },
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
