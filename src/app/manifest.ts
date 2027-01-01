import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FeltCrew — Main Kartu Bareng Geng',
    short_name: 'FeltCrew',
    description:
      'Main Big Two & Domino Gaple real-time bareng teman langsung dari browser dengan Voice Chat di meja.',
    start_url: '/',
    display: 'standalone',
    background_color: '#071913',
    theme_color: '#071913',
    orientation: 'any',
    lang: 'id',
    icons: [
      {
        src: '/feltcrew-icon.webp',
        sizes: '128x128',
        type: 'image/webp',
      },
    ],
  };
}
