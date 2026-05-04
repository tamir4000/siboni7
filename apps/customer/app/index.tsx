import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { Button, Screen, colors, fontSize, spacing } from '@siboni7/ui';
import { t } from '@/i18n';

export default function Welcome() {
  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.brand}>{t('common.appName')}</Text>
        <Text style={styles.title}>{t('onboarding.welcome')}</Text>
        <Text style={styles.tagline}>{t('onboarding.tagline')}</Text>
      </View>
      <View style={styles.actions}>
        <Link href="/register" asChild>
          <Button label={t('onboarding.ctaRegister')} onPress={() => undefined} />
        </Link>
        <Link href="/login" asChild>
          <Button label={t('onboarding.ctaLogin')} variant="secondary" onPress={() => undefined} />
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-end',
    gap: spacing.md,
  },
  brand: {
    color: colors.primary,
    fontSize: fontSize.xl,
    fontWeight: '800',
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '800',
    textAlign: 'right',
  },
  tagline: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    textAlign: 'right',
  },
  actions: {
    gap: spacing.md,
  },
});
