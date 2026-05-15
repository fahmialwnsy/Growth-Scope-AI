'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { BusinessInput, ProfitResult, DiagnosisResult } from '@/lib/types';
import {
  Rocket,
  Wrench,
  OctagonX,
  DollarSign,
  Gift,
  PenLine,
  Target,
  Star,
  Settings,
  Search,
  CalendarDays,
  BarChart2,
  HelpCircle,
  MessageSquare,
} from 'lucide-react';

const VERDICT_COLOR: Record<DiagnosisResult['campaignReadiness'], string> = {
  'Ready to Scale': 'bg-green-50 text-green-700 border-green-200',
  'Fix Before Launch': 'bg-yellow-50 text-yellow-700 border-yellow-200',
  'Stop & Repair Offer': 'bg-red-50 text-red-700 border-red-200',
};

const VERDICT_ICON: Record<DiagnosisResult['campaignReadiness'], React.ReactNode> = {
  'Ready to Scale': <Rocket size={22} className="text-green-600" />,
  'Fix Before Launch': <Wrench size={22} className="text-yellow-600" />,
  'Stop & Repair Offer': <OctagonX size={22} className="text-red-600" />,
};

const PROFIT_STATUS_COLOR: Record<ProfitResult['status'], string> = {
  Sehat: 'bg-green-50 text-green-700 border-green-200',
  'Margin Tipis': 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Bahaya: 'bg-red-50 text-red-700 border-red-200',
};

const IMPACT_COLOR: Record<string, string> = {
  Tinggi: 'bg-red-50 text-red-700 border-red-200',
  Sedang: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Rendah: 'bg-green-50 text-green-700 border-green-200',
};

const AREA_ICON: Record<string, React.ReactNode> = {
  Profit: <DollarSign size={14} />,
  Offer: <Gift size={14} />,
  Copywriting: <PenLine size={14} />,
  Targeting: <Target size={14} />,
  Review: <Star size={14} />,
  Operations: <Settings size={14} />,
};

// Tooltip descriptions for each score component
const SCORE_TOOLTIP: Record<string, string> = {
  Profit: 'Seberapa sehat margin profit per order setelah semua biaya (HPP, fee, packaging).',
  Campaign: 'Kesiapan campaign berdasarkan margin, data order, dan copy iklan.',
  Offer: 'Kekuatan penawaran — apakah ada alasan kuat untuk beli sekarang.',
  Review: 'Sinyal dari review pelanggan — sentimen dan konsistensi pengalaman.',
};

function getScoreColor(score: number) {
  if (score >= 80) return '#16a34a';
  if (score >= 60) return '#1a73e8';
  if (score >= 40) return '#f9ab00';
  return '#dc2626';
}

// Tooltip component
function Tooltip({ text }: { text: string }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onFocus={() => setShow(true)}
        onBlur={() => setShow(false)}
        className="text-[#9aa0ab] hover:text-[#667085] transition-colors"
        aria-label="Info"
      >
        <HelpCircle size={12} />
      </button>
      {show && (
        <span
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 text-xs text-white rounded-xl px-3 py-2 leading-relaxed z-50 pointer-events-none"
          style={{ background: '#1e2040', boxShadow: '0 8px 24px rgba(28,45,84,.20)' }}
        >
          {text}
          {/* Arrow */}
          <span
            className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent"
            style={{ borderTopColor: '#1e2040' }}
          />
        </span>
      )}
    </span>
  );
}

const LOADING_STEPS_RESULT = [
  'Membaca hasil diagnosis...',
  'Menyusun Business Health Score...',
  'Memuat Priority Fixes...',
  'Menyiapkan Action Plan...',
];

function ScoreSkeleton() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((s) => (s + 1) % LOADING_STEPS_RESULT.length);
    }, 900);
    return () => clearInterval(interval);
  }, []);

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
        <h2 className="text-xl font-semibold mb-2">Memuat hasil diagnosis</h2>
        <p className="text-[#667085] text-sm mb-6">{LOADING_STEPS_RESULT[step]}</p>
        <div className="w-full h-1.5 bg-[#e9eef7] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#1a73e8] rounded-full transition-all duration-700"
            style={{ width: `${((step + 1) / LOADING_STEPS_RESULT.length) * 100}%` }}
          />
        </div>
        <div className="mt-4 flex justify-center gap-1.5">
          {LOADING_STEPS_RESULT.map((_, i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 rounded-full transition-all duration-300"
              style={{ background: i <= step ? '#1a73e8' : '#e9eef7' }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ResultPage() {
  const router = useRouter();
  const [input, setInput] = useState<BusinessInput | null>(null);
  const [profit, setProfit] = useState<ProfitResult | null>(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [diagnosedAt, setDiagnosedAt] = useState('');

  useEffect(() => {
    const i = localStorage.getItem('growthscope_input');
    const p = localStorage.getItem('growthscope_profit');
    const d = localStorage.getItem('growthscope_diagnosis');
    const ts = localStorage.getItem('growthscope_diagnosed_at');

    if (!i || !p || !d) {
      router.push('/diagnosis');
      return;
    }

    try {
      const parsedInput = JSON.parse(i) as BusinessInput;
      const parsedProfit = JSON.parse(p) as ProfitResult;
      const parsedDiagnosis = JSON.parse(d) as DiagnosisResult;
      const date = ts ? new Date(ts) : new Date();
      const dateStr = date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      queueMicrotask(() => {
        setInput(parsedInput);
        setProfit(parsedProfit);
        setDiagnosis(parsedDiagnosis);
        setDiagnosedAt(dateStr);
      });
    } catch {
      router.push('/diagnosis');
    }
  }, [router]);

  if (!input || !profit || !diagnosis) return <ScoreSkeleton />;

  const scoreColor = getScoreColor(diagnosis.businessScore);
  const scorePercent = diagnosis.businessScore;

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          'radial-gradient(circle at 18% 8%, rgba(232,240,254,.92), transparent 31%), radial-gradient(circle at 82% 22%, rgba(222,237,255,.9), transparent 30%), linear-gradient(135deg, #ffffff 0%, #f8fbff 44%, #edf4ff 100%)',
      }}
    >
      {/* Header */}
      <header className="max-w-[1180px] mx-auto px-6 h-[72px] flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 font-semibold text-[#344054] flex-shrink-0">
          <div
            className="w-8 h-8 rounded-xl flex-shrink-0"
            style={{
              background:
                'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
              boxShadow: 'inset 0 0 0 5px rgba(255,255,255,.62)',
            }}
          />
          <span className="hidden sm:inline">GrowthScope AI</span>
        </Link>

        {/* Step indicator */}
        <div className="hidden md:flex items-center gap-2">
          {['Isi Data', 'Analisis AI', 'Lihat Hasil'].map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center"
                  style={{
                    background: i === 2 ? '#1a73e8' : '#d1fae5',
                    color: i === 2 ? '#fff' : '#16a34a',
                  }}
                >
                  {i < 2 ? '✓' : '3'}
                </span>
                <span
                  className="text-sm font-medium"
                  style={{ color: i === 2 ? '#111827' : '#667085' }}
                >
                  {step}
                </span>
              </div>
              {i < 2 && <span className="w-8 h-px bg-[#e9eef7]" />}
            </div>
          ))}
        </div>

        <div className="flex gap-2 flex-shrink-0">
          <Link href="/diagnosis">
            <Button variant="outline" className="rounded-full text-sm bg-white/80 hidden sm:flex">
              Diagnosis Baru
            </Button>
          </Link>
          <Link href="/report">
            <Button className="rounded-full bg-[#1a73e8] text-white border-0 text-sm flex items-center gap-2">
              <BarChart2 size={16} /> Full Report
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-[1180px] mx-auto px-6 pb-20">
        {/* Title */}
        <div className="pt-4 mb-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-[#667085] text-xs mb-1">Hasil Diagnosis · {diagnosedAt}</p>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                {input.businessName}
              </h1>
              <p className="text-[#667085] mt-1 text-sm">
                {input.productName} · {input.category}
              </p>
            </div>
            <Link href="/diagnosis" className="sm:hidden">
              <Button variant="outline" className="rounded-full text-sm bg-white/80">
                Diagnosis Baru
              </Button>
            </Link>
          </div>
        </div>

        {/* Row 1: Score — full-width horizontal */}
        <div
          className="rounded-3xl p-6 mb-4 flex flex-col sm:flex-row items-center gap-6"
          style={{
            background: 'rgba(255,255,255,.88)',
            border: '1px solid rgba(255,255,255,.9)',
            boxShadow: '0 12px 34px rgba(28,45,84,.08)',
          }}
        >
          {/* Ring */}
          <div className="flex flex-col items-center flex-shrink-0">
            <p className="text-xs text-[#667085] font-medium mb-3 uppercase tracking-wide">
              Business Health Score
            </p>
            <div className="relative w-40 h-40">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="66" fill="none" stroke="#e9eef7" strokeWidth="13" />
                <circle
                  cx="80" cy="80" r="66" fill="none"
                  stroke={scoreColor} strokeWidth="13" strokeLinecap="round"
                  strokeDasharray={`${(scorePercent / 100) * 414.69} 414.69`}
                  style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(.4,0,.2,1)' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold tracking-tight leading-none" style={{ color: scoreColor }}>
                  {diagnosis.businessScore}
                </span>
                <span className="text-[#667085] text-xs font-semibold mt-0.5">/100</span>
              </div>
            </div>
            <p className="font-semibold text-base mt-3">{diagnosis.scoreStatus}</p>
          </div>

          {/* Divider */}
          <div className="hidden sm:block w-px self-stretch bg-[rgba(17,24,39,.06)]" />
          <div className="block sm:hidden w-full h-px bg-[rgba(17,24,39,.06)]" />

          {/* 4 breakdown pills — fill remaining space */}
          <div className="flex-1 w-full">
            <p className="text-xs text-[#667085] font-medium mb-3 uppercase tracking-wide">
              Score Breakdown
            </p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Profit', value: diagnosis.scoreBreakdown.profitScore, max: 30 },
                { label: 'Campaign', value: diagnosis.scoreBreakdown.campaignScore, max: 30 },
                { label: 'Offer', value: diagnosis.scoreBreakdown.offerScore, max: 20 },
                { label: 'Review', value: diagnosis.scoreBreakdown.reviewScore, max: 20 },
              ].map((item) => {
                const pct = (item.value / item.max) * 100;
                const pillColor = pct >= 70 ? '#16a34a' : pct >= 40 ? '#1a73e8' : '#dc2626';
                return (
                  <div
                    key={item.label}
                    className="rounded-xl px-3 py-2.5"
                    style={{ background: '#f8faff', border: '1px solid rgba(17,24,39,.06)' }}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="flex items-center gap-1 text-xs text-[#667085] font-medium">
                        {item.label}
                        <Tooltip text={SCORE_TOOLTIP[item.label]} />
                      </span>
                      <span className="text-xs font-bold" style={{ color: pillColor }}>
                        {item.value}<span className="text-[#9aa0ab] font-normal">/{item.max}</span>
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#e9eef7] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          background: pillColor,
                          transition: 'width 1.2s cubic-bezier(.4,0,.2,1)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 2: Campaign Readiness + Profit Leak — 50/50 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Campaign Readiness */}
          <div
            className="rounded-3xl p-6 flex flex-col"
            style={{
              background: 'rgba(255,255,255,.88)',
              border: '1px solid rgba(255,255,255,.9)',
              boxShadow: '0 12px 34px rgba(28,45,84,.08)',
            }}
          >
            <p className="text-xs text-[#667085] font-medium mb-4 uppercase tracking-wide">
              Campaign Readiness
            </p>
            <div className="flex-1 flex flex-col justify-center gap-3">
              <div className="flex items-center gap-2">
                {VERDICT_ICON[diagnosis.campaignReadiness]}
                <Badge className={`text-sm px-3 py-1.5 ${VERDICT_COLOR[diagnosis.campaignReadiness]}`}>
                  {diagnosis.campaignReadiness}
                </Badge>
              </div>
              <p className="text-sm text-[#667085] leading-relaxed">{diagnosis.profitHealth}</p>
            </div>
            <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(17,24,39,.06)' }}>
              <p className="text-xs text-[#9aa0ab] mb-1 uppercase tracking-wide">Bottleneck Utama</p>
              <p className="font-semibold text-sm text-[#111827]">{diagnosis.mainBottleneck}</p>
            </div>
          </div>

          {/* Profit Leak Detector */}
          <div
            className="rounded-3xl p-6"
            style={{
              background: 'rgba(255,255,255,.88)',
              border: '1px solid rgba(255,255,255,.9)',
              boxShadow: '0 12px 34px rgba(28,45,84,.08)',
            }}
          >
            <p className="text-xs text-[#667085] font-medium mb-4 uppercase tracking-wide">
              Profit Leak Detector
            </p>
            <div className="space-y-2.5">
              {[
                { label: 'Harga Jual', value: `Rp${input.price.toLocaleString('id-ID')}` },
                { label: 'Fee Marketplace', value: `Rp${profit.marketplaceFee.toLocaleString('id-ID')}` },
                { label: 'Profit Bersih/Order', value: `Rp${profit.profitPerOrder.toLocaleString('id-ID')}`, bold: true },
                { label: 'Margin', value: `${profit.marginPercent}%`, bold: true },
                { label: 'Max Ads Aman', value: `Rp${profit.maxSafeAdsPerOrder.toLocaleString('id-ID')}`, bold: true },
              ].map((row) => (
                <div key={row.label} className="flex justify-between items-center">
                  <span className="text-sm text-[#667085]">{row.label}</span>
                  <span className={`text-sm ${row.bold ? 'font-semibold text-[#111827]' : ''}`}>
                    {row.value}
                  </span>
                </div>
              ))}
              <div className="pt-2" style={{ borderTop: '1px solid rgba(17,24,39,.06)' }}>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[#667085]">Status Profit</span>
                  <Badge className={`text-xs ${PROFIT_STATUS_COLOR[profit.status]}`}>
                    {profit.status}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Priority Fixes */}
        <div
          className="rounded-3xl p-6 mb-4"
          style={{
            background: 'rgba(255,255,255,.88)',
            border: '1px solid rgba(255,255,255,.9)',
            boxShadow: '0 12px 34px rgba(28,45,84,.08)',
          }}
        >
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2"><Search size={18} /> AI Priority Fixes</h2>          <div className="space-y-3">
            {diagnosis.priorityFixes.map((fix) => (
              <div
                key={fix.priority}
                className="rounded-2xl p-4"
                style={{ background: '#f8faff', border: '1px solid rgba(17,24,39,.06)' }}
              >
                <div className="flex items-start gap-3 mb-2">
                  <span className="w-6 h-6 rounded-full bg-[#1a73e8] text-white text-xs font-semibold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {fix.priority}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="font-semibold text-sm">{fix.title}</p>
                    </div>
                    <p className="text-sm text-[#667085] leading-relaxed">{fix.explanation}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge className={`text-xs ${IMPACT_COLOR[fix.impact]}`}>
                        Impact: {fix.impact}
                      </Badge>
                      <Badge className="text-xs bg-[#f1f3f4] text-[#344054] border-[#e0e0e0] flex items-center gap-1">
                        {AREA_ICON[fix.area] ?? null} {fix.area}
                      </Badge>
                      <span className="text-xs text-[#9aa0ab] self-center">
                        Effort: {fix.effort}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Plan */}
        <div
          className="rounded-3xl p-6 mb-4"
          style={{
            background: 'rgba(255,255,255,.88)',
            border: '1px solid rgba(255,255,255,.9)',
            boxShadow: '0 12px 34px rgba(28,45,84,.08)',
          }}
        >
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2"><CalendarDays size={18} /> Action Plan 7 Hari</h2>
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
        </div>

        {/* Review Radar Lite */}
        <div
          className="rounded-3xl p-6 mb-4"
          style={{
            background: 'rgba(255,255,255,.88)',
            border: '1px solid rgba(255,255,255,.9)',
            boxShadow: '0 12px 34px rgba(28,45,84,.08)',
          }}
        >
          <h2 className="font-semibold text-lg mb-3 flex items-center gap-2"><Star size={18} /> Review Radar Lite</h2>
          {diagnosis.reviewInsight ? (
            <p className="text-sm text-[#667085] leading-relaxed">{diagnosis.reviewInsight}</p>
          ) : (
            <div
              className="rounded-2xl p-4 text-center"
              style={{ background: '#f8faff', border: '1px solid rgba(17,24,39,.06)' }}
            >
              <p className="text-sm text-[#9aa0ab]">
                Tidak ada review pelanggan yang dimasukkan.{' '}
                <Link href="/diagnosis" className="text-[#1a73e8] font-medium hover:underline">
                  Tambahkan review
                </Link>{' '}
                untuk analisis sentimen yang lebih akurat.
              </p>
            </div>
          )}
        </div>

        {/* CTA to Report */}
        <div
          className="rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style={{ background: '#202124', color: '#fff' }}
        >
          <div>
            <p className="font-semibold">Final Growth Report siap dibuat</p>
            <p className="text-white/70 text-sm mt-1">
              Executive summary, semua insight, dan action plan dalam satu laporan.
            </p>
          </div>
          <div className="flex gap-2 flex-shrink-0 flex-wrap">
            <Link href="/diagnosis">
              <Button variant="outline" className="rounded-full text-sm bg-white/10 border-white/20 text-white hover:bg-white/20">
                Mulai Ulang
              </Button>
            </Link>
            <Link href="/chat">
              <Button variant="outline" className="rounded-full text-sm bg-white/10 border-white/20 text-white hover:bg-white/20 flex items-center gap-2">
                <MessageSquare size={15} /> Tanya AI
              </Button>
            </Link>
            <Link href="/report">
              <Button className="rounded-full bg-[#1a73e8] text-white border-0 whitespace-nowrap flex items-center gap-2">
                <BarChart2 size={16} /> Generate Final Report
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
