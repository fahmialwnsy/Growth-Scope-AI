import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://growthscope.ai';

export const metadata: Metadata = {
  title: 'GrowthScope AI — AI Profit & Campaign Doctor untuk UMKM',
  description:
    'Tahu masalah jualan sebelum buang budget iklan. Diagnosis profit, campaign readiness, dan action plan 7 hari.',
  metadataBase: new URL(BASE_URL),
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    url: BASE_URL,
    siteName: 'GrowthScope AI',
    title: 'GrowthScope AI — AI Profit & Campaign Doctor untuk UMKM',
    description:
      'Tahu masalah jualan sebelum buang budget iklan. Diagnosis profit, campaign readiness, dan action plan 7 hari.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'GrowthScope AI — AI Profit & Campaign Doctor untuk UMKM',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GrowthScope AI — AI Profit & Campaign Doctor untuk UMKM',
    description:
      'Tahu masalah jualan sebelum buang budget iklan. Diagnosis profit, campaign readiness, dan action plan 7 hari.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="font-sans antialiased">
        <ErrorBoundary>{children}</ErrorBoundary>
      </body>
    </html>
  );
}
