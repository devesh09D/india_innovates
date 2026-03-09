'use client';

import { SessionProvider } from 'next-auth/react';
import { ImpactProvider } from './ImpactProvider';
import '@/i18n/config'; // Initialize i18n

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ImpactProvider>
        {children}
      </ImpactProvider>
    </SessionProvider>
  );
}
