import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CARE WA MANAGER',
  description: 'WhatsApp account care and maintenance tracker',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
