import '@fontsource-variable/noto-serif-armenian/wdth.css';
import './globals.css';
import Scene from '@/components/Scene';
import Secrets from '@/components/Secrets';
import { text } from '@/content';

export const metadata = { ...text.meta, robots: { index: false, follow: false } };
export const viewport = { themeColor: '#0b2a23' };

export default function RootLayout({ children }) {
  return (
    <html lang="hy">
      <body>
        <Scene />
        <main>{children}</main>
        <Secrets />
      </body>
    </html>
  );
}
