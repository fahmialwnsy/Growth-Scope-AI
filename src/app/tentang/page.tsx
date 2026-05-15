'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Sparkles, TrendingUp, Heart,
  Store, Users, DollarSign, BarChart2,
  AlertTriangle, Quote,
} from 'lucide-react';

/* ── Scroll-reveal hook (same as HomeClient) ── */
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

function Reveal({ children, delay = 0, className = '' }: {
  children: React.ReactNode; delay?: number; className?: string;
}) {
  const { ref, visible } = useReveal();
  return (
    <div ref={ref} className={className} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(28px)',
      transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
    }}>
      {children}
    </div>
  );
}

/* ── Parallax scroll hook ── */
function useParallax(speed = 0.25) {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setOffset(window.scrollY * speed);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [speed]);
  return offset;
}

/* ── Reveal with class (for CSS-class-based animations) ── */
function useRevealOnce(threshold = 0.15) {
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

/* ── Counter animation ── */
function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const { ref, visible } = useReveal(0.3);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!visible) return;
    let raf: number;
    const t0 = performance.now();
    const run = (now: number) => {
      const p = Math.min((now - t0) / 1400, 1);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * to));
      if (p < 1) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [visible, to]);
  return <span ref={ref} className="tabular-nums">{n}{suffix}</span>;
}

/* ── Data ── */
const STATS = [
  { to: 64, suffix: ' Juta+', label: 'Unit UMKM di Indonesia', icon: <Store size={18} />, iconBg: 'bg-blue-50 text-[#1a73e8]', color: '#1a73e8' },
  { to: 97, suffix: '%',      label: 'Tenaga kerja terserap',  icon: <Users size={18} />, iconBg: 'bg-green-50 text-green-600', color: '#16a34a' },
  { to: 61, suffix: '%',      label: 'Kontribusi ke PDB',      icon: <TrendingUp size={18} />, iconBg: 'bg-yellow-50 text-yellow-600', color: '#d97706' },
];

const STORY = [
  {
    num: '01', label: 'Pola yang terulang',
    text: 'Saya perhatikan satu pola yang terus berulang. Banyak UMKM yang sebenarnya sudah bekerja keras — produknya ada, ordernya masuk, kontennya aktif. Tapi mereka tidak tahu kondisi bisnisnya sendiri.',
    highlight: false,
  },
  {
    num: '02', label: 'Akar masalahnya',
    text: 'Bukan karena mereka tidak mau tahu. Tapi karena tidak ada yang pernah membantu mereka membacanya. Mereka bingung harus mulai dari mana, dan sebagian bahkan belum menyadari bahwa ada masalah yang perlu diselesaikan.',
    highlight: false,
  },
  {
    num: '03', label: 'Yang lebih mengkhawatirkan',
    text: 'Masalah itu sebenarnya bisa dideteksi lebih awal. Margin yang tipis, iklan yang menggerus profit, offer yang belum cukup kuat — semua itu bisa dibaca dari data sederhana yang sebenarnya sudah mereka punya.',
    highlight: true,
  },
  {
    num: '04', label: 'Dari situ GrowthScope lahir',
    text: 'Dari situ saya mulai membangun GrowthScope AI. Bukan untuk menjadi tools yang terlihat canggih. Tapi untuk membantu owner UMKM melihat kondisi bisnisnya dengan jelas — dan tahu harus mulai dari mana.',
    highlight: false,
  },
];

const PROBLEMS = [
  {
    icon: <DollarSign size={20} />,
    iconBg: 'bg-red-50 text-red-600',
    title: 'Omzet naik, tapi duitnya ke mana?',
    desc: 'Order masuk terus, tapi setelah fee marketplace, packaging, dan ongkir — profitnya entah ke mana. Banyak yang tidak pernah menghitung ini.',
  },
  {
    icon: <BarChart2 size={20} />,
    iconBg: 'bg-yellow-50 text-yellow-600',
    title: 'Iklan jalan, budget habis, hasilnya tidak jelas',
    desc: 'Sudah keluar biaya untuk iklan, tapi tidak tahu apakah marginnya masih aman. Akhirnya terus membakar budget tanpa tahu kapan balik modal.',
  },
  {
    icon: <AlertTriangle size={20} />,
    iconBg: 'bg-orange-50 text-orange-600',
    title: 'Masalahnya banyak, tidak tahu mulai dari mana',
    desc: 'Konten tidak convert, promo terlalu sering, review pelanggan menumpuk tapi tidak dibaca. Semua terasa urgent — tapi tidak ada yang membantu memprioritaskan.',
  },
  {
    icon: <Users size={20} />,
    iconBg: 'bg-purple-50 text-purple-600',
    title: 'Mengerjakan semuanya sendiri, tanpa tools yang layak',
    desc: 'Bisnis besar punya tim finance dan konsultan. UMKM? Menghitung di notes HP, mengandalkan feeling. Bukan karena malas — memang tidak ada yang membuat tools untuk mereka.',
  },
];

/* ── Card style (same as all pages) ── */
const CARD = {
  background: 'rgba(255,255,255,.88)',
  border: '1px solid rgba(255,255,255,.9)',
  boxShadow: '0 12px 34px rgba(28,45,84,.08)',
} as React.CSSProperties;

/* ── Story card with alternating slide-in ── */
function StoryCard({ s, dir, delay }: { s: typeof STORY[0]; dir: string; delay: number }) {
  const { ref, visible } = useRevealOnce();
  return (
    <div
      ref={ref}
      className={`rounded-2xl p-5 flex gap-4 items-start ${visible ? dir : ''}`}
      style={{
        ...(s.highlight ? {
          background: '#1a73e8',
          border: '1px solid #1557b0',
          boxShadow: '0 12px 34px rgba(26,115,232,.25)',
        } : {
          background: 'rgba(255,255,255,.88)',
          border: '1px solid rgba(255,255,255,.9)',
          boxShadow: '0 12px 34px rgba(28,45,84,.08)',
        }),
        opacity: visible ? undefined : 0,
        animationDelay: `${delay}ms`,
      }}
    >
      <span
        className="text-2xl font-black leading-none flex-shrink-0 mt-0.5 select-none"
        style={{ color: s.highlight ? 'rgba(255,255,255,.25)' : '#e9eef7' }}
      >
        {s.num}
      </span>
      <div className="flex-1 min-w-0">
        <p
          className="text-xs font-semibold uppercase tracking-widest mb-1.5"
          style={{ color: s.highlight ? 'rgba(255,255,255,.6)' : '#9aa0ab' }}
        >
          {s.label}
        </p>
        <p
          className="text-[15px] leading-[1.75]"
          style={{ color: s.highlight ? '#fff' : '#344054' }}
        >
          {s.highlight ? <strong>{s.text}</strong> : s.text}
        </p>
      </div>
    </div>
  );
}

/* ── Problem card with icon bounce ── */
function ProblemCard({ p, delay }: { p: typeof PROBLEMS[0]; delay: number }) {
  const { ref, visible } = useRevealOnce();
  return (
    <div ref={ref}>
      <div
        className="card-hover rounded-3xl p-6 h-full flex flex-col gap-3"
        style={{
          background: 'rgba(255,255,255,.88)',
          border: '1px solid rgba(255,255,255,.9)',
          boxShadow: '0 12px 34px rgba(28,45,84,.08)',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(28px)',
          transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
        }}
      >
        <div
          className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${p.iconBg} ${visible ? 'icon-bounce' : ''}`}
          style={{ animationDelay: `${delay + 120}ms` }}
        >
          {p.icon}
        </div>
        <p className="font-semibold text-[#111827] leading-snug">{p.title}</p>
        <p className="text-sm text-[#667085] leading-relaxed">{p.desc}</p>
      </div>
    </div>
  );
}

/* ── Profile photo with scale-in + tag stagger ── */
function ProfilePhoto() {
  const { ref, visible } = useRevealOnce(0.2);
  const tags = ['Self-taught', 'UMKM Advocate', 'Vibe Coder', '#JuaraVibeCoding'];
  return (
    <div ref={ref} className="flex-shrink-0 flex flex-col items-center gap-3 sm:w-44">
      <div
        className={`w-36 h-36 rounded-3xl overflow-hidden ${visible ? 'photo-in' : ''}`}
        style={{
          border: '3px solid rgba(26,115,232,.15)',
          boxShadow: '0 16px 40px rgba(28,45,84,.18)',
          opacity: visible ? undefined : 0,
        }}
      >
        <Image
          src="/fahmi.jpeg"
          alt="Fahmi Maulana Alwiansyah"
          width={144} height={144}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex flex-wrap justify-center gap-1.5">
        {tags.map((t, i) => (
          <span
            key={t}
            className={`px-2.5 py-1 rounded-full text-xs font-medium text-[#475467] ${visible ? 'tag-pop' : ''}`}
            style={{
              background: '#f8faff',
              border: '1px solid rgba(17,24,39,.06)',
              opacity: visible ? undefined : 0,
              animationDelay: `${i * 80 + 200}ms`,
            }}
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function TentangPage() {
  const parallaxSlow = useParallax(0.18);
  const parallaxMed  = useParallax(0.32);

  return (
    <div
      className="min-h-screen relative overflow-x-hidden"
      style={{
        background:
          'radial-gradient(circle at 18% 8%, rgba(232,240,254,.92), transparent 31%), radial-gradient(circle at 82% 22%, rgba(222,237,255,.9), transparent 30%), radial-gradient(circle at 74% 70%, rgba(211,226,255,.8), transparent 29%), linear-gradient(135deg, #ffffff 0%, #f8fbff 44%, #edf4ff 100%)',
      }}
    >
      {/* Grid overlay */}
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

      {/* Parallax blob layer — slow (background depth) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{ transform: `translateY(${parallaxSlow}px)` }}
      >
        <div className="blob-a absolute top-[-120px] left-[-80px] w-[600px] h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(26,115,232,.10) 0%, transparent 68%)', filter: 'blur(60px)' }} />
        <div className="blob-d absolute bottom-[10%] right-[-100px] w-[500px] h-[500px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,.08) 0%, transparent 68%)', filter: 'blur(70px)' }} />
      </div>

      {/* Parallax blob layer — medium (midground) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{ transform: `translateY(${parallaxMed}px)` }}
      >
        <div className="blob-b absolute top-[30%] right-[-60px] w-[420px] h-[420px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,.07) 0%, transparent 68%)', filter: 'blur(55px)' }} />
        <div className="blob-c absolute top-[60%] left-[-40px] w-[380px] h-[380px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(251,191,36,.07) 0%, transparent 68%)', filter: 'blur(65px)' }} />
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(32px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes storyPulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(26,115,232,.3); }
          50%      { box-shadow: 0 0 0 8px rgba(26,115,232,.0); }
        }
        .hero-badge { animation: fadeUp .55s ease both 80ms; }
        .hero-h1    { animation: fadeUp .6s  ease both 200ms; }
        .hero-sub   { animation: fadeUp .6s  ease both 340ms; }
        .hero-stats { animation: fadeUp .6s  ease both 460ms; }
        .card-hover { transition: transform .2s ease, box-shadow .2s ease; }
        .card-hover:hover { transform: translateY(-4px); box-shadow: 0 20px 48px rgba(28,45,84,.14) !important; }

        /* Blob breathing */
        @keyframes blobA {
          0%,100% { transform: translate(0,0) scale(1); }
          33%     { transform: translate(50px,-40px) scale(1.10); }
          66%     { transform: translate(-30px,25px) scale(0.94); }
        }
        @keyframes blobB {
          0%,100% { transform: translate(0,0) scale(1); }
          33%     { transform: translate(-60px,30px) scale(1.07); }
          66%     { transform: translate(35px,-50px) scale(0.96); }
        }
        @keyframes blobC {
          0%,100% { transform: translate(0,0) scale(1); }
          50%     { transform: translate(30px,45px) scale(1.06); }
        }
        @keyframes blobD {
          0%,100% { transform: translate(0,0) scale(1); }
          40%     { transform: translate(-40px,-30px) scale(1.09); }
          80%     { transform: translate(20px,20px) scale(0.93); }
        }
        .blob-a { animation: blobA 16s ease-in-out infinite; }
        .blob-b { animation: blobB 20s ease-in-out infinite; }
        .blob-c { animation: blobC 13s ease-in-out infinite; }
        .blob-d { animation: blobD 22s ease-in-out infinite; }

        /* Story slide-in alternating */
        @keyframes slideFromLeft {
          from { opacity:0; transform:translateX(-40px); }
          to   { opacity:1; transform:translateX(0); }
        }
        @keyframes slideFromRight {
          from { opacity:0; transform:translateX(40px); }
          to   { opacity:1; transform:translateX(0); }
        }
        .story-left  { animation: slideFromLeft  0.6s cubic-bezier(.22,1,.36,1) both; }
        .story-right { animation: slideFromRight 0.6s cubic-bezier(.22,1,.36,1) both; }

        /* Icon bounce on reveal */
        @keyframes iconBounce {
          0%   { transform: scale(0.5) translateY(6px); opacity:0; }
          60%  { transform: scale(1.2) translateY(-3px); opacity:1; }
          80%  { transform: scale(0.95) translateY(1px); }
          100% { transform: scale(1) translateY(0); opacity:1; }
        }
        .icon-bounce { animation: iconBounce 0.55s cubic-bezier(.34,1.56,.64,1) both; }

        /* Rainbow shimmer */
        @keyframes rainbowShimmer {
          0%   { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        .rainbow-bar {
          background: linear-gradient(90deg,#4285f4,#34a853,#fbbc04,#ea4335,#4285f4,#34a853);
          background-size: 200% 100%;
          animation: rainbowShimmer 3s linear infinite;
        }

        /* Foto scale-in */
        @keyframes scaleIn {
          from { opacity:0; transform:scale(0.88); }
          to   { opacity:1; transform:scale(1); }
        }
        .photo-in { animation: scaleIn 0.7s cubic-bezier(.22,1,.36,1) both; }

        /* Tag stagger */
        @keyframes tagPop {
          from { opacity:0; transform:scale(0.8) translateY(4px); }
          to   { opacity:1; transform:scale(1) translateY(0); }
        }
        .tag-pop { animation: tagPop 0.4s cubic-bezier(.34,1.56,.64,1) both; }
      `}</style>

      {/* ── Header (identical to other pages) ── */}
      <header className="relative z-10 max-w-[1180px] mx-auto px-6 h-[72px] flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 font-semibold text-[#344054]">
          <div
            className="w-8 h-8 rounded-xl flex-shrink-0"
            style={{
              background: 'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
              boxShadow: 'inset 0 0 0 5px rgba(255,255,255,.62)',
            }}
          />
          GrowthScope AI
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/" className="hidden sm:block">
            <Button variant="outline" className="rounded-full text-sm bg-white/80">
              ← Beranda
            </Button>
          </Link>
          <Link href="/diagnosis">
            <Button className="rounded-full bg-[#1a73e8] text-white border-0 shadow-lg flex items-center gap-2 text-sm">
              <Sparkles size={14} /> Coba Sekarang
            </Button>
          </Link>
        </div>
      </header>

      <main className="relative z-10">

        {/* ── Hero ── */}
        <section className="max-w-[860px] mx-auto px-6 pt-14 pb-12 text-center">
          <div
            className="hero-badge inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#355070] mb-6"
            style={{ border: '1px solid rgba(26,115,232,.16)', background: 'rgba(255,255,255,.58)', backdropFilter: 'blur(18px)' }}
          >
            <Heart size={14} className="text-red-500" /> Kenapa ini dibuat
          </div>

          <h1 className="hero-h1 text-[clamp(36px,5.5vw,64px)] font-semibold leading-[1.0] tracking-[-0.06em] text-[#111827] mb-5">
            UMKM adalah roda penggerak
            <br />
            <span style={{ color: '#1a73e8' }}>ekonomi Indonesia.</span>
          </h1>

          <p className="hero-sub text-[#667085] text-lg leading-relaxed max-w-[560px] mx-auto mb-10">
            Tapi banyak dari mereka yang masih berjuang sendirian — tidak tahu profitnya bocor
            di mana, tidak tahu iklannya efektif atau tidak, dan tidak ada yang membantu mereka
            membaca kondisi bisnisnya sendiri.
          </p>

          {/* Stats */}
          <div className="hero-stats grid grid-cols-3 gap-3 max-w-[560px] mx-auto">
            {STATS.map((s) => (
              <div key={s.label} className="rounded-2xl p-4 text-center" style={CARD}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2 ${s.iconBg}`}>
                  {s.icon}
                </div>
                <p className="text-2xl font-bold tracking-tight" style={{ color: s.color }}>
                  <Counter to={s.to} suffix={s.suffix} />
                </p>
                <p className="text-xs text-[#9aa0ab] mt-1 leading-snug">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Story ── */}
        <section className="max-w-[860px] mx-auto px-6 pb-16">
          <Reveal>
            <div className="flex items-center gap-3 mb-6">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#355070]"
                style={{ border: '1px solid rgba(26,115,232,.16)', background: 'rgba(255,255,255,.58)' }}
              >
                Cerita di baliknya
              </div>
            </div>
          </Reveal>

          <div className="space-y-3">
            {STORY.map((s, i) => {
              const dir = i % 2 === 0 ? 'story-left' : 'story-right';
              return (
                <StoryCard key={s.num} s={s} dir={dir} delay={i * 80} />
              );
            })}
          </div>
        </section>

        {/* ── Problems ── */}
        <section className="max-w-[860px] mx-auto px-6 pb-16">
          <Reveal>
            <div className="mb-8">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#355070] mb-4"
                style={{ border: '1px solid rgba(26,115,232,.16)', background: 'rgba(255,255,255,.58)' }}
              >
                Masalah yang ingin diselesaikan
              </div>
              <h2 className="text-[clamp(24px,3.5vw,40px)] font-semibold tracking-tight leading-tight text-[#111827]">
                Empat masalah yang sering saya lihat.
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PROBLEMS.map((p, i) => (
              <ProblemCard key={p.title} p={p} delay={i * 80} />
            ))}
          </div>
        </section>

        {/* ── Kenapa UMKM ── */}
        <section className="max-w-[860px] mx-auto px-6 pb-16">
          <Reveal>
            <div
              className="rounded-3xl p-8 md:p-10 relative overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #141529 0%, #1e2040 100%)', color: '#fff' }}
            >
              {/* Rainbow shimmer top bar */}
              <div className="absolute top-0 left-0 right-0 h-[3px] rounded-t-3xl rainbow-bar" />
              {/* Glow */}
              <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full pointer-events-none"
                style={{ background: 'radial-gradient(circle,rgba(26,115,232,.18) 0%,transparent 70%)' }} />

              <p className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-6 relative z-10">
                Kenapa UMKM?
              </p>
              <div className="space-y-4 relative z-10 max-w-[680px]">
                {[
                  { text: 'Karena UMKM bukan sekadar "bisnis kecil". Ini tempat jutaan keluarga mencari nafkah setiap hari. Ini tempat inovasi lokal tumbuh dari nol. Ini yang membuat ekonomi rakyat benar-benar bergerak — bukan sekadar angka di laporan tahunan pemerintah.', bold: false },
                  { text: 'Kalau UMKM kita bisa tumbuh lebih sehat — profit lebih transparan, keputusan lebih berbasis data, campaign lebih efisien — dampaknya tidak hanya dirasakan satu owner. Tapi karyawannya, suppliernya, tetangganya, komunitasnya.', bold: false },
                  { text: 'Itulah kenapa saya memilih UMKM. Bukan karena mudah — justru karena ini yang paling berdampak kalau berhasil.', bold: true },
                ].map((para, i) => (
                  <Reveal key={i} delay={i * 150}>
                    <p
                      className={para.bold ? 'text-white font-semibold text-base' : 'text-white/75 leading-[1.8] text-[15px]'}
                    >
                      {para.bold ? <strong>{para.text}</strong> : para.text}
                    </p>
                  </Reveal>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* ── Profil ── */}
        <section className="max-w-[860px] mx-auto px-6 pb-16">
          <Reveal>
            <div className="rounded-3xl p-8 md:p-10" style={CARD}>
              <p className="text-xs font-semibold text-[#9aa0ab] uppercase tracking-widest mb-8">
                Yang membangun ini
              </p>

              <div className="flex flex-col sm:flex-row gap-8 items-start">
                {/* Photo col */}
                <ProfilePhoto />

                {/* Bio col */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3 mb-5">
                    <h3 className="text-xl font-semibold text-[#111827]">
                      Fahmi Maulana Alwiansyah
                    </h3>
                    <span
                      className="px-3 py-1 rounded-full text-xs font-semibold"
                      style={{ background: '#e8f0fe', color: '#1a73e8', border: '1px solid #d2e3fc' }}
                    >
                      Lulusan SMK
                    </span>
                  </div>

                  {/* Pull quote */}
                  <div
                    className="rounded-2xl p-4 mb-5 flex gap-3 items-start"
                    style={{ background: '#e8f0fe', border: '1px solid #d2e3fc' }}
                  >
                    <Quote size={16} className="text-[#1a73e8] flex-shrink-0 mt-0.5" />
                    <p className="text-sm font-semibold text-[#185abc] leading-relaxed italic">
                      Siapapun bisa membangun sesuatu yang berdampak — tidak peduli ijazahnya apa.
                    </p>
                  </div>

                  <div className="space-y-3 text-[#344054] leading-[1.8] text-[15px]">
                    <p>
                      Saya bukan dari background IT formal. Tidak punya gelar, tidak punya tim developer,
                      tidak punya modal besar. Yang saya punya hanya laptop, koneksi internet, dan AI —
                      dan ternyata itu cukup.
                    </p>
                    <p>
                      GrowthScope AI saya bangun karena saya melihat langsung bagaimana UMKM di sekitar saya
                      bekerja keras setiap hari — tapi tidak tahu kenapa profitnya tidak berkembang.
                      Mereka tidak butuh tools yang rumit. Mereka butuh yang sederhana dan langsung memberi jawaban.
                    </p>
                    <p>
                      Buat saya, proyek ini adalah bukti bahwa dengan AI dan kemauan untuk belajar,{' '}
                      <strong>siapapun bisa membangun sesuatu yang berdampak</strong> —
                      tidak peduli ijazahnya apa.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ── CTA ── */}
        <section className="max-w-[860px] mx-auto px-6 pb-20">
          <Reveal>
            <div
              className="rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              style={{ background: '#202124', color: '#fff' }}
            >
              <div>
                <p className="font-semibold text-base">Siap cek kondisi bisnis kamu?</p>
                <p className="text-white/60 text-sm mt-1">
                  Diagnosis profit, campaign readiness, dan action plan 7 hari — gratis, dalam hitungan detik.
                </p>
              </div>
              <div className="flex gap-2 flex-shrink-0 flex-wrap">
                <Link href="/">
                  <Button variant="outline" className="rounded-full text-sm bg-white/10 border-white/20 text-white hover:bg-white/20">
                    ← Beranda
                  </Button>
                </Link>
                <Link href="/diagnosis">
                  <Button className="rounded-full bg-[#1a73e8] text-white border-0 flex items-center gap-2 whitespace-nowrap">
                    <Sparkles size={15} /> Mulai Diagnosis
                  </Button>
                </Link>
              </div>
            </div>
          </Reveal>
        </section>

      </main>

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t border-[rgba(17,24,39,.06)] py-6">
        <div className="max-w-[1180px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-[#667085]">
            <div className="w-5 h-5 rounded-md" style={{
              background: 'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
            }} />
            GrowthScope AI · Dibuat untuk UMKM Indonesia
          </div>
          <p className="text-xs text-[#9aa0ab]">Powered by Gemini AI · #JuaraVibeCoding</p>
        </div>
      </footer>

    </div>
  );
}
