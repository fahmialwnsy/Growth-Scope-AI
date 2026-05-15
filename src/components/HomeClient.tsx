'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import AIChatWidget from '@/components/AIChatWidget';
import SamplePicker from '@/components/SamplePicker';
import {
  DollarSign,
  Target,
  AlertTriangle,
  Shield,
  Stethoscope,
  BarChart2,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  Users,
  FileText,
  Star,
  MessageSquare,
  CalendarDays,
  TrendingUp,
  HelpCircle,
  ChevronDown,
  Calculator,
  Bot,
  PenLine,
  LayoutDashboard,
  ScrollText,
  Zap,
  Search,
} from 'lucide-react';


/* ─── Scroll-reveal hook ─── */
function useReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

/* ─── Animated score ring ─── */
function ScoreRing({ score }: { score: number }) {
  const { ref, visible } = useReveal(0.3);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!visible) return;
    let frame: number;
    const start = performance.now();
    const duration = 1200;
    const animate = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3); // ease-out cubic
      setCurrent(Math.round(ease * score));
      if (t < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [visible, score]);

  const pct = (current / 100) * 100;

  return (
    <div ref={ref} className="w-52 h-52 rounded-full flex items-center justify-center mb-5"
      style={{ background: `conic-gradient(#1a73e8 0 ${pct}%, #e9eef7 ${pct}% 100%)`, transition: 'none' }}
    >
      <div className="w-40 h-40 rounded-full bg-white flex flex-col items-center justify-center"
        style={{ boxShadow: 'inset 0 0 0 1px rgba(17,24,39,.08)' }}
      >
        <span className="text-5xl font-bold tracking-tight leading-none">{current}</span>
        <span className="text-[#667085] text-sm font-semibold">/100</span>
      </div>
    </div>
  );
}

/* ─── Reveal wrapper ─── */
function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, visible } = useReveal();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(28px)',
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

// ─── Preview Tabs (Hybrid C+B) ───────────────────────────────────────────────

type PreviewCase = {
  id: string;
  emoji: string;
  label: string;
  tagline: string;
  platforms: string[];
  verdict: 'Ready to Scale' | 'Fix Before Launch' | 'Stop & Repair Offer';
  score: number;
  scoreStatus: string;
  scoreDesc: string;
  breakdown: { label: string; value: number; max: number }[];
  inputs: { label: string; value: string }[];
  insights: {
    icon: React.ReactNode;
    title: string;
    desc: string;
    badge: string;
    badgeClass: string;
  }[];
};

const VERDICT_STYLE: Record<PreviewCase['verdict'], { pill: string; glow: string; dot: string }> = {
  'Ready to Scale':    { pill: 'bg-green-50 text-green-700 border-green-200',  glow: 'rgba(22,163,74,.12)',   dot: '#16a34a' },
  'Fix Before Launch': { pill: 'bg-yellow-50 text-yellow-700 border-yellow-200', glow: 'rgba(249,171,0,.12)', dot: '#d97706' },
  'Stop & Repair Offer': { pill: 'bg-red-50 text-red-700 border-red-200',     glow: 'rgba(220,38,38,.12)',   dot: '#dc2626' },
};

const PREVIEW_CASES: PreviewCase[] = [
  {
    id: 'cemilan',
    emoji: '🍿',
    label: 'Cemilan Nusantara',
    tagline: 'Margin 53% — aman scale iklan',
    platforms: ['Tokopedia', 'Instagram'],
    verdict: 'Ready to Scale',
    score: 84,
    scoreStatus: 'Siap Scale',
    scoreDesc: 'Margin sehat, review bagus, offer kuat. Saatnya naikkan budget iklan secara bertahap.',
    breakdown: [
      { label: 'Profit', value: 28, max: 30 },
      { label: 'Campaign', value: 26, max: 30 },
      { label: 'Offer', value: 16, max: 20 },
      { label: 'Review', value: 14, max: 20 },
    ],
    inputs: [
      { label: 'Harga Jual', value: 'Rp35.000' },
      { label: 'HPP / Modal', value: 'Rp12.000' },
      { label: 'Fee Marketplace', value: '5%' },
      { label: 'Packaging', value: 'Rp2.500' },
      { label: 'Budget Iklan', value: 'Rp300.000' },
      { label: 'Jumlah Order', value: '145 order' },
    ],
    insights: [
      { icon: <DollarSign size={16} className="text-green-600" />, title: 'Profit Health', desc: 'Profit bersih Rp18.750/order. Margin 53.6% — jauh di atas batas aman.', badge: 'Sehat', badgeClass: 'bg-green-50 text-green-700 border-green-200' },
      { icon: <TrendingUp size={16} className="text-green-600" />, title: 'Verdict Iklan', desc: 'Margin cukup tebal untuk scale. Max ads aman Rp15.000/order.', badge: 'Ready to Scale', badgeClass: 'bg-green-50 text-green-700 border-green-200' },
      { icon: <Star size={16} className="text-green-600" />, title: 'Review Signal', desc: 'Review konsisten positif — repeat order tinggi, packaging aman.', badge: 'Sinyal Kuat', badgeClass: 'bg-green-50 text-green-700 border-green-200' },
      { icon: <Shield size={16} className="text-blue-700" />, title: 'Batas Aman Iklan', desc: 'Bisa belanja iklan sampai Rp15.000/order tanpa gerus profit.', badge: 'Rp15.000/order', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
    ],
  },
  {
    id: 'glow',
    emoji: '✨',
    label: 'Glow.id Skincare',
    tagline: 'Iklan Rp2jt/hari, ROAS tidak pernah positif',
    platforms: ['TikTok Shop', 'Shopee'],
    verdict: 'Fix Before Launch',
    score: 58,
    scoreStatus: 'Perlu Diperbaiki',
    scoreDesc: 'Margin sebenarnya oke, tapi offer lemah dan copy iklan tidak ada urgensi beli.',
    breakdown: [
      { label: 'Profit', value: 24, max: 30 },
      { label: 'Campaign', value: 16, max: 30 },
      { label: 'Offer', value: 10, max: 20 },
      { label: 'Review', value: 8, max: 20 },
    ],
    inputs: [
      { label: 'Harga Jual', value: 'Rp89.000' },
      { label: 'HPP / Modal', value: 'Rp28.000' },
      { label: 'Fee Marketplace', value: '12%' },
      { label: 'Packaging', value: 'Rp4.000' },
      { label: 'Budget Iklan', value: 'Rp2.000.000' },
      { label: 'Jumlah Order', value: '85 order' },
    ],
    insights: [
      { icon: <DollarSign size={16} className="text-green-600" />, title: 'Profit Health', desc: 'Profit bersih Rp46.320/order. Margin 52% — sebenarnya sehat.', badge: 'Sehat', badgeClass: 'bg-green-50 text-green-700 border-green-200' },
      { icon: <Target size={16} className="text-yellow-600" />, title: 'Verdict Iklan', desc: 'Tahan dulu. Offer belum kuat — tidak ada alasan beli sekarang vs besok.', badge: 'Fix Before Launch', badgeClass: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
      { icon: <AlertTriangle size={16} className="text-red-500" />, title: 'Masalah Utama', desc: 'Copy iklan generik. "Terbaik untuk semua jenis kulit" tidak spesifik.', badge: 'Copy Lemah', badgeClass: 'bg-red-50 text-red-700 border-red-200' },
      { icon: <Shield size={16} className="text-blue-700" />, title: 'Batas Aman Iklan', desc: 'Secara angka bisa iklan sampai Rp37.000/order — tapi fix offer dulu.', badge: 'Rp37.000/order', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
    ],
  },
  {
    id: 'dapur',
    emoji: '🍱',
    label: 'Dapur Mak Sari',
    tagline: 'Order 200/bulan tapi tabungan tidak nambah',
    platforms: ['WhatsApp', 'GoFood'],
    verdict: 'Stop & Repair Offer',
    score: 22,
    scoreStatus: 'Tidak Siap',
    scoreDesc: 'Profit bersih hanya Rp100/order. Iklan apapun akan memperparah kerugian.',
    breakdown: [
      { label: 'Profit', value: 0, max: 30 },
      { label: 'Campaign', value: 4, max: 30 },
      { label: 'Offer', value: 10, max: 20 },
      { label: 'Review', value: 8, max: 20 },
    ],
    inputs: [
      { label: 'Harga Jual', value: 'Rp22.000' },
      { label: 'HPP / Modal', value: 'Rp14.000' },
      { label: 'Fee Marketplace', value: '20%' },
      { label: 'Packaging', value: 'Rp3.500' },
      { label: 'Budget Iklan', value: 'Rp200.000' },
      { label: 'Jumlah Order', value: '200 order' },
    ],
    insights: [
      { icon: <DollarSign size={16} className="text-red-500" />, title: 'Profit Health', desc: 'Profit bersih hanya Rp100/order setelah fee GoFood 20% + packaging.', badge: 'Bahaya', badgeClass: 'bg-red-50 text-red-700 border-red-200' },
      { icon: <AlertTriangle size={16} className="text-red-500" />, title: 'Verdict Iklan', desc: 'Hentikan semua iklan sekarang. Setiap order tambahan = rugi lebih banyak.', badge: 'Stop & Repair', badgeClass: 'bg-red-50 text-red-700 border-red-200' },
      { icon: <Target size={16} className="text-red-500" />, title: 'Masalah Utama', desc: 'Fee platform 20% terlalu besar untuk margin produk ini. Harga jual harus naik.', badge: 'Harga Terlalu Murah', badgeClass: 'bg-red-50 text-red-700 border-red-200' },
      { icon: <Shield size={16} className="text-red-500" />, title: 'Batas Aman Iklan', desc: 'Tidak ada ruang untuk iklan. Max ads aman hanya Rp80/order.', badge: 'Rp80/order', badgeClass: 'bg-red-50 text-red-700 border-red-200' },
    ],
  },
];

function MiniScoreRing({ score, color, animate }: { score: number; color: string; animate: boolean }) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const dash = animate ? (score / 100) * circ : 0;
  return (
    <svg width="112" height="112" viewBox="0 0 112 112" className="-rotate-90">
      <circle cx="56" cy="56" r={r} fill="none" stroke="#e9eef7" strokeWidth="10" />
      <circle
        cx="56" cy="56" r={r} fill="none"
        stroke={color} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`}
        style={{ transition: animate ? 'stroke-dasharray 1s cubic-bezier(.4,0,.2,1) 0.1s' : 'none' }}
      />
    </svg>
  );
}

function PreviewTabs() {
  const [active, setActive] = useState(0);
  const [prevActive, setPrevActive] = useState<number | null>(null);
  const [animating, setAnimating] = useState(false);
  const [scoreAnimate, setScoreAnimate] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [sectionVisible, setSectionVisible] = useState(false);

  // Intersection observer to trigger score animation
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setSectionVisible(true); setScoreAnimate(true); obs.disconnect(); } },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Auto-cycle every 4s
  useEffect(() => {
    if (!sectionVisible) return;
    timerRef.current = setTimeout(() => switchTab((active + 1) % PREVIEW_CASES.length), 4000);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [active, sectionVisible]);

  function switchTab(idx: number) {
    if (idx === active || animating) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    setPrevActive(active);
    setAnimating(true);
    setScoreAnimate(false);
    setTimeout(() => {
      setActive(idx);
      setAnimating(false);
      setScoreAnimate(true);
      setPrevActive(null);
    }, 220);
  }

  const c = PREVIEW_CASES[active];
  const vs = VERDICT_STYLE[c.verdict];
  const scoreColor = c.verdict === 'Ready to Scale' ? '#16a34a' : c.verdict === 'Fix Before Launch' ? '#d97706' : '#dc2626';

  return (
    <div ref={sectionRef}>
      {/* Tab bar */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {PREVIEW_CASES.map((pc, i) => {
          const vs2 = VERDICT_STYLE[pc.verdict];
          const isActive = i === active;
          return (
            <button
              key={pc.id}
              onClick={() => switchTab(i)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all"
              style={{
                background: isActive ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.5)',
                border: isActive ? `1px solid ${vs2.dot}33` : '1px solid rgba(17,24,39,.07)',
                color: isActive ? '#111827' : '#667085',
                boxShadow: isActive ? `0 4px 16px ${vs2.glow}` : 'none',
                transform: isActive ? 'translateY(-1px)' : 'none',
              }}
            >
              <span>{pc.emoji}</span>
              <span className="hidden sm:inline">{pc.label}</span>
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: vs2.dot }}
              />
            </button>
          );
        })}
        {/* Auto-cycle progress bar */}
        <div className="ml-auto self-center hidden sm:flex items-center gap-2">
          <span className="text-xs text-[#9aa0ab]">Auto</span>
          <div className="w-16 h-1 rounded-full bg-[#e9eef7] overflow-hidden">
            <div
              key={`${active}-progress`}
              className="h-full rounded-full"
              style={{
                background: vs.dot,
                animation: sectionVisible ? 'tabProgress 4s linear forwards' : 'none',
              }}
            />
          </div>
        </div>
      </div>

      {/* Main panel */}
      <div
        className="rounded-[28px] overflow-hidden"
        style={{
          background: 'rgba(255,255,255,.92)',
          border: `1px solid ${vs.dot}22`,
          boxShadow: `0 16px 48px ${vs.glow}, 0 2px 8px rgba(28,45,84,.06)`,
          transition: 'border 0.4s ease, box-shadow 0.4s ease',
        }}
      >
        {/* Verdict header strip */}
        <div
          className="flex items-center justify-between px-6 py-3 border-b"
          style={{ background: `${vs.dot}0d`, borderColor: `${vs.dot}22` }}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-lg">{c.emoji}</span>
            <div>
              <span className="text-sm font-semibold text-[#111827]">{c.label}</span>
              <span className="text-xs text-[#667085] ml-2">{c.tagline}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {c.platforms.map(p => (
              <span key={p} className="hidden sm:inline text-xs px-2 py-0.5 rounded-full bg-[#f1f3f4] text-[#667085]">{p}</span>
            ))}
            <Badge className={`text-xs font-semibold ${vs.pill}`}>{c.verdict}</Badge>
          </div>
        </div>

        {/* Body: input (left) + output (right) */}
        <div
          className="grid grid-cols-1 md:grid-cols-[280px_1fr]"
          style={{
            opacity: animating ? 0 : 1,
            transform: animating ? 'translateY(6px)' : 'translateY(0)',
            transition: 'opacity 0.22s ease, transform 0.22s ease',
          }}
        >
          {/* LEFT — Input panel (muted) */}
          <div
            className="p-5 border-b md:border-b-0 md:border-r"
            style={{ background: '#f8faff', borderColor: 'rgba(17,24,39,.06)' }}
          >
            <p className="text-[10px] font-bold text-[#9aa0ab] uppercase tracking-widest mb-3">Data Input</p>
            <div className="space-y-2">
              {c.inputs.map((inp) => (
                <div key={inp.label} className="flex justify-between items-center">
                  <span className="text-xs text-[#9aa0ab]">{inp.label}</span>
                  <span className="text-xs font-semibold text-[#667085]">{inp.value}</span>
                </div>
              ))}
            </div>
            {/* Mini divider */}
            <div className="my-4 h-px bg-[rgba(17,24,39,.06)]" />
            <p className="text-[10px] font-bold text-[#9aa0ab] uppercase tracking-widest mb-3">Score Breakdown</p>
            <div className="space-y-2">
              {c.breakdown.map((b) => {
                const pct = (b.value / b.max) * 100;
                const col = pct >= 70 ? '#16a34a' : pct >= 30 ? '#d97706' : '#dc2626';
                return (
                  <div key={b.label}>
                    <div className="flex justify-between mb-1">
                      <span className="text-xs text-[#9aa0ab]">{b.label}</span>
                      <span className="text-xs font-bold" style={{ color: col }}>{b.value}<span className="text-[#c4cdd8] font-normal">/{b.max}</span></span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#e9eef7] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: scoreAnimate ? `${pct}%` : '0%',
                          background: col,
                          transition: scoreAnimate ? 'width 0.8s cubic-bezier(.4,0,.2,1) 0.3s' : 'none',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT — Output panel (vivid) */}
          <div className="p-5 flex flex-col gap-4">
            {/* Score ring + status */}
            <div className="flex items-center gap-4">
              <div className="relative flex-shrink-0">
                <MiniScoreRing score={c.score} color={scoreColor} animate={scoreAnimate} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold leading-none" style={{ color: scoreColor }}>{c.score}</span>
                  <span className="text-[#9aa0ab] text-[10px]">/100</span>
                </div>
              </div>
              <div>
                <p className="text-lg font-semibold text-[#111827]">{c.scoreStatus}</p>
                <p className="text-xs text-[#667085] leading-relaxed max-w-[280px] mt-0.5">{c.scoreDesc}</p>
              </div>
            </div>

            {/* Insight rows — stagger reveal */}
            <div className="space-y-2">
              {c.insights.map((ins, i) => (
                <div
                  key={ins.title}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-3 bg-white"
                  style={{
                    border: '1px solid rgba(17,24,39,.07)',
                    opacity: scoreAnimate ? 1 : 0,
                    transform: scoreAnimate ? 'translateX(0)' : 'translateX(12px)',
                    transition: `opacity 0.35s ease ${i * 80 + 200}ms, transform 0.35s ease ${i * 80 + 200}ms`,
                  }}
                >
                  <div className="w-8 h-8 rounded-xl bg-[#f3f6fb] flex items-center justify-center flex-shrink-0">
                    {ins.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#111827]">{ins.title}</p>
                    <p className="text-[11px] text-[#667085] leading-snug mt-0.5 truncate">{ins.desc}</p>
                  </div>
                  <Badge className={`text-[10px] whitespace-nowrap flex-shrink-0 ${ins.badgeClass}`}>{ins.badge}</Badge>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div
              className="rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 mt-auto"
              style={{ background: '#141529' }}
            >
              <div>
                <p className="text-white text-xs font-semibold">Cek kondisi bisnis kamu</p>
                <p className="text-white/50 text-[11px] mt-0.5">Hasil keluar dalam 3 menit</p>
              </div>
              <Link href="/diagnosis">
                <Button
                  className="rounded-full text-xs h-8 px-4 flex-shrink-0 flex items-center gap-1.5"
                  style={{ background: '#1a73e8', color: '#fff', border: 'none' }}
                >
                  <Sparkles size={12} /> Mulai Diagnosis
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes tabProgress {
          from { width: 0% }
          to   { width: 100% }
        }
      `}</style>
    </div>
  );
}

/* ── Hybrid B+C: Feature Swap Card ── */
const SWAP_ITEMS = [
  {
    before: { icon: <Calculator size={15} />, label: 'Kalkulator HPP biasa' },
    after:  { icon: <DollarSign size={15} />, label: 'Profit Leak Detector', sub: 'tahu bocor di mana', iconBg: 'bg-green-50 text-green-600' },
  },
  {
    before: { icon: <Bot size={15} />, label: 'Chatbot bisnis generik' },
    after:  { icon: <Target size={15} />, label: 'Campaign Readiness', sub: 'siap iklan atau belum', iconBg: 'bg-blue-50 text-blue-600' },
  },
  {
    before: { icon: <PenLine size={15} />, label: 'Generator caption / konten' },
    after:  { icon: <Zap size={15} />, label: 'AI Action Plan', sub: 'langkah konkret minggu ini', iconBg: 'bg-yellow-50 text-yellow-600' },
  },
  {
    before: { icon: <LayoutDashboard size={15} />, label: 'Dashboard analytics rumit' },
    after:  { icon: <Search size={15} />, label: 'Review Radar', sub: 'insight dari suara pelanggan', iconBg: 'bg-purple-50 text-purple-600' },
  },
  {
    before: { icon: <ScrollText size={15} />, label: 'Laporan keuangan panjang' },
    after:  { icon: <FileText size={15} />, label: 'Final Growth Report', sub: 'laporan yang bisa dibagikan', iconBg: 'bg-orange-50 text-orange-600' },
  },
];

function SwapCard({ item, index, sectionVisible }: {
  item: typeof SWAP_ITEMS[0];
  index: number;
  sectionVisible: boolean;
}) {
  const [swapped, setSwapped] = useState(false);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    if (!sectionVisible) return;
    // stagger: each card flips 200ms apart, starting after 300ms
    const delay = 300 + index * 200;
    const t1 = setTimeout(() => setFlipping(true), delay);
    const t2 = setTimeout(() => { setSwapped(true); setFlipping(false); }, delay + 320);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [sectionVisible, index]);

  const cardEnterDelay = index * 60;

  return (
    <div
      style={{
        opacity: sectionVisible ? 1 : 0,
        transform: sectionVisible ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.45s ease ${cardEnterDelay}ms, transform 0.45s ease ${cardEnterDelay}ms`,
      }}
    >
      <div
        className="relative rounded-2xl overflow-hidden"
        style={{
          minHeight: 88,
          border: swapped ? '1px solid rgba(26,115,232,.18)' : '1px solid rgba(17,24,39,.07)',
          background: swapped ? 'rgba(232,240,254,.45)' : '#f7f8fa',
          boxShadow: swapped ? '0 4px 16px rgba(26,115,232,.08)' : 'none',
          transition: 'border 0.4s ease, background 0.4s ease, box-shadow 0.4s ease',
        }}
      >
        {/* Flip overlay — slides up to reveal "after" */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: '#1a73e8',
            borderRadius: 'inherit',
            transform: flipping ? 'scaleY(1)' : 'scaleY(0)',
            transformOrigin: 'bottom',
            transition: flipping ? 'transform 0.16s ease-in' : 'transform 0.16s ease-out',
            zIndex: 10,
          }}
        />

        {/* BEFORE state */}
        <div
          className="flex items-center gap-3 px-4 py-4 absolute inset-0"
          style={{
            opacity: swapped ? 0 : 1,
            transition: 'opacity 0.1s ease',
            pointerEvents: swapped ? 'none' : 'auto',
          }}
        >
          <span className="flex-shrink-0 text-[#c4cdd8]">{item.before.icon}</span>
          <span className="text-sm text-[#b0b8c4] line-through decoration-[#d1d5db] leading-snug">
            {item.before.label}
          </span>
        </div>

        {/* AFTER state */}
        <div
          className="flex items-start gap-3 px-4 py-4"
          style={{
            opacity: swapped ? 1 : 0,
            transition: 'opacity 0.2s ease 0.05s',
          }}
        >
          <span
            className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${item.after.iconBg}`}
            style={{
              transform: swapped ? 'scale(1)' : 'scale(0.6)',
              transition: 'transform 0.35s cubic-bezier(.34,1.56,.64,1) 0.05s',
            }}
          >
            {item.after.icon}
          </span>
          <div className="min-w-0 pt-0.5">
            <p className="text-sm font-semibold text-[#111827] leading-snug">{item.after.label}</p>
            <p className="text-xs text-[#1a73e8] font-medium mt-0.5">{item.after.sub}</p>
          </div>
          {/* Checkmark */}
          <span
            className="ml-auto flex-shrink-0 w-5 h-5 rounded-full bg-[#1a73e8] flex items-center justify-center"
            style={{
              opacity: swapped ? 1 : 0,
              transform: swapped ? 'scale(1)' : 'scale(0)',
              transition: 'opacity 0.3s ease 0.15s, transform 0.3s cubic-bezier(.34,1.56,.64,1) 0.15s',
            }}
          >
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}

function ComparisonSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [allSwapped, setAllSwapped] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // "all swapped" fires after last card finishes: 300 + 4*200 + 320 = 1420ms
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => setAllSwapped(true), 1500);
    return () => clearTimeout(t);
  }, [visible]);

  return (
    <div ref={ref}>
      {/* "Bukan ini" muted strip */}
      <div
        className="flex flex-wrap items-center gap-2 mb-6 px-1"
        style={{
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.4s ease',
        }}
      >
        <span className="text-xs font-bold text-[#c4cdd8] uppercase tracking-widest mr-1">Bukan ini:</span>
        {SWAP_ITEMS.map((item) => (
          <span
            key={item.before.label}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs text-[#b0b8c4] line-through"
            style={{ background: '#f1f3f5', border: '1px solid rgba(17,24,39,.06)' }}
          >
            <span className="text-[#d1d5db]">{item.before.icon}</span>
            {item.before.label}
          </span>
        ))}
      </div>

      {/* Arrow + label */}
      <div
        className="flex items-center gap-3 mb-5 px-1"
        style={{
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.4s ease 0.15s',
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: '#1a73e8' }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M6 1v10M6 11l-3-3M6 11l3-3" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-[#344054]">GrowthScope AI menggantinya dengan:</span>
        </div>
        {/* "All done" glow badge */}
        <span
          className="ml-auto text-xs font-semibold px-3 py-1 rounded-full"
          style={{
            background: allSwapped ? '#eaf7ee' : 'transparent',
            color: allSwapped ? '#137333' : 'transparent',
            border: allSwapped ? '1px solid rgba(22,163,74,.2)' : '1px solid transparent',
            transition: 'all 0.5s ease',
          }}
        >
          ✓ 5 tools diganti
        </span>
      </div>

      {/* Feature swap cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {SWAP_ITEMS.map((item, i) => (
          <SwapCard key={item.after.label} item={item} index={i} sectionVisible={visible} />
        ))}
      </div>

      {/* Bottom CTA strip */}
      <div
        className="mt-6 rounded-2xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap"
        style={{
          background: allSwapped ? 'rgba(26,115,232,.06)' : '#f8faff',
          border: allSwapped ? '1px solid rgba(26,115,232,.15)' : '1px solid rgba(17,24,39,.06)',
          transition: 'background 0.5s ease, border 0.5s ease',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(12px)',
          transitionProperty: 'opacity, transform, background, border',
          transitionDuration: '0.5s, 0.5s, 0.5s, 0.5s',
          transitionDelay: '0.8s, 0.8s, 0s, 0s',
        }}
      >
        <div>
          <p className="text-sm font-semibold text-[#111827]">Semua dalam satu diagnosis. 3 menit.</p>
          <p className="text-xs text-[#667085] mt-0.5">Tidak perlu install. Tidak perlu daftar.</p>
        </div>
        <Link href="/diagnosis">
          <Button
            className="rounded-full text-sm flex items-center gap-2 flex-shrink-0"
            style={{ background: '#1a73e8', color: '#fff', border: 'none' }}
          >
            <Sparkles size={14} /> Coba Sekarang
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function HomeClient() {
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [samplePickerOpen, setSamplePickerOpen] = useState(false);

  return (
    <div
      className="min-h-screen relative overflow-x-hidden"
      style={{
        background:
          'radial-gradient(circle at 18% 8%, rgba(232,240,254,.92), transparent 31%), radial-gradient(circle at 82% 22%, rgba(222,237,255,.9), transparent 30%), radial-gradient(circle at 74% 70%, rgba(211,226,255,.8), transparent 29%), linear-gradient(135deg, #ffffff 0%, #f8fbff 44%, #edf4ff 100%)',
      }}
    >
      {/* Grid pattern overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(26,115,232,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(26,115,232,.12) 1px, transparent 1px)',
          backgroundSize: '58px 58px',
          maskImage: 'radial-gradient(circle at 50% 25%, black, transparent 76%)',
          opacity: 0.7,
        }}
      />


      {/* 4D — Node highlights on grid intersections */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {[
          { top: '14%',  left: '22%',  delay: '0s'    },
          { top: '28%',  left: '67%',  delay: '1.4s'  },
          { top: '42%',  left: '38%',  delay: '2.8s'  },
          { top: '18%',  left: '52%',  delay: '0.7s'  },
          { top: '55%',  left: '78%',  delay: '3.5s'  },
          { top: '62%',  left: '15%',  delay: '1.9s'  },
          { top: '35%',  left: '85%',  delay: '4.2s'  },
          { top: '48%',  left: '48%',  delay: '2.1s'  },
        ].map((n, i) => (
          <div
            key={i}
            className="node-dot absolute"
            style={{ top: n.top, left: n.left, animationDelay: n.delay }}
          />
        ))}
      </div>

      {/* Topbar */}
      <header className="relative z-10">
      <div className="max-w-[1180px] mx-auto px-6 h-[86px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 font-semibold text-[#344054]">
          <div
            className="w-8 h-8 rounded-xl flex-shrink-0"
            style={{
              background: 'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
              boxShadow: 'inset 0 0 0 5px rgba(255,255,255,.62), 0 10px 25px rgba(66,133,244,.20)',
            }}
          />
          <span>
            GrowthScope AI{' '}
            <span className="text-[#667085] font-medium text-sm">v0.1</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475467]">
          <a href="#untuk-siapa" className="hover:text-[#111827] transition-colors">Untuk Siapa</a>
          <a href="#fitur" className="hover:text-[#111827] transition-colors">Fitur</a>
          <a href="#preview" className="hover:text-[#111827] transition-colors">Contoh Hasil</a>
          <a href="#workflow" className="hover:text-[#111827] transition-colors">Cara Kerja</a>
          <Link href="/tentang" className="hover:text-[#111827] transition-colors">Tentang</Link>
          <Link href="/chat" className="flex items-center gap-1.5 hover:text-[#111827] transition-colors">
            <MessageSquare size={14} /> Chat AI
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/diagnosis" className="hidden md:block">
            <Button className="rounded-full bg-[#141529] text-white hover:bg-[#1e2040] border-0 shadow-lg flex items-center gap-2">
              <Sparkles size={16} /> Start Diagnosis
            </Button>
          </Link>
          {/* Mobile: CTA + hamburger */}
          <Link href="/diagnosis" className="md:hidden">
            <Button className="rounded-full bg-[#141529] text-white hover:bg-[#1e2040] border-0 shadow-lg flex items-center gap-2 text-sm px-4 h-9">
              <Sparkles size={14} /> Mulai
            </Button>
          </Link>
          <button
            className="md:hidden w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-black/5"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Buka menu"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              {mobileNavOpen ? (
                <path d="M4 4l12 12M16 4L4 16" stroke="#344054" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <>
                  <path d="M3 5h14M3 10h14M3 15h14" stroke="#344054" strokeWidth="1.8" strokeLinecap="round" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>
      </header>

      {/* Mobile nav dropdown */}
      {mobileNavOpen && (
        <div
          className="relative z-20 md:hidden mx-4 mb-2 rounded-2xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,.96)', border: '1px solid rgba(17,24,39,.08)', boxShadow: '0 8px 24px rgba(28,45,84,.10)' }}
        >
          {[
            { href: '#untuk-siapa', label: 'Untuk Siapa' },
            { href: '#fitur', label: 'Fitur' },
            { href: '#preview', label: 'Contoh Hasil' },
            { href: '#workflow', label: 'Cara Kerja' },
            { href: '/tentang', label: 'Tentang' },
            { href: '/chat', label: '💬 Chat AI' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="block px-5 py-3.5 text-sm font-medium text-[#344054] hover:bg-[#f3f6fb] transition-colors border-b last:border-0"
              style={{ borderColor: 'rgba(17,24,39,.06)' }}
              onClick={() => setMobileNavOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}

      <main className="relative z-10">
        {/* ── Hero ── */}
        <section className="max-w-[1180px] mx-auto px-6 pt-8 pb-12 relative">

          {/* Floating chips — repositioned to orbit headline (2 left, 2 right) */}
          {/* Left top — sejajar baris pertama headline */}
          <div className="hidden lg:flex absolute left-[1%] top-[28%] items-center gap-2 px-3 py-2 rounded-2xl text-sm font-semibold select-none pointer-events-none chip-glow-green"
            style={{ background: 'rgba(255,255,255,.92)', border: '1px solid rgba(22,163,74,.18)', boxShadow: '0 8px 24px rgba(22,163,74,.10)', backdropFilter: 'blur(12px)', animation: 'floatA 6s ease-in-out infinite' }}
          >
            <DollarSign size={16} className="text-green-600" />
            <span className="text-green-700">Profit: Sehat</span>
          </div>

          {/* Left bottom — sejajar baris kedua headline */}
          <div className="hidden lg:flex absolute left-[0%] top-[52%] items-center gap-2 px-3 py-2 rounded-2xl text-sm font-semibold select-none pointer-events-none chip-glow-blue"
            style={{ background: 'rgba(255,255,255,.92)', border: '1px solid rgba(26,115,232,.18)', boxShadow: '0 8px 24px rgba(26,115,232,.10)', backdropFilter: 'blur(12px)', animation: 'floatD 5.5s ease-in-out infinite' }}
          >
            <Shield size={16} className="text-blue-700" />
            <span className="text-blue-700">Max Ads: Rp8.400/order</span>
          </div>

          {/* Right top — sejajar baris pertama headline */}
          <div className="hidden lg:flex absolute right-[1%] top-[28%] items-center gap-2 px-3 py-2 rounded-2xl text-sm font-semibold select-none pointer-events-none chip-glow-yellow"
            style={{ background: 'rgba(255,255,255,.92)', border: '1px solid rgba(249,171,0,.22)', boxShadow: '0 8px 24px rgba(249,171,0,.12)', backdropFilter: 'blur(12px)', animation: 'floatB 7s ease-in-out infinite' }}
          >
            <Target size={16} className="text-yellow-600" />
            <span className="text-yellow-700">Fix Before Launch</span>
          </div>

          {/* Right bottom — sejajar baris kedua headline */}
          <div className="hidden lg:flex absolute right-[0%] top-[52%] items-center gap-2 px-3 py-2 rounded-2xl text-sm font-semibold select-none pointer-events-none chip-glow-red"
            style={{ background: 'rgba(255,255,255,.92)', border: '1px solid rgba(220,38,38,.15)', boxShadow: '0 8px 24px rgba(220,38,38,.08)', backdropFilter: 'blur(12px)', animation: 'floatC 8s ease-in-out infinite' }}
          >
            <AlertTriangle size={16} className="text-red-600" />
            <span className="text-red-600">Offer lemah</span>
          </div>

          {/* Hero content — staggered entrance */}
          <div className="text-center relative z-10 max-w-[860px] mx-auto">

            {/* Badge — bolder, accent color */}
            <div className="hero-badge inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-6"
              style={{
                border: '1px solid rgba(26,115,232,.30)',
                background: 'rgba(26,115,232,.08)',
                color: '#1a73e8',
                backdropFilter: 'blur(18px)',
                boxShadow: '0 4px 16px rgba(26,115,232,.12)',
              }}
            >
              <Sparkles size={14} /> AI Profit Doctor untuk UMKM
            </div>

            {/* Headline */}
            <h1 className="hero-h1 text-[clamp(52px,8.5vw,96px)] font-bold leading-[.93] tracking-[-0.08em] mb-6">
              <span className="text-[#586a77] font-bold block">Kamu rajin jualan.</span>
              <span>Tapi untungnya ke mana?</span>
            </h1>

            {/* Subtext — pain point, bukan deskripsi fitur */}
            <p className="hero-sub text-[#5d6b82] text-lg leading-relaxed mb-3 max-w-[560px] mx-auto">
              Banyak UMKM rugi tanpa sadar — karena tidak pernah hitung profit bersih setelah semua potongan.
            </p>

            {/* Stat anchor — angka konkret = kredibilitas */}
            <p className="hero-sub text-[#9aa0ab] text-sm mb-8 max-w-[480px] mx-auto">
              Fee marketplace, ongkir, packaging, iklan — semua masuk hitungan. Hasilnya keluar dalam 3 menit.
            </p>

            {/* CTAs — primary + secondary dengan contrast yang benar */}
            <div className="hero-cta flex justify-center gap-3 flex-wrap">
              <Link href="/diagnosis">
                <Button className="btn-shimmer rounded-full bg-[#1a73e8] text-white hover:bg-[#1557b0] border-0 shadow-lg px-6 h-11 text-base overflow-hidden relative">
                  Hitung Profit Saya
                </Button>
              </Link>
              <Button
                variant="outline"
                className="rounded-full h-11 px-6 text-base"
                style={{
                  background: '#f1f3f4',
                  border: '1px solid #d0d5dd',
                  color: '#344054',
                }}
                onClick={() => setSamplePickerOpen(true)}
              >
                Coba Data Sample
              </Button>
            </div>

            {/* Mobile chips row */}
            <div className="hero-cta lg:hidden flex justify-center gap-2 flex-wrap mt-6">
              {[
                { icon: <DollarSign size={13} className="text-green-600" />, label: 'Profit: Sehat', border: 'rgba(22,163,74,.18)', bg: 'rgba(240,253,244,.9)' },
                { icon: <Target size={13} className="text-yellow-600" />, label: 'Fix Before Launch', border: 'rgba(249,171,0,.22)', bg: 'rgba(255,251,235,.9)' },
                { icon: <AlertTriangle size={13} className="text-red-500" />, label: 'Offer lemah', border: 'rgba(220,38,38,.15)', bg: 'rgba(254,242,242,.9)' },
                { icon: <Shield size={13} className="text-blue-700" />, label: 'Max Ads: Rp8.400', border: 'rgba(26,115,232,.18)', bg: 'rgba(239,246,255,.9)' },
              ].map((chip) => (
                <div key={chip.label} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold select-none"
                  style={{ background: chip.bg, border: `1px solid ${chip.border}` }}
                >
                  {chip.icon}
                  <span className="text-[#344054]">{chip.label}</span>
                </div>
              ))}
            </div>

            {/* Social proof bar */}
            <div className="hero-cta flex flex-col items-center gap-3 mt-8">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {['bg-blue-400','bg-green-400','bg-yellow-400','bg-purple-400'].map((c, i) => (
                    <div key={i} className={`w-7 h-7 rounded-full border-2 border-white ${c} flex items-center justify-center text-white text-[10px] font-bold`}>
                      {['R','D','N','A'][i]}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-[#667085]">
                  <span className="font-semibold text-[#344054]">200+</span> owner UMKM sudah cek profit mereka
                </p>
              </div>

              {/* Platform badges */}
              <div className="flex items-center gap-2 flex-wrap justify-center">
                <span className="text-xs text-[#9aa0ab] font-medium">Cocok untuk:</span>
                {[
                  { label: 'Shopee', color: '#ee4d2d', bg: 'rgba(238,77,45,.08)', border: 'rgba(238,77,45,.18)' },
                  { label: 'TikTok Shop', color: '#010101', bg: 'rgba(0,0,0,.05)', border: 'rgba(0,0,0,.12)' },
                  { label: 'Instagram', color: '#c13584', bg: 'rgba(193,53,132,.07)', border: 'rgba(193,53,132,.16)' },
                  { label: 'WhatsApp', color: '#25d366', bg: 'rgba(37,211,102,.07)', border: 'rgba(37,211,102,.18)' },
                  { label: 'Tokopedia', color: '#42b549', bg: 'rgba(66,181,73,.07)', border: 'rgba(66,181,73,.18)' },
                ].map((p) => (
                  <span key={p.label}
                    className="px-2.5 py-1 rounded-full text-xs font-semibold select-none"
                    style={{ color: p.color, background: p.bg, border: `1px solid ${p.border}` }}
                  >
                    {p.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Scroll indicator — removed, tidak menambah value */}
          </div>
        </section>

        {/* Keyframes */}
        <style>{`
          /* Float chips */
          @keyframes floatA { 0%,100%{transform:translateY(0) rotate(-1deg)} 50%{transform:translateY(-10px) rotate(1deg)} }
          @keyframes floatB { 0%,100%{transform:translateY(0) rotate(1deg)} 50%{transform:translateY(-14px) rotate(-1deg)} }
          @keyframes floatC { 0%,100%{transform:translateY(0) rotate(-0.5deg)} 50%{transform:translateY(-8px) rotate(0.5deg)} }
          @keyframes floatD { 0%,100%{transform:translateY(0) rotate(1.5deg)} 50%{transform:translateY(-12px) rotate(-1.5deg)} }

          /* Hero entrance stagger */
          @keyframes fadeUp {
            from { opacity:0; transform:translateY(32px); }
            to   { opacity:1; transform:translateY(0); }
          }
          .hero-badge { animation: fadeUp .55s ease both; animation-delay: 80ms; }
          .hero-h1    { animation: fadeUp .6s  ease both; animation-delay: 200ms; }
          .hero-sub   { animation: fadeUp .6s  ease both; animation-delay: 340ms; }
          .hero-cta   { animation: fadeUp .6s  ease both; animation-delay: 460ms; }

          /* Card icon hover */
          .card-icon { transition: transform .2s ease, box-shadow .2s ease; }
          .group:hover .card-icon { transform: scale(1.12); box-shadow: 0 6px 18px rgba(26,115,232,.18); }

          /* 1 — CTA button shimmer */
          @keyframes shimmer {
            0%   { transform: translateX(-100%) skewX(-15deg); }
            100% { transform: translateX(220%) skewX(-15deg); }
          }
          .btn-shimmer::after {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,.28) 50%, transparent 100%);
            animation: shimmer 2.8s ease-in-out infinite;
            animation-delay: 1.2s;
          }

          /* 2 — Chip border glow breathe */
          @keyframes glowGreen  { 0%,100%{box-shadow:0 8px 24px rgba(22,163,74,.10)}  50%{box-shadow:0 8px 28px rgba(22,163,74,.32)} }
          @keyframes glowYellow { 0%,100%{box-shadow:0 8px 24px rgba(249,171,0,.12)} 50%{box-shadow:0 8px 28px rgba(249,171,0,.38)} }
          @keyframes glowRed    { 0%,100%{box-shadow:0 8px 24px rgba(220,38,38,.08)}  50%{box-shadow:0 8px 28px rgba(220,38,38,.28)} }
          @keyframes glowBlue   { 0%,100%{box-shadow:0 8px 24px rgba(26,115,232,.10)} 50%{box-shadow:0 8px 28px rgba(26,115,232,.32)} }
          .chip-glow-green  { animation: floatA 6s ease-in-out infinite, glowGreen  3s ease-in-out infinite; }
          .chip-glow-yellow { animation: floatB 7s ease-in-out infinite, glowYellow 3.5s ease-in-out infinite; }
          .chip-glow-red    { animation: floatC 8s ease-in-out infinite, glowRed    4s ease-in-out infinite; }
          .chip-glow-blue   { animation: floatD 5.5s ease-in-out infinite, glowBlue 2.8s ease-in-out infinite; }

          /* 3 — placeholder */
          .hero-highlight { display: inline-block; }

          /* 5 — Card tilt on hover */
          .card-tilt {
            transition: transform 0.2s ease, box-shadow 0.2s ease;
            transform-style: preserve-3d;
            perspective: 800px;
          }
          .card-tilt:hover {
            transform: perspective(800px) rotateX(-2deg) rotateY(2deg) translateY(-4px);
            box-shadow: 0 20px 48px rgba(28,45,84,.14);
          }

          /* 4D — Node dot pulse */
          @keyframes nodePulse {
            0%, 100% { opacity: 0;    transform: scale(0.6); }
            40%, 60% { opacity: 0.7;  transform: scale(1); }
          }
          .node-dot {
            width: 5px;
            height: 5px;
            border-radius: 50%;
            background: #1a73e8;
            box-shadow: 0 0 6px 2px rgba(26,115,232,.4);
            animation: nodePulse 5s ease-in-out infinite;
          }
        `}</style>

        {/* ── Quick Cards ── */}
        <section id="diagnosis" className="max-w-[1180px] mx-auto px-6 py-16">
          <Reveal>
            <div className="mb-10 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#355070] mb-4"
                style={{ border: '1px solid rgba(26,115,232,.16)', background: 'rgba(255,255,255,.58)' }}
              >
                Apa yang kamu dapat
              </div>
              <h2 className="text-[clamp(28px,4vw,48px)] font-semibold tracking-tight leading-tight mb-3">
                Tiga hal yang langsung kamu tahu.
              </h2>
              <p className="text-[#667085] text-base leading-relaxed max-w-[480px] mx-auto">
                Dari satu kali isi form — tanpa laporan keuangan, tanpa tim khusus.
              </p>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-[900px] mx-auto">
            {[
              {
                icon: <Stethoscope size={22} />,
                iconBg: 'bg-blue-50 text-blue-600',
                title: 'Tahu kondisi bisnis kamu',
                desc: 'Bukan kira-kira. GrowthScope AI hitung profit bersih kamu setelah semua potongan, lalu kasih tahu apa yang perlu dibenahi.',
                label: 'Mulai Diagnosis →',
                href: '/diagnosis',
                delay: 0,
              },
              {
                icon: <DollarSign size={22} />,
                iconBg: 'bg-green-50 text-green-600',
                title: 'Angka pastinya, bukan estimasi',
                desc: 'Fee Shopee, TikTok Shop, ongkir, packaging — semua masuk hitungan. Kamu tahu dapat berapa per order.',
                label: 'Cek Profit →',
                href: '/diagnosis',
                delay: 80,
              },
              {
                icon: <BarChart2 size={22} />,
                iconBg: 'bg-yellow-50 text-yellow-700',
                title: 'Tahu harus mulai dari mana',
                desc: 'Dari semua masalah bisnis kamu, AI pilihkan 3 yang paling berdampak untuk diselesaikan duluan.',
                label: 'Lihat Contoh →',
                href: '/diagnosis',
                delay: 160,
              },
            ].map((card) => (
              <Reveal key={card.title} delay={card.delay}>
                <Link
                  href={card.href}
                  className="group block rounded-[28px] p-8 text-left min-h-[255px] card-tilt"
                  style={{ background: 'rgba(255,255,255,.92)', border: '1px solid rgba(17,24,39,.08)', boxShadow: '0 12px 34px rgba(28,45,84,.08)', backdropFilter: 'blur(18px)' }}
                >
                  <div className={`card-icon w-12 h-12 rounded-[18px] flex items-center justify-center mb-7 ${card.iconBg}`}>
                    {card.icon}
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight mb-3">{card.title}</h3>
                  <p className="text-[#5d6678] leading-relaxed text-sm mb-5">{card.desc}</p>
                  <span className="text-sm font-semibold text-[#1a73e8]">{card.label}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* AI Chat Widget */}
        <AIChatWidget />

        {/* ── Untuk Siapa ── */}
        <section id="untuk-siapa" className="max-w-[1180px] mx-auto px-6 py-16">
          <Reveal>
            <div className="mb-10 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#355070] mb-4"
                style={{ border: '1px solid rgba(26,115,232,.16)', background: 'rgba(255,255,255,.58)' }}
              >
                Untuk siapa ini?
              </div>
              <h2 className="text-[clamp(28px,4vw,48px)] font-semibold tracking-tight leading-tight mb-3">
                Dibuat untuk owner UMKM yang jualan sendiri.
              </h2>
              <p className="text-[#667085] text-lg leading-relaxed max-w-[560px] mx-auto">
                Tidak perlu tim finance. Tidak perlu background marketing. Cukup tahu angka dasar bisnis kamu.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {[
              {
                icon: <ShoppingBag size={22} />,
                iconBg: 'bg-orange-50 text-orange-600',
                name: 'Rina',
                role: 'Owner F&B — Kopi Susu Lokal',
                channel: 'Instagram · GoFood · WhatsApp',
                problem: 'Order ada, tapi tidak tahu margin bersih setelah promo dan biaya platform.',
                need: 'Ingin tahu apakah aman menaikkan budget iklan.',
                delay: 0,
              },
              {
                icon: <Star size={22} />,
                iconBg: 'bg-purple-50 text-purple-600',
                name: 'Dimas',
                role: 'Seller Marketplace — Skincare Herbal',
                channel: 'Shopee · TikTok Shop',
                problem: 'Banyak diskon dan voucher, tapi profit terasa tipis.',
                need: 'Ingin hitung harga jual aman dan batas max biaya iklan per order.',
                delay: 80,
              },
              {
                icon: <Users size={22} />,
                iconBg: 'bg-teal-50 text-teal-600',
                name: 'Naya',
                role: 'Freelancer Digital Marketing',
                channel: 'Bantu beberapa UMKM lokal',
                problem: 'Susah jelaskan ke client kenapa campaign belum boleh langsung scale.',
                need: 'Butuh laporan diagnosis yang mudah dipahami client.',
                delay: 160,
              },
            ].map((p) => (
              <Reveal key={p.name} delay={p.delay} className="h-full">
                <div className="rounded-3xl p-7 h-full flex flex-col gap-4 min-h-[260px]"
                  style={{ background: 'rgba(255,255,255,.88)', border: '1px solid rgba(255,255,255,.9)', boxShadow: '0 12px 34px rgba(28,45,84,.08)', backdropFilter: 'blur(18px)' }}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${p.iconBg}`}>
                      {p.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-[#111827] text-base">{p.name}</p>
                      <p className="text-[#667085] text-sm">{p.role}</p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#475467] self-start"
                    style={{ background: '#e8f0fe', border: '1px solid rgba(26,115,232,.12)', color: '#344054' }}
                  >
                    {p.channel}
                  </div>
                  <div className="space-y-3 flex-1">
                    <div className="flex gap-2.5 items-start">
                      <XCircle size={15} className="text-red-400 mt-0.5 flex-shrink-0" />
                      <p className="text-[#667085] text-sm leading-relaxed">{p.problem}</p>
                    </div>
                    <div className="flex gap-2.5 items-start">
                      <CheckCircle2 size={15} className="text-green-500 mt-0.5 flex-shrink-0" />
                      <p className="text-[#344054] text-sm leading-relaxed font-medium">{p.need}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Feature Overview ── */}
        <section id="fitur" className="max-w-[1180px] mx-auto px-6 py-16">
          <Reveal>
            <div className="mb-10 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#355070] mb-4"
                style={{ border: '1px solid rgba(26,115,232,.16)', background: 'rgba(255,255,255,.58)' }}
              >
                Semua fitur dalam satu diagnosis
              </div>
              <h2 className="text-[clamp(28px,4vw,48px)] font-semibold tracking-tight leading-tight mb-3">
                Bukan kalkulator. Bukan chatbot.<br className="hidden md:block" /> Ini diagnosis bisnis lengkap.
              </h2>
              <p className="text-[#667085] text-lg leading-relaxed max-w-[560px] mx-auto">
                Satu kali isi data, dapat 8 output sekaligus — dari profit sampai action plan.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: <DollarSign size={22} />, iconBg: 'bg-green-50 text-green-600', title: 'Profit Leak Detector', desc: 'Hitung profit bersih per order setelah fee marketplace, packaging, dan ongkir.', delay: 0 },
              { icon: <BarChart2 size={22} />, iconBg: 'bg-blue-50 text-blue-600', title: 'Business Health Score', desc: 'Skor 0–100 dari 4 komponen: profit, campaign readiness, offer, dan review.', delay: 60 },
              { icon: <Target size={22} />, iconBg: 'bg-yellow-50 text-yellow-600', title: 'Campaign Readiness Verdict', desc: 'Keputusan jelas: Ready to Scale, Fix Before Launch, atau Stop & Repair Offer.', delay: 120 },
              { icon: <AlertTriangle size={22} />, iconBg: 'bg-red-50 text-red-600', title: 'AI Priority Fixes', desc: '3 rekomendasi perbaikan paling berdampak, dipilih AI dari data bisnis kamu.', delay: 180 },
              { icon: <MessageSquare size={22} />, iconBg: 'bg-purple-50 text-purple-600', title: 'Review Radar Lite', desc: 'Analisis sentimen review pelanggan — temukan pola keluhan dan peluang konten.', delay: 0 },
              { icon: <CalendarDays size={22} />, iconBg: 'bg-teal-50 text-teal-600', title: 'Action Plan 7 Hari', desc: 'Langkah konkret per hari yang bisa langsung dikerjakan tanpa tim khusus.', delay: 60 },
              { icon: <FileText size={22} />, iconBg: 'bg-indigo-50 text-indigo-600', title: 'Final Growth Report', desc: 'Laporan ringkas yang bisa dibagikan ke tim, mentor, atau disimpan sendiri.', delay: 120 },
              { icon: <TrendingUp size={22} />, iconBg: 'bg-orange-50 text-orange-600', title: 'Smart Business Input', desc: 'Form input minimum — hanya data yang kamu sudah hafal, tidak perlu laporan keuangan.', delay: 180 },
            ].map((f) => (
              <Reveal key={f.title} delay={f.delay}>
                <div className="rounded-3xl p-6 h-full flex flex-col gap-4 min-h-[200px]"
                  style={{ background: 'rgba(255,255,255,.88)', border: '1px solid rgba(255,255,255,.9)', boxShadow: '0 12px 34px rgba(28,45,84,.08)' }}
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${f.iconBg}`}>
                    {f.icon}
                  </div>
                  <p className="font-semibold text-base text-[#111827] leading-snug">{f.title}</p>
                  <p className="text-[#667085] text-sm leading-relaxed flex-1">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Positioning — Hybrid B+C Swap ── */}
        <section className="max-w-[1180px] mx-auto px-6 py-16">
          <Reveal>
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#355070] mb-4"
                style={{ border: '1px solid rgba(26,115,232,.16)', background: 'rgba(255,255,255,.58)' }}
              >
                Bedanya apa?
              </div>
              <h2 className="text-[clamp(28px,4vw,48px)] font-semibold tracking-tight leading-tight mb-3">
                Bukan alat biasa. Ini diagnosis bisnis.
              </h2>
              <p className="text-[#667085] text-lg leading-relaxed max-w-[520px] mx-auto">
                GrowthScope AI bukan kalkulator, bukan chatbot. Ini workflow keputusan bisnis.
              </p>
            </div>
          </Reveal>

          <div
            className="rounded-[32px] p-6 sm:p-8"
            style={{
              background: 'rgba(255,255,255,.88)',
              border: '1px solid rgba(255,255,255,.9)',
              boxShadow: '0 16px 48px rgba(28,45,84,.10)',
              backdropFilter: 'blur(18px)',
            }}
          >
            <ComparisonSection />
          </div>
        </section>
        <section className="max-w-[1180px] mx-auto px-6 py-16">
          <Reveal>
            <div className="mb-10 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#355070] mb-4"
                style={{ border: '1px solid rgba(26,115,232,.16)', background: 'rgba(255,255,255,.58)' }}
              >
                Kata mereka
              </div>
              <h2 className="text-[clamp(28px,4vw,48px)] font-semibold tracking-tight leading-tight mb-3">
                Owner UMKM yang sudah coba.
              </h2>
              <p className="text-[#667085] text-lg leading-relaxed max-w-[480px] mx-auto mt-3">
                Cerita nyata dari pemilik bisnis yang pakai GrowthScope AI untuk ambil keputusan lebih tenang.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {[
              {
                quote: 'Baru tahu ternyata profit per order saya cuma Rp4.200 setelah fee Shopee dan packaging. Pantas aja rasanya selalu kurang meski order banyak.',
                name: 'Rina S.',
                role: 'Owner Kopi Susu Lokal · Bandung',
                score: 68,
                verdict: 'Fix Before Launch',
                verdictClass: 'bg-yellow-50 text-yellow-700 border-yellow-200',
                delay: 0,
              },
              {
                quote: 'Saya pikir iklan saya sudah bagus. Ternyata masalahnya di offer — tidak ada alasan beli sekarang. Action plan 7 harinya langsung saya jalankan.',
                name: 'Dimas R.',
                role: 'Seller Skincare Herbal · Shopee & TikTok Shop',
                score: 54,
                verdict: 'Fix Offer',
                verdictClass: 'bg-red-50 text-red-700 border-red-200',
                delay: 80,
              },
              {
                quote: 'Laporan diagnosisnya langsung saya kirim ke client. Mereka akhirnya ngerti kenapa campaign belum bisa di-scale. Hemat waktu presentasi.',
                name: 'Naya K.',
                role: 'Freelancer Digital Marketing · Jakarta',
                score: 82,
                verdict: 'Ready to Scale',
                verdictClass: 'bg-green-50 text-green-700 border-green-200',
                delay: 160,
              },
            ].map((t) => (
              <Reveal key={t.name} delay={t.delay} className="h-full">
                <div className="rounded-[28px] p-7 flex flex-col gap-5 h-full"
                  style={{ background: 'rgba(255,255,255,.92)', border: '1px solid rgba(17,24,39,.08)', boxShadow: '0 12px 34px rgba(28,45,84,.08)', backdropFilter: 'blur(18px)' }}
                >
                  {/* Stars */}
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-[#344054] text-sm leading-relaxed flex-1">&ldquo;{t.quote}&rdquo;</p>
                  <div className="pt-3 border-t border-[rgba(17,24,39,.06)] flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#111827] truncate">{t.name}</p>
                      <p className="text-[#9aa0ab] text-xs leading-snug mt-0.5">{t.role}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      <span className="text-xs font-bold text-[#1a73e8] tabular-nums">{t.score}/100</span>
                      <Badge className={`text-[10px] whitespace-nowrap ${t.verdictClass}`}>{t.verdict}</Badge>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Preview Section ── */}
        <section id="preview" className="max-w-[1180px] mx-auto px-6 py-16">
          <Reveal>
            <div className="mb-10 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#355070] mb-4"
                style={{ border: '1px solid rgba(26,115,232,.16)', background: 'rgba(255,255,255,.58)' }}
              >
                Contoh hasil diagnosis
              </div>
              <h2 className="text-[clamp(28px,4vw,48px)] font-semibold tracking-tight leading-tight mb-3">
                Dari data yang kamu sudah tahu,<br className="hidden md:block" /> jadi angka yang selama ini kamu tebak-tebak.
              </h2>
              <p className="text-[#667085] text-lg leading-relaxed max-w-[660px] mx-auto">
                Tiga bisnis nyata. Tiga kondisi berbeda. Satu diagnosis yang langsung actionable.
              </p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <PreviewTabs />
          </Reveal>
        </section>

        {/* ── Workflow ── */}
        <section id="workflow" className="max-w-[1180px] mx-auto px-6 py-16">
          <Reveal>
            <div className="mb-10 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#355070] mb-4"
                style={{ border: '1px solid rgba(26,115,232,.16)', background: 'rgba(255,255,255,.58)' }}
              >
                Cara kerjanya
              </div>
              <h2 className="text-[clamp(28px,4vw,48px)] font-semibold tracking-tight leading-tight mb-3">
                Isi data yang kamu sudah hafal.<br className="hidden md:block" /> Sisanya urusan AI.
              </h2>
              <p className="text-[#667085] text-lg leading-relaxed max-w-[560px] mx-auto">
                Tidak perlu laporan keuangan atau tim khusus. Cukup data yang kamu sudah tahu.
              </p>
            </div>
          </Reveal>

          {/* Steps with connector arrows */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr_56px_1fr_56px_1fr] gap-0 items-stretch">
            {[
              { n: '1', title: 'Isi data bisnis kamu', desc: 'Harga jual, modal, fee marketplace, jumlah order. Data yang kamu sudah hafal di luar kepala — tidak perlu laporan keuangan.', delay: 0 },
              { n: '2', title: 'Lihat angka pastinya', desc: 'Sistem hitung profit bersih per order setelah semua potongan. Kamu akhirnya tahu dapat berapa, bukan kira-kira.', delay: 120 },
              { n: '3', title: 'Tahu harus ngapain duluan', desc: 'AI kasih 3 masalah paling kritis dan langkah konkret yang bisa dikerjakan minggu ini.', delay: 240 },
            ].reduce<React.ReactNode[]>((acc, step, i) => {
              acc.push(
                <Reveal key={step.n} delay={step.delay} className="h-full">
                  <div className="rounded-[28px] p-8 h-full flex flex-col"
                    style={{ background: 'rgba(255,255,255,.95)', border: '1px solid rgba(17,24,39,.09)', boxShadow: '0 8px 28px rgba(28,45,84,.09)', backdropFilter: 'blur(18px)' }}
                  >
                    <div className="w-11 h-11 rounded-[16px] bg-[#e8f0fe] flex items-center justify-center font-bold mb-6 text-[#1a73e8] text-base flex-shrink-0">
                      {step.n}
                    </div>
                    <h3 className="text-xl font-semibold tracking-tight mb-3 text-[#111827]">{step.title}</h3>
                    <p className="text-[#5d6b82] leading-relaxed text-sm flex-1">{step.desc}</p>
                  </div>
                </Reveal>
              );
              if (i < 2) {
                acc.push(
                  <div key={`arrow-${i}`} className="hidden md:flex items-center justify-center flex-shrink-0">
                    <div className="flex items-center justify-center w-9 h-9 rounded-full"
                      style={{ background: 'rgba(26,115,232,.08)', border: '1px solid rgba(26,115,232,.14)' }}
                    >
                      <ArrowRight size={16} className="text-[#1a73e8]" />
                    </div>
                  </div>
                );
              }
              return acc;
            }, [])}
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className="max-w-[1180px] mx-auto px-6 py-16">
          <Reveal>
            <div className="mb-10 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#355070] mb-4"
                style={{ border: '1px solid rgba(26,115,232,.16)', background: 'rgba(255,255,255,.58)' }}
              >
                <HelpCircle size={14} /> Pertanyaan umum
              </div>
              <h2 className="text-[clamp(28px,4vw,48px)] font-semibold tracking-tight leading-tight mb-3">
                Ada yang mau ditanyakan?
              </h2>
              <p className="text-[#667085] text-lg leading-relaxed max-w-[480px] mx-auto mt-3">
                Pertanyaan yang paling sering muncul sebelum mulai diagnosis.
              </p>
            </div>
          </Reveal>

          <div className="max-w-[720px] mx-auto space-y-3">
            {[
              {
                q: 'Apakah GrowthScope AI gratis?',
                a: 'Ya, gratis sepenuhnya. Tidak perlu daftar akun, tidak perlu kartu kredit. Langsung isi data dan dapat hasil diagnosis.',
              },
              {
                q: 'Apakah data bisnis saya disimpan?',
                a: 'Tidak. Data kamu tidak disimpan di server kami. Semua kalkulasi profit berjalan di browser, dan data hanya dikirim ke AI untuk proses diagnosis — tidak ada database yang menyimpan informasi bisnis kamu.',
              },
              {
                q: 'Berapa lama prosesnya?',
                a: 'Rata-rata 3 menit. Isi form sekitar 1–2 menit, AI proses diagnosis sekitar 30–60 detik, hasil langsung tampil.',
              },
              {
                q: 'Apakah hasilnya akurat untuk bisnis saya?',
                a: 'Kalkulasi profit 100% berdasarkan angka yang kamu masukkan — bukan estimasi. Rekomendasi AI juga selalu mengacu ke data spesifik kamu, bukan template generik.',
              },
              {
                q: 'Cocok untuk bisnis apa saja?',
                a: 'Cocok untuk UMKM yang jual via marketplace (Shopee, TikTok Shop), Instagram, atau WhatsApp. F&B, fashion, skincare, produk digital, jasa — semua bisa. Selama kamu tahu harga jual dan modal, diagnosis bisa berjalan.',
              },
            ].map((item, i) => (
              <Reveal key={i} delay={i * 40}>
                <div
                  className="rounded-3xl overflow-hidden cursor-pointer"
                  style={{
                    background: openFaq === i ? 'rgba(255,255,255,.96)' : 'rgba(255,255,255,.88)',
                    border: openFaq === i ? '1px solid rgba(26,115,232,.2)' : '1px solid rgba(255,255,255,.9)',
                    boxShadow: openFaq === i ? '0 12px 34px rgba(26,115,232,.1)' : '0 12px 34px rgba(28,45,84,.08)',
                    transition: 'box-shadow .2s ease, border-color .2s ease',
                  }}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <div className="flex items-center justify-between gap-4 px-6 py-5">
                    <p className="font-semibold text-base text-[#111827]">{item.q}</p>
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200"
                      style={{
                        background: openFaq === i ? '#1a73e8' : '#f3f6fb',
                        transform: openFaq === i ? 'rotate(180deg)' : 'rotate(0deg)',
                      }}
                    >
                      <ChevronDown size={16} style={{ color: openFaq === i ? '#fff' : '#667085' }} />
                    </div>
                  </div>
                  {openFaq === i && (
                    <div className="px-6 pb-6 pt-0">
                      <div className="h-px bg-[rgba(17,24,39,.06)] mb-4" />
                      <p className="text-[#667085] text-sm leading-relaxed">{item.a}</p>
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Final CTA — compact strip ── */}
        <section className="max-w-[1180px] mx-auto px-6 pb-20">
          <Reveal>
            <div
              className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl px-6 py-4"
              style={{
                background: '#111827',
                border: '1px solid rgba(255,255,255,.07)',
                boxShadow: '0 8px 32px rgba(0,0,0,.18)',
              }}
            >
              {/* Left: pulse + headline */}
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse flex-shrink-0" />
                <p className="text-white text-sm font-semibold leading-snug">
                  Kamu masih nebak-nebak profit kamu sendiri?
                </p>
              </div>

              {/* Right: CTA + micro copy */}
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-white/30 text-xs hidden md:inline">
                  Gratis · Tanpa daftar · 3 menit
                </span>
                <Link href="/diagnosis">
                  <Button
                    className="rounded-full text-sm h-9 px-5 font-semibold"
                    style={{ background: '#1a73e8', color: '#fff', border: 'none' }}
                  >
                    Cek Sekarang →
                  </Button>
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[rgba(17,24,39,.06)] bg-white/60 backdrop-blur-sm">
        <div className="max-w-[1180px] mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 text-sm font-semibold text-[#344054]">
            <div className="w-6 h-6 rounded-lg flex-shrink-0"
              style={{ background: 'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)' }}
            />
            GrowthScope AI
          </div>
          <nav className="flex items-center gap-5 flex-wrap justify-center">
            {[
              { href: '#untuk-siapa', label: 'Untuk Siapa' },
              { href: '#fitur', label: 'Fitur' },
              { href: '#preview', label: 'Contoh Hasil' },
              { href: '#workflow', label: 'Cara Kerja' },
              { href: '/diagnosis', label: 'Mulai Diagnosis' },
            ].map((item) => (
              <a key={item.href} href={item.href} className="text-xs text-[#9aa0ab] hover:text-[#344054] transition-colors">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex flex-col items-center md:items-end gap-1">
            <p className="text-xs text-[#9aa0ab]">Powered by Gemini AI · v0.1 MVP</p>
            <p className="text-xs text-[#c4cdd8]">#JuaraVibeCoding · Google for Developers</p>
          </div>
        </div>
      </footer>

      <SamplePicker
        open={samplePickerOpen}
        onClose={() => setSamplePickerOpen(false)}
        onSelect={(id) => router.push(`/diagnosis?sample=${id}`)}
      />
    </div>
  );
}
