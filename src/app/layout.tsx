import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FeltCrew — Main Big Two Bareng Teman',
  description:
    'Main Big Two real-time bareng geng cukup pakai kode ruangan. Lengkap dengan Voice Chat di meja, stiker reaksi, dan saran kartu otomatis. Tanpa install & tanpa wajib login.',
  openGraph: {
    title: 'FeltCrew — Main Big Two Bareng Teman',
    description:
      'Ruang main kartu online bareng teman dari HP maupun laptop. Voice chat di meja, stiker tengil, dan ruangan publik & privat.',
    type: 'website',
    locale: 'id_ID',
    siteName: 'FeltCrew',
  },
  twitter: {
    card: 'summary',
    title: 'FeltCrew — Main Big Two Bareng Teman',
    description:
      'Main Big Two real-time bareng teman lewat kode ruangan. Voice chat, stiker reaksi, tanpa wajib login.',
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
