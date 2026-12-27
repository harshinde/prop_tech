import type { Metadata } from 'next';
import { Instrument_Serif, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { AuthProvider } from '@/components/AuthProvider';
import './globals.css';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://layoutpitch.com'),
  applicationName: 'LayoutPitch',
  title: 'LayoutPitch — Interactive Masterplans, CP Lead-Lock & Demand Intelligence for Indian Real Estate',
  description:
    'Turn sanctioned CAD layouts and static PDF brochures into WhatsApp-native interactive masterplans with live inventory sync, 45-day Channel Partner lead-locking, Google Maps connectivity, and unit-level demand heatmaps.',
  openGraph: {
    siteName: 'LayoutPitch',
    title: 'LayoutPitch — Interactive Masterplans & Demand Intelligence for Indian Real Estate',
    description:
      'Live interactive site plans, Channel Partner co-branded links, and real-time unit demand heatmaps for developers, mandate houses, and brokers.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] font-sans antialiased selection:bg-[#141413] selection:text-[#F7F5F0]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
