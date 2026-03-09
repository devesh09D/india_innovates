import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PS-CRM | Public Service Civic Redressal Management',
  description:
    'PS-CRM bridges the gap between citizen complaints and government action. Submit, track, and resolve civic issues with AI-powered analysis and real-time transparency.',
  keywords: ['civic tech', 'grievance', 'government', 'public services', 'India', 'CRM'],
  authors: [{ name: 'PS-CRM Team' }],
  openGraph: {
    title: 'PS-CRM | Civic Redressal Platform',
    description: 'Report and track public infrastructure issues with AI-powered analysis',
    type: 'website',
    locale: 'en_IN',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1a56db',
};

import { Providers } from '@/components/Providers';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
