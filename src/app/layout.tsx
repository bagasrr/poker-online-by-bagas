import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Poker Online — Capsa Banting Bersama Teman',
  description:
    'Main Capsa Banting (Big Two) real-time bareng teman cukup dengan kode ruangan. Tanpa login, nyaman di HP dan laptop.',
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
