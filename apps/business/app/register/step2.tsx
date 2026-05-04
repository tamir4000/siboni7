import React from 'react';
import { useRouter } from 'expo-router';
import { Button, Screen } from '@siboni7/ui';
import { Field, StepHeader } from '@/wizard-step';
import { useWizard } from '@/register-wizard-store';
import { t } from '@/i18n';

export default function Step2() {
  const router = useRouter();
  const wizard = useWizard();
  const canContinue = wizard.businessName.trim().length >= 2;

  return (
    <Screen scroll>
      <StepHeader stepIndex={2} total={3} title={t('auth.step2')} />
      <Field
        label={t('auth.businessNameLabel')}
        value={wizard.businessName}
        onChange={(v) => wizard.set({ businessName: v })}
      />
      <Button
        label={t('common.continue')}
        onPress={() => router.push('/register/step3')}
        disabled={!canContinue}
      />
    </Screen>
  );
}
