'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Log to console in dev — swap for Sentry/etc in production
    console.error('[GrowthScope ErrorBoundary]', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div
          className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
          style={{
            background:
              'radial-gradient(circle at 18% 8%, rgba(232,240,254,.92), transparent 31%), radial-gradient(circle at 82% 22%, rgba(222,237,255,.9), transparent 30%), linear-gradient(135deg, #ffffff 0%, #f8fbff 44%, #edf4ff 100%)',
          }}
        >
          {/* Logo */}
          <div
            className="w-14 h-14 rounded-2xl mb-6"
            style={{
              background:
                'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
              boxShadow: '0 16px 36px rgba(66,133,244,.22)',
            }}
          />

          {/* Error icon */}
          <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center mb-5">
            <AlertTriangle size={22} className="text-red-500" />
          </div>

          <h1 className="text-2xl font-semibold text-[#111827] mb-2">
            Terjadi kesalahan
          </h1>
          <p className="text-[#667085] mb-2 max-w-sm leading-relaxed">
            Ada sesuatu yang tidak berjalan dengan benar. Coba muat ulang halaman atau mulai diagnosis baru.
          </p>

          {/* Show error detail in dev */}
          {process.env.NODE_ENV === 'development' && this.state.error && (
            <pre
              className="text-left text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-4 mb-6 max-w-lg overflow-auto"
            >
              {this.state.error.message}
            </pre>
          )}

          <div className="flex gap-3 flex-wrap justify-center mt-4">
            <Button
              onClick={this.handleReset}
              className="rounded-full bg-[#1a73e8] text-white border-0 shadow-lg px-6 flex items-center gap-2"
            >
              <RefreshCw size={15} /> Coba Lagi
            </Button>
            <Link href="/diagnosis">
              <Button variant="outline" className="rounded-full px-6 bg-white/80">
                Mulai Diagnosis Baru
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="rounded-full px-6 bg-white/80">
                Kembali ke Beranda
              </Button>
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Lightweight inline error fallback for partial UI sections
 * (e.g. wrapping just the diagnosis result cards)
 */
export function InlineErrorFallback({ onRetry }: { onRetry?: () => void }) {
  return (
    <div
      className="rounded-2xl p-5 flex items-start gap-3"
      style={{ background: '#feecec', border: '1px solid #fecdca' }}
    >
      <AlertTriangle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-red-700 text-sm mb-1">
          Gagal memuat bagian ini
        </p>
        <p className="text-red-600 text-xs leading-relaxed">
          Terjadi kesalahan saat memproses data. Coba muat ulang atau mulai diagnosis baru.
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-2 text-xs font-semibold text-red-700 underline hover:no-underline"
          >
            Coba lagi
          </button>
        )}
      </div>
    </div>
  );
}
