import type { Metadata } from 'next';
import { Geist, Geist_Mono, Ephesis } from 'next/font/google';
import './globals.css';
import { CssVariable } from 'next/dist/compiled/@next/font';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Alex og Kristine',
  description: 'Save the date – 7. august 2027',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>{children}</body>
    </html>
  );
}
