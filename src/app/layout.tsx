import type { Metadata } from 'next';
import { AuthProvider } from '@/components/AuthProvider';
import { PostHogProvider } from '@/components/PostHogProvider';
import './globals.css';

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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,500;0,8..60,600;1,8..60,400&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] font-sans antialiased selection:bg-[#141413] selection:text-[#F7F5F0]">
        <AuthProvider>
          <PostHogProvider>{children}</PostHogProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
