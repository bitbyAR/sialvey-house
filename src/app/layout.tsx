
import ServiceWorker from '@/components/service-worker';
import type { Metadata, Viewport } from 'next';

import '@fontsource-variable/fraunces';
import '@fontsource-variable/source-sans-3';
import '@fontsource/noto-nastaliq-urdu/400.css';
import '@fontsource/noto-nastaliq-urdu/700.css';

import './globals.css';
import './theme.css';

import { LangProvider } from '@/components/lang';
import { ToastProvider } from '@/components/ui';
import { getLang } from '@/lib/server/lang';

export const metadata: Metadata = {
  title: 'Sialvey House',
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#173b30',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = await getLang();

  return (
    <html lang={lang} dir={lang === 'ur' ? 'rtl' : 'ltr'}>
      <body>
        <ServiceWorker />

        <LangProvider lang={lang}>
          <ToastProvider>
            {children}
          </ToastProvider>
        </LangProvider>
      </body>
    </html>
  );
}
