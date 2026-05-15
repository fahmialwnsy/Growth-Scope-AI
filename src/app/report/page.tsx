'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { BusinessInput, ProfitResult, DiagnosisResult } from '@/lib/types';
import {
  Printer,
  ClipboardList,
  DollarSign,
  AlertTriangle,
  Search,
  Star,
  CalendarDays,
  Rocket,
  ChevronUp,
} from 'lucide-react';

const VERDICT_COLOR: Record<DiagnosisResult['campaignReadiness'], string> = {
  'Ready to Scale': 'bg-green-50 text-green-700 border-green-200',
  'Fix Before Launch': 'bg-yellow-50 text-yellow-700 border-yellow-200',
  'Stop & Repair Offer': 'bg-red-50 text-red-700 border-red-200',
};

const PROFIT_STATUS_COLOR: Record<ProfitResult['status'], string> = {
  Sehat: 'bg-green-50 text-green-700 border-green-200',
  'Margin Tipis': 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Bahaya: 'bg-red-50 text-red-700 border-red-200',
};

const NEXT_STEP: Record<DiagnosisResult['campaignReadiness'], string> = {
  'Ready to Scale':
    'Bisnis sudah siap. Naikkan budget iklan secara bertahap, pantau cost per order, dan pastikan margin tetap di atas 18% saat scaling.',
  'Fix Before Launch':
    'Perbaiki offer dan CTA terlebih dahulu. Setelah perbaikan, lakukan soft launch dengan budget kecil untuk validasi sebelum scale.',
  'Stop & Repair Offer':
    'Hentikan campaign sementara. Fokus perbaiki profit margin dan kekuatan offer. Jangan tambah budget iklan sebelum margin minimal 18%.',
};

function getScoreColor(score: number) {
  if (score >= 80) return '#16a34a';
  if (score >= 60) return '#1a73e8';
  if (score >= 40) return '#f9ab00';
  return '#dc2626';
}

function ReportSkeleton() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-8 px-6"
      style={{
        background:
          'radial-gradient(circle at 18% 8%, rgba(232,240,254,.92), transparent 31%), radial-gradient(circle at 82% 22%, rgba(222,237,255,.9), transparent 30%), linear-gradient(135deg, #ffffff 0%, #f8fbff 44%, #edf4ff 100%)',
      }}
    >
      <div
        className="w-16 h-16 rounded-2xl animate-pulse"
        style={{
          background:
            'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
          boxShadow: '0 20px 40px rgba(66,133,244,.25)',
        }}
      />
      <div className="text-center max-w-sm">
        <h2 className="text-xl font-semibold mb-2">Menyiapkan laporan</h2>
        <p className="text-[#667085] text-sm">Mengumpulkan semua data diagnosis...</p>
      </div>
    </div>
  );
}

// Back to Top button — appears after scrolling 400px
function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 print:hidden"
      style={{
        background: '#1a73e8',
        color: '#fff',
        boxShadow: '0 8px 24px rgba(26,115,232,.35)',
      }}
      aria-label="Kembali ke atas"
    >
      <ChevronUp size={20} />
    </button>
  );
}

export default function ReportPage() {
  const router = useRouter();
  const [input, setInput] = useState<BusinessInput | null>(null);
  const [profit, setProfit] = useState<ProfitResult | null>(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);

  useEffect(() => {
    const i = localStorage.getItem('growthscope_input');
    const p = localStorage.getItem('growthscope_profit');
    const d = localStorage.getItem('growthscope_diagnosis');

    if (!i || !p || !d) {
      router.push('/diagnosis');
      return;
    }

    try {
      const parsedInput = JSON.parse(i) as BusinessInput;
      const parsedProfit = JSON.parse(p) as ProfitResult;
      const parsedDiagnosis = JSON.parse(d) as DiagnosisResult;
      queueMicrotask(() => {
        setInput(parsedInput);
        setProfit(parsedProfit);
        setDiagnosis(parsedDiagnosis);
      });
    } catch {
      router.push('/diagnosis');
    }
  }, [router]);

  // Dynamic document title — must be before early return (hooks rule)
  useEffect(() => {
    if (!input) return;
    document.title = `Laporan Growth — ${input.businessName} | GrowthScope AI`;
    return () => {
      document.title = 'GrowthScope AI — AI Profit & Campaign Doctor untuk UMKM';
    };
  }, [input]);

  if (!input || !profit || !diagnosis) return <ReportSkeleton />;

  const today = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const scoreColor = getScoreColor(diagnosis.businessScore);
  const scorePercent = diagnosis.businessScore;

  return (
    <div className="min-h-screen bg-[#f7faff]">
      {/* Back to Top */}
      <BackToTop />
      {/* Header — hidden on print */}
      <header className="max-w-[1180px] mx-auto px-6 h-[72px] flex items-center justify-between print:hidden">
        <Link href="/" className="flex items-center gap-3 font-semibold text-[#344054]">
          <div
            className="w-8 h-8 rounded-xl flex-shrink-0"
            style={{
              background:
                'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
              boxShadow: 'inset 0 0 0 5px rgba(255,255,255,.62)',
            }}
          />
          GrowthScope AI
        </Link>
        <div className="flex gap-2">
          <Link href="/result">
            <Button variant="outline" className="rounded-full text-sm bg-white/80">
              ← Kembali ke Hasil
            </Button>
          </Link>
          <Button
            className="rounded-full bg-[#141529] text-white border-0 text-sm flex items-center gap-2"
            onClick={() => window.print()}
          >
            <Printer size={16} /> Print / Save PDF
          </Button>
        </div>
      </header>

      {/* Report Content */}
      <main className="max-w-[860px] mx-auto px-6 pb-20">
        {/* Report Header */}
        <div
          className="rounded-3xl p-8 mb-5 mt-4"
          style={{
            background: 'linear-gradient(135deg, #141529 0%, #1e2040 100%)',
            color: '#fff',
          }}
        >
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-4">
                <div
                  className="w-7 h-7 rounded-lg flex-shrink-0"
                  style={{
                    background:
                      'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
                  }}
                />
                <span className="text-white/70 text-sm font-medium">GrowthScope AI</span>
              </div>
              <h1 className="text-2xl font-semibold mb-1">Laporan Growth</h1>
              <p className="text-white/70 text-sm">{input.businessName} · {input.productName}</p>
              <p className="text-white/40 text-xs mt-1">{today}</p>
            </div>

            {/* Score ring in report header */}
            <div className="flex flex-col items-center gap-2">
              <div className="relative w-24 h-24">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r="40" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="8" />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    fill="none"
                    stroke={scoreColor}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${(scorePercent / 100) * 251.33} 251.33`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-semibold leading-none" style={{ color: scoreColor }}>
                    {diagnosis.businessScore}
                  </span>
                  <span className="text-white/50 text-xs">/100</span>
                </div>
              </div>
              <p className="text-white/80 text-sm font-medium">{diagnosis.scoreStatus}</p>
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <section
          className="rounded-3xl p-6 mb-4"
          style={{
            background: '#fff',
            border: '1px solid rgba(17,24,39,.08)',
            boxShadow: '0 4px 16px rgba(28,45,84,.06)',
          }}
        >
          <h2 className="font-semibold text-base mb-3 text-[#344054] flex items-center gap-2"><ClipboardList size={18} /> Executive Summary</h2>
          <p className="text-[#667085] leading-relaxed text-sm">{diagnosis.executiveSummary}</p>
        </section>

        {/* Key Metrics */}
        <section
          className="rounded-3xl p-6 mb-4"
          style={{
            background: '#fff',
            border: '1px solid rgba(17,24,39,.08)',
            boxShadow: '0 4px 16px rgba(28,45,84,.06)',
          }}
        >
          <h2 className="font-semibold text-base mb-4 text-[#344054]">Ringkasan Diagnosis</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: 'Profit Health',
                value: profit.status,
                badge: PROFIT_STATUS_COLOR[profit.status],
              },
              {
                label: 'Campaign Readiness',
                value: diagnosis.campaignReadiness,
                badge: VERDICT_COLOR[diagnosis.campaignReadiness],
              },
              {
                label: 'Margin',
                value: `${profit.marginPercent}%`,
                badge: 'bg-blue-50 text-blue-700 border-blue-200',
              },
              {
                label: 'Max Ads Aman',
                value: `Rp${profit.maxSafeAdsPerOrder.toLocaleString('id-ID')}`,
                badge: 'bg-blue-50 text-blue-700 border-blue-200',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl p-4 text-center"
                style={{ background: '#f8faff', border: '1px solid rgba(17,24,39,.06)' }}
              >
                <p className="text-xs text-[#667085] mb-2">{item.label}</p>
                <Badge className={`text-xs ${item.badge}`}>{item.value}</Badge>
              </div>
            ))}
          </div>
        </section>

        {/* Score Breakdown */}
        {diagnosis.scoreBreakdown && (
          <section
            className="rounded-3xl p-6 mb-4"
            style={{
              background: '#fff',
              border: '1px solid rgba(17,24,39,.08)',
              boxShadow: '0 4px 16px rgba(28,45,84,.06)',
            }}
          >
            <h2 className="font-semibold text-base mb-4 text-[#344054]">Score Breakdown</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Profit Health', score: diagnosis.scoreBreakdown.profitScore, max: 30, color: '#16a34a' },
                { label: 'Campaign Readiness', score: diagnosis.scoreBreakdown.campaignScore, max: 30, color: '#1a73e8' },
                { label: 'Offer Strength', score: diagnosis.scoreBreakdown.offerScore, max: 20, color: '#f9ab00' },
                { label: 'Review Signal', score: diagnosis.scoreBreakdown.reviewScore, max: 20, color: '#8b5cf6' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl p-4 text-center"
                  style={{ background: '#f8faff', border: '1px solid rgba(17,24,39,.06)' }}
                >
                  <p className="text-xs text-[#667085] mb-2">{item.label}</p>
                  <p className="text-2xl font-semibold" style={{ color: item.color }}>
                    {item.score}
                    <span className="text-xs text-[#9aa0ab] font-normal ml-0.5">/{item.max}</span>
                  </p>
                  <div className="w-full h-1.5 bg-[#e9eef7] rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${(item.score / item.max) * 100}%`, background: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Profit Detail */}
        <section
          className="rounded-3xl p-6 mb-4"
          style={{
            background: '#fff',
            border: '1px solid rgba(17,24,39,.08)',
            boxShadow: '0 4px 16px rgba(28,45,84,.06)',
          }}
        >
          <h2 className="font-semibold text-base mb-4 text-[#344054] flex items-center gap-2"><DollarSign size={18} /> Profit Health</h2>          <div className="space-y-0">
            {[
              { label: 'Harga Jual', value: `Rp${input.price.toLocaleString('id-ID')}` },
              { label: 'HPP / Modal', value: `Rp${input.cost.toLocaleString('id-ID')}` },
              {
                label: 'Fee Marketplace',
                value: `Rp${profit.marketplaceFee.toLocaleString('id-ID')} (${input.platformFeePercent}%)`,
              },
              {
                label: 'Packaging & Biaya Tambahan',
                value: `Rp${input.packagingCost.toLocaleString('id-ID')}`,
              },
              {
                label: 'Profit Bersih per Order',
                value: `Rp${profit.profitPerOrder.toLocaleString('id-ID')}`,
                bold: true,
              },
              { label: 'Margin', value: `${profit.marginPercent}%`, bold: true },
              {
                label: 'Max Ads Aman per Order',
                value: `Rp${profit.maxSafeAdsPerOrder.toLocaleString('id-ID')}`,
                bold: true,
              },
            ].map((row, idx, arr) => (
              <div
                key={row.label}
                className="flex justify-between items-center py-2.5"
                style={{
                  borderBottom:
                    idx < arr.length - 1 ? '1px solid rgba(17,24,39,.05)' : 'none',
                }}
              >
                <span className="text-sm text-[#667085]">{row.label}</span>
                <span
                  className={`text-sm ${row.bold ? 'font-semibold text-[#111827]' : 'text-[#344054]'}`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Bottleneck */}
        <section
          className="rounded-3xl p-6 mb-4"
          style={{
            background: '#fff',
            border: '1px solid rgba(17,24,39,.08)',
            boxShadow: '0 4px 16px rgba(28,45,84,.06)',
          }}
        >
          <h2 className="font-semibold text-base mb-3 text-[#344054] flex items-center gap-2"><AlertTriangle size={18} /> Bottleneck Utama</h2>
          <div
            className="rounded-2xl p-4"
            style={{ background: '#fff7df', border: '1px solid #feefc3' }}
          >
            <p className="text-sm font-semibold text-[#b06000]">{diagnosis.mainBottleneck}</p>
          </div>
        </section>

        {/* Priority Fixes */}
        <section
          className="rounded-3xl p-6 mb-4"
          style={{
            background: '#fff',
            border: '1px solid rgba(17,24,39,.08)',
            boxShadow: '0 4px 16px rgba(28,45,84,.06)',
          }}
        >
          <h2 className="font-semibold text-base mb-4 text-[#344054] flex items-center gap-2"><Search size={18} /> Priority Fixes</h2>
          <div className="space-y-3">
            {diagnosis.priorityFixes.map((fix) => (
              <div
                key={fix.priority}
                className="rounded-2xl p-4"
                style={{ background: '#f8faff', border: '1px solid rgba(17,24,39,.06)' }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-5 h-5 rounded-full bg-[#1a73e8] text-white text-xs font-semibold flex items-center justify-center flex-shrink-0">
                    {fix.priority}
                  </span>
                  <p className="font-semibold text-sm flex-1">{fix.title}</p>
                  <Badge className="text-xs bg-[#f1f3f4] text-[#344054] border-[#e0e0e0] flex-shrink-0">
                    {fix.area}
                  </Badge>
                </div>
                <p className="text-sm text-[#667085] leading-relaxed pl-7">{fix.explanation}</p>
                <div className="flex gap-3 pl-7 mt-2">
                  <span className="text-xs text-[#9aa0ab]">Impact: {fix.impact}</span>
                  <span className="text-xs text-[#9aa0ab]">Effort: {fix.effort}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Review Radar */}
        <section
          className="rounded-3xl p-6 mb-4"
          style={{
            background: '#fff',
            border: '1px solid rgba(17,24,39,.08)',
            boxShadow: '0 4px 16px rgba(28,45,84,.06)',
          }}
        >
          <h2 className="font-semibold text-base mb-3 text-[#344054] flex items-center gap-2"><Star size={18} /> Review Radar Summary</h2>
          {diagnosis.reviewInsight ? (
            <p className="text-sm text-[#667085] leading-relaxed">{diagnosis.reviewInsight}</p>
          ) : (
            <p className="text-sm text-[#9aa0ab] italic">
              Tidak ada data review pelanggan yang dianalisis.
            </p>
          )}
        </section>

        {/* Action Plan */}
        <section
          className="rounded-3xl p-6 mb-4"
          style={{
            background: '#fff',
            border: '1px solid rgba(17,24,39,.08)',
            boxShadow: '0 4px 16px rgba(28,45,84,.06)',
          }}
        >
          <h2 className="font-semibold text-base mb-4 text-[#344054] flex items-center gap-2"><CalendarDays size={18} /> Action Plan 7 Hari</h2>
          <div className="space-y-2">
            {diagnosis.actionPlan.map((item) => (
              <div
                key={item.day}
                className="flex items-start gap-3 rounded-xl p-3"
                style={{ background: '#f8faff', border: '1px solid rgba(17,24,39,.06)' }}
              >
                <span className="w-8 h-8 rounded-xl bg-[#e8f0fe] text-[#1a73e8] text-xs font-semibold flex items-center justify-center flex-shrink-0">
                  H{item.day}
                </span>
                <p className="text-sm text-[#344054] leading-relaxed pt-1">{item.action}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Next Step Recommendation */}
        <section
          className="rounded-3xl p-6 mb-4"
          style={{
            background: '#fff',
            border: '1px solid rgba(17,24,39,.08)',
            boxShadow: '0 4px 16px rgba(28,45,84,.06)',
          }}
        >
          <h2 className="font-semibold text-base mb-3 text-[#344054] flex items-center gap-2"><Rocket size={18} /> Next Step Recommendation</h2>
          <div
            className="rounded-2xl p-4"
            style={{ background: '#e8f0fe', border: '1px solid #d2e3fc' }}
          >
            <div className="flex items-start gap-3">
              <Badge className={`text-xs flex-shrink-0 mt-0.5 ${VERDICT_COLOR[diagnosis.campaignReadiness]}`}>
                {diagnosis.campaignReadiness}
              </Badge>
              <p className="text-sm text-[#185abc] leading-relaxed">
                {NEXT_STEP[diagnosis.campaignReadiness]}
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <div
          className="rounded-3xl p-6 text-center"
          style={{ background: '#141529', color: '#fff' }}
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <div
              className="w-5 h-5 rounded-md"
              style={{
                background:
                  'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
              }}
            />
            <p className="font-semibold text-sm">GrowthScope AI</p>
          </div>
          <p className="text-white/50 text-xs max-w-md mx-auto">
            Laporan ini dibuat otomatis berdasarkan data yang dimasukkan. Gunakan sebagai panduan,
            bukan keputusan final.
          </p>
          <p className="text-white/30 text-xs mt-2">Powered by Gemini AI · {today}</p>
          <div className="mt-4">
            <Link href="/diagnosis">
              <Button variant="outline" className="rounded-full text-sm bg-white/10 border-white/20 text-white hover:bg-white/20">
                Diagnosis Bisnis Lain
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
