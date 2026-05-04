import React from 'react';
import { useRouter } from 'expo-router';
import { Button, Screen } from '@siboni7/ui';
import { Field, StepHeader } from '@/wizard-step';
import { useWizard } from '@/register-wizard-store';
import { t } from '@/i18n';

export default function Step1() {
  const router = useRouter();
  const wizard = useWizard();
  const canContinue =
    wizard.ownerDisplayName.trim().length >= 2 &&
    wizard.ownerEmail.includes('@') &&
    wizard.ownerPassword.length >= 8;

  return (
    <Screen scroll>
      <StepHeader stepIndex={1} total={3} title={t('auth.step1')} />
      <Field
        label={t('auth.ownerNameLabel')}
        value={wizard.ownerDisplayName}
        onChange={(v) => wizard.set({ ownerDisplayName: v })}
      />
      <Field
        label={t('auth.emailLabel')}
        value={wizard.ownerEmail}
        onChange={(v) => wizard.set({ ownerEmail: v })}
        keyboardType="email-address"
      />
      <Field
        label={t('auth.phoneLabel')}
        value={wizard.ownerPhone}
        onChange={(v) => wizard.set({ ownerPhone: v })}
        keyboardType="phone-pad"
      />
      <Field
        label={t('auth.passwordLabel')}
        value={wizard.ownerPassword}
        onChange={(v) => wizard.set({ ownerPassword: v })}
        secure
      />
      <Button
        label={t('common.continue')}
        onPress={() => router.push('/register/step2')}
        disabled={!canContinue}
      />
    </Screen>
  );
}
