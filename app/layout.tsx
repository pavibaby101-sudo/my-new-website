import type { Metadata, Viewport } from 'next';
import { Inter_Tight, JetBrains_Mono } from 'next/font/google';
import './globals.css';

import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import { SkipLink } from '@/components/layout/SkipLink';
import { Footer } from '@/components/layout/Footer';
import { GrainOverlay } from '@/components/layout/GrainOverlay';
import { PageTransition } from '@/components/motion/PageTransition';
import { InkTransitionProvider } from '@/components/motion/InkTransitionProvider';
import { BurnAwayTransitionProvider } from '@/components/motion/BurnAwayTransitionProvider';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { ChatWidgetLoader } from '@/components/chat/ChatWidgetLoader';

const sans = Inter_Tight({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Premium digital products`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Premium digital products`,
    description: SITE_DESCRIPTION,
    url: '/',
    images: ['/og-image.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} — Premium digital products`,
    description: SITE_DESCRIPTION,
    images: ['/og-image.jpg'],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#050505',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="bg-[var(--bg)] font-sans text-[var(--text)] antialiased">
        <MotionProvider>
          <SkipLink />

          <InkTransitionProvider>
            <BurnAwayTransitionProvider>
              <main id="main" className="relative">
                <PageTransition>{children}</PageTransition>
              </main>
            </BurnAwayTransitionProvider>
          </InkTransitionProvider>

          <Footer />

          <GrainOverlay />
          <ChatWidgetLoader />
        </MotionProvider>
      </body>
    </html>
  );
}
