'use client';

import { useEffect, useRef } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { SAMPLE_CASES, type SampleCase } from '@/lib/sample-data';

const VERDICT_STYLE: Record<SampleCase['verdict'], { bg: string; text: string; border: string; dot: string }> = {
  'Ready to Scale':      { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0', dot: '#22c55e' },
  'Fix Before Launch':   { bg: '#fffbeb', text: '#b45309', border: '#fde68a', dot: '#f59e0b' },
  'Stop & Repair Offer': { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca', dot: '#ef4444' },
};

const INDUSTRY_COLOR: Record<string, { bg: string; text: string }> = {
  'F&B Homemade':   { bg: '#fff7ed', text: '#c2410c' },
  'Kecantikan':     { bg: '#fdf4ff', text: '#9333ea' },
  'Fashion':        { bg: '#fdf2f8', text: '#db2777' },
  'Makanan & Snack':{ bg: '#fefce8', text: '#ca8a04' },
  'Jasa Digital':   { bg: '#eff6ff', text: '#1d4ed8' },
};

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (id: string) => void;
}

export default function SamplePicker({ open, onClose, onSelect }: Props) {
  const overlayRef = useRef<HTMLDivElement>(null);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background: 'rgba(17,24,39,.55)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      <div
        className="w-full sm:max-w-[720px] max-h-[92vh] overflow-y-auto rounded-t-[32px] sm:rounded-[32px]"
        style={{
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fbff 100%)',
          border: '1px solid rgba(17,24,39,.08)',
          boxShadow: '0 32px 80px rgba(28,45,84,.22)',
          animation: 'pickerSlideUp .35s cubic-bezier(.22,1,.36,1) both',
        }}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between px-6 pt-6 pb-4"
          style={{ background: 'rgba(255,255,255,.92)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(17,24,39,.06)' }}
        >
          <div>
            <p className="text-xs font-semibold text-[#1a73e8] uppercase tracking-widest mb-1">Data Sample</p>
            <h2 className="text-xl font-semibold tracking-tight text-[#111827]">Pilih bisnis yang mirip kamu</h2>
            <p className="text-sm text-[#667085] mt-1">5 kasus UMKM nyata — langsung isi form otomatis</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-[#f3f6fb] flex-shrink-0 mt-0.5"
            aria-label="Tutup"
          >
            <X size={18} className="text-[#667085]" />
          </button>
        </div>

        {/* Cards grid */}
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SAMPLE_CASES.map((c, i) => {
            const v = VERDICT_STYLE[c.verdict];
            const ind = INDUSTRY_COLOR[c.industry] ?? { bg: '#f3f6fb', text: '#475467' };
            return (
              <button
                key={c.id}
                onClick={() => { onSelect(c.id); onClose(); }}
                className="group text-left rounded-[24px] p-5 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-1"
                style={{
                  background: 'rgba(255,255,255,.92)',
                  border: '1px solid rgba(17,24,39,.08)',
                  boxShadow: '0 4px 16px rgba(28,45,84,.06)',
                  animation: `pickerCardIn .4s cubic-bezier(.22,1,.36,1) both`,
                  animationDelay: `${i * 55 + 120}ms`,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 32px rgba(28,45,84,.14)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(26,115,232,.22)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(28,45,84,.06)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(17,24,39,.08)';
                }}
              >
                {/* Top row: emoji + name + industry badge */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl leading-none">{c.industryEmoji}</span>
                    <div>
                      <p className="font-semibold text-[#111827] text-sm leading-tight">{c.label}</p>
                      <span
                        className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                        style={{ background: ind.bg, color: ind.text }}
                      >
                        {c.industry}
                      </span>
                    </div>
                  </div>
                  <ArrowRight size={15} className="text-[#c4cdd8] group-hover:text-[#1a73e8] transition-colors flex-shrink-0 mt-1" />
                </div>

                {/* Tagline */}
                <p className="text-sm text-[#344054] font-medium leading-snug italic">
                  &ldquo;{c.tagline}&rdquo;
                </p>

                {/* Drama note */}
                <p className="text-xs text-[#667085] leading-relaxed">{c.dramaNote}</p>

                {/* Bottom row: platforms + verdict */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex gap-1 flex-wrap">
                    {c.platforms.map((p) => (
                      <span key={p}
                        className="px-2 py-0.5 rounded-full text-[10px] font-medium text-[#475467]"
                        style={{ background: '#f3f6fb', border: '1px solid rgba(17,24,39,.06)' }}
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                  <span
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold flex-shrink-0"
                    style={{ background: v.bg, color: v.text, border: `1px solid ${v.border}` }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: v.dot }} />
                    {c.verdict}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs text-[#9aa0ab] pb-6">
          Data sample tidak disimpan · Kamu bisa edit sebelum diagnosa
        </p>
      </div>

      <style>{`
        @keyframes pickerSlideUp {
          from { opacity:0; transform:translateY(32px) scale(.98); }
          to   { opacity:1; transform:translateY(0) scale(1); }
        }
        @keyframes pickerCardIn {
          from { opacity:0; transform:translateY(16px); }
          to   { opacity:1; transform:translateY(0); }
        }
      `}</style>
    </div>
  );
}
