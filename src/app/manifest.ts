
import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Sialvey House',
    short_name: 'Sialvey',
    description: 'Family Household Khata',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#173b30',
    orientation: 'portrait',
    icons: [
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
