import { AdsProvider, adsInitScript } from '@chirag127/ads';
import { Analytics, ConsentBanner } from '@chirag127/consent';
import { themeInitScript } from '@chirag127/layout';
import type { Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteShell } from '@/components/shell/SiteShell';
import { BASE_PATH } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import './globals.css';

export const metadata = pageMetadata();

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;

  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: kit theme init script prevents flash */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: kit ads init script avoids slot flash when opted out */}
        <script dangerouslySetInnerHTML={{ __html: adsInitScript }} />
        <Analytics
          cloudflareToken={process.env.NEXT_PUBLIC_CF_BEACON_TOKEN}
          ga4Id={process.env.NEXT_PUBLIC_GA4_ID}
          clarityId={process.env.NEXT_PUBLIC_CLARITY_ID}
          posthog={posthogKey && posthogHost ? { key: posthogKey, host: posthogHost } : undefined}
        />
      </head>
      <body className="min-h-svh antialiased">
        <AdsProvider
          enabled={process.env.NEXT_PUBLIC_ADS_ENABLED}
          client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT}
        >
          <SiteShell>{children}</SiteShell>
        </AdsProvider>
        <ConsentBanner privacyHref={`${BASE_PATH}/privacy/`} />
      </body>
    </html>
  );
}
