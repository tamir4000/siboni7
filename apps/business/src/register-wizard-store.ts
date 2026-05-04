import React, { createContext, useContext, useMemo, useState } from 'react';

interface WizardData {
  ownerDisplayName: string;
  ownerEmail: string;
  ownerPhone: string;
  ownerPassword: string;
  businessName: string;
}

interface WizardState extends WizardData {
  set(patch: Partial<WizardData>): void;
  reset(): void;
}

const empty: WizardData = {
  ownerDisplayName: '',
  ownerEmail: '',
  ownerPhone: '',
  ownerPassword: '',
  businessName: '',
};

const Ctx = createContext<WizardState | null>(null);

export function WizardProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<WizardData>(empty);
  const value = useMemo<WizardState>(
    () => ({
      ...data,
      set: (patch) => setData((prev) => ({ ...prev, ...patch })),
      reset: () => setData(empty),
    }),
    [data],
  );
  return React.createElement(Ctx.Provider, { value }, children);
}

export function useWizard(): WizardState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useWizard must be used inside <WizardProvider>');
  return ctx;
}
