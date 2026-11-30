import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ContactActions } from '@/components/ContactActions';
import { SITE } from '@/lib/site';
import { SiteSchema } from '@/features/content-seo/components/SiteSchema';
import { AnalyticsScripts } from '@/components/AnalyticsScripts';
import { AnimationToggle } from '@/components/ui/AnimationToggle';
import { SmoothScroll } from '@/lib/smooth-scroll';
import { ScrollAnimations } from '@/lib/scroll-animations';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'Aureum Mall & Residences, Bahria Town Lahore', template: '%s | Aureum Mall' },
  description: 'Aureum Mall & Residences is a 16 kanal mixed-use destination at the Bahria Town Ring Road Interchange, Lahore. Explore apartments from PKR 8.7M, shops, offices, payment plans and project updates.',
  alternates: { canonical: '/' },
  openGraph: {
    title: SITE.name,
    description: SITE.tagline,
    url: SITE.url,
    type: 'website',
    images: [{ url: '/assets/aureum/approved/og/og-default.jpg', width: 1200, height: 630, alt: 'Aureum Mall & Residences' }],
  },
  twitter: { card: 'summary_large_image', images: ['/assets/aureum/approved/og/og-default.jpg'] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,500&display=swap" rel="stylesheet" />
      </head>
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
        <AnimationToggle />
        <Script src="/aureum-popup/popup.js?v=20261130-2" strategy="afterInteractive" />
      </body>
    </html>
  );
}
