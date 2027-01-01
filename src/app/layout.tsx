import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://poker-online-pi.vercel.app',
  ),
  title: 'FeltCrew — Main Big Two & Domino Gaple Bareng Teman',
  description:
    'Main Big Two & Domino Gaple real-time bareng geng cukup pakai kode ruangan. Lengkap dengan Voice Chat di meja, stiker reaksi, dan saran kartu otomatis.',
  applicationName: 'FeltCrew',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'FeltCrew',
  },
  icons: {
    icon: [{ url: '/feltcrew-icon.webp', type: 'image/webp', sizes: '128x128' }],
    shortcut: '/feltcrew-icon.webp',
    apple: '/feltcrew-icon.webp',
  },
  openGraph: {
    title: 'FeltCrew — Main Big Two Bareng Teman',
    description:
      'Ruang main kartu online bareng teman dari HP maupun laptop. Voice chat di meja, stiker tengil, dan ruangan publik & privat.',
    type: 'website',
    locale: 'id_ID',
    siteName: 'FeltCrew',
    images: [{ url: '/feltcrew-logo.webp', width: 480, height: 320, alt: 'FeltCrew' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FeltCrew — Main Big Two Bareng Teman',
    description:
      'Main Big Two real-time bareng teman lewat kode ruangan. Voice chat, stiker reaksi, tanpa wajib login.',
    images: ['/feltcrew-logo.webp'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#071913',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-theme="classic-green">
      <body className="font-sans min-h-[100dvh] casino-bg antialiased">
        {children}
      </body>
    </html>
  );
}
