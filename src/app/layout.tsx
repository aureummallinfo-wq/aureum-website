import type { Metadata } from 'next';
import localFont from 'next/font/local';
import Script from 'next/script';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ContactActions } from '@/components/ContactActions';
import { SITE } from '@/lib/site';
import { SiteSchema } from '@/features/content-seo/components/SiteSchema';
import { AnalyticsScripts } from '@/components/AnalyticsScripts';
import { SmoothScroll } from '@/lib/smooth-scroll';
import { ScrollAnimations } from '@/lib/scroll-animations';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'Aureum Mall & Residences, Bahria Town Lahore', template: '%s | Aureum Mall' },
  description: 'A 16 kanal mixed-use destination at Bahria Town Ring Road Interchange, Lahore. Apartments from PKR 8.7M, shops, offices and payment plans.',
  alternates: { canonical: '/' },
  openGraph: {
    title: SITE.name,
    description: SITE.tagline,
    url: SITE.url,
    type: 'website',
    images: [{ url: '/assets/aureum/approved/og/og-default-v2.jpg', width: 1200, height: 630, alt: 'Aureum Mall & Residences' }],
  },
  twitter: { card: 'summary_large_image', images: ['/assets/aureum/approved/og/og-default-v2.jpg'] },
};

// Self-hosted from the Fontsource packages, so builds need no network and pages make no request to Google Fonts.
const manrope = localFont({
  src: '../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  weight: '200 800',
  variable: '--font-manrope',
  display: 'swap',
});
const playfair = localFont({
  src: [
    { path: '../../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2', weight: '400 900', style: 'normal' },
    { path: '../../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-italic.woff2', weight: '400 900', style: 'italic' },
  ],
  variable: '--font-playfair',
  display: 'swap',
});

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${manrope.variable} ${playfair.variable}`}>
      <body>
        <SiteSchema />
        <AnalyticsScripts />
        <a className="skipLink" href="#main-content">Skip to content</a>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
        <ContactActions />
        <SmoothScroll />
        <ScrollAnimations />
        <Script src="/aureum-popup/popup.js?v=20261130-2" strategy="afterInteractive" />
      </body>
    </html>
  );
}
