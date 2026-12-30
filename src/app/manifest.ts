import type { MetadataRoute } from 'next';

// Lets a phone add the site to its home screen and open it like an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Sialvey House', short_name: 'Sialvey', start_url: '/', display: 'standalone',
    background_color: '#f3f5f8', theme_color: '#2b1a8f',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
