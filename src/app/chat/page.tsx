'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Stethoscope, Trash2, Send, X, ChevronRight } from 'lucide-react';
import type { BusinessInput, ProfitResult, DiagnosisResult } from '@/lib/types';

// ─── Types ───────────────────────────────────────────────────────────────────

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
};

type BusinessContext = {
  input: BusinessInput;
  profit: ProfitResult;
  diagnosis: DiagnosisResult;
};

// ─── Constants ───────────────────────────────────────────────────────────────

const STORAGE_KEY = 'growthscope_chat_history';
const BANNER_DISMISSED_KEY = 'growthscope_chat_banner_dismissed';

const FALLBACK_CHIPS = [
  '💡 Margin berapa yang sehat?',
  '📈 Kapan aman scale iklan?',
  '🔢 Cara hitung profit per order?',
  '🎯 Cara buat offer yang kuat?',
  '📦 Fee marketplace mana yang paling murah?',
];

const CONTEXT_CHIPS_MAP: Record<string, string[]> = {
  margin: ['🔢 Hitung max ads aman', '📊 Cek campaign readiness', '💰 Cara naikkan margin?', '🎯 Cara fix profit bocor?'],
  profit: ['📈 Kapan aman scale iklan?', '🎯 Cara fix profit bocor?', '🔢 Hitung max ads aman', '💡 Margin berapa yang sehat?'],
  iklan:  ['💡 Margin berapa yang sehat?', '🎯 Cara buat offer kuat?', '📊 Diagnosis bisnis lengkap', '🔢 Hitung max ads aman'],
};

const SAMPLE_MESSAGE =
  'Saya jual kopi susu botolan Rp25.000, HPP Rp11.000, fee marketplace 8%, packaging Rp1.500, budget iklan Rp150.000, order 12. Konten lumayan ramai tapi order belum stabil. Review customer bilang rasanya enak dan creamy, tapi beberapa bilang kurang dingin saat sampai.';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function detectContext(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('margin') || t.includes('sehat')) return 'margin';
  if (t.includes('profit') || t.includes('hpp') || t.includes('harga')) return 'profit';
  if (t.includes('iklan') || t.includes('ads') || t.includes('campaign') || t.includes('scale')) return 'iklan';
  return '';
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderMarkdown(text: string): string {
  const escaped = escapeHtml(text);
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[(.+?)\]\(((?:https?:\/\/|\/)[^)]*)\)/g, '<a href="$2" class="text-blue-500 underline font-semibold hover:text-blue-700">$1</a>')
    .replace(/\n/g, '<br />');
}

function loadHistory(): Message[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Message[];
    return parsed.length > 0 ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(messages: Message[]) {
  if (typeof window === 'undefined') return;
  const toSave = messages.slice(-40).map((m) => ({ ...m, isStreaming: false }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
}

function loadBusinessContext(): BusinessContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const i = localStorage.getItem('growthscope_input');
    const p = localStorage.getItem('growthscope_profit');
    const d = localStorage.getItem('growthscope_diagnosis');
    if (!i || !p || !d) return null;
    return {
      input: JSON.parse(i) as BusinessInput,
      profit: JSON.parse(p) as ProfitResult,
      diagnosis: JSON.parse(d) as DiagnosisResult,
    };
  } catch {
    return null;
  }
}

/** Build chips from diagnosis priority fixes + context */
function buildChipsFromContext(ctx: BusinessContext): string[] {
  const fixes = ctx.diagnosis.priorityFixes.slice(0, 2);
  const fixChips = fixes.map((f) => `🔧 ${f.title}`);
  const extra = [
    `📊 Kenapa score saya ${ctx.diagnosis.businessScore}?`,
    `💰 Cara naikkan margin dari ${ctx.profit.marginPercent}%?`,
    `📈 Kapan aman scale iklan?`,
  ];
  return [...fixChips, ...extra].slice(0, 5);
}

/** Build greeting message based on whether context exists */
function buildGreeting(ctx: BusinessContext | null): Message {
  if (!ctx) {
    return {
      id: 'greeting',
      role: 'assistant',
      content:
        'Halo! 👋 Saya **GrowthScope AI** — asisten diagnosis bisnis UMKM.\n\nTanyakan apapun soal profit, margin, campaign iklan, atau strategi growth bisnismu.\n\nAtau langsung mulai **[Diagnosis Bisnis →](/diagnosis)** untuk analisa lengkap dengan laporan terstruktur.',
    };
  }

  const { input, profit, diagnosis } = ctx;
  const verdictEmoji =
    diagnosis.campaignReadiness === 'Ready to Scale' ? '🟢' :
    diagnosis.campaignReadiness === 'Fix Before Launch' ? '🟡' : '🔴';

  return {
    id: 'greeting',
    role: 'assistant',
    content:
      `Halo! 👋 Saya sudah lihat hasil diagnosis **${input.businessName}** kamu.\n\n` +
      `${verdictEmoji} **${diagnosis.campaignReadiness}** · Score **${diagnosis.businessScore}/100** · Margin **${profit.marginPercent}%**\n\n` +
      `Bottleneck utama: **${diagnosis.mainBottleneck}**\n\n` +
      `Mau tanya lebih lanjut soal hasil ini, atau ada yang ingin disimulasikan?`,
  };
}

/** Serialize context into a compact string for system prompt injection */
function serializeContext(ctx: BusinessContext): string {
  const { input, profit, diagnosis } = ctx;
  const fixes = diagnosis.priorityFixes
    .map((f) => `  ${f.priority}. ${f.title} (Impact: ${f.impact}, Area: ${f.area}): ${f.explanation}`)
    .join('\n');
  const plan = diagnosis.actionPlan
    .map((a) => `  Hari ${a.day}: ${a.action}`)
    .join('\n');

  return `
=== DATA BISNIS USER ===
Nama Bisnis: ${input.businessName}
Kategori: ${input.category}
Produk: ${input.productName}
Harga Jual: Rp${input.price.toLocaleString('id-ID')}
HPP: Rp${input.cost.toLocaleString('id-ID')}
Fee Marketplace: ${input.platformFeePercent}%
Biaya Packaging: Rp${input.packagingCost.toLocaleString('id-ID')}
Budget Iklan: ${input.adBudget ? `Rp${input.adBudget.toLocaleString('id-ID')}` : 'tidak diisi'}
Jumlah Order: ${input.orders ?? 'tidak diisi'}
Masalah Utama: ${input.mainProblem}
${input.customerReviews ? `Review Pelanggan: ${input.customerReviews}` : ''}

=== HASIL KALKULASI PROFIT ===
Fee Marketplace: Rp${profit.marketplaceFee.toLocaleString('id-ID')}
Profit Bersih/Order: Rp${profit.profitPerOrder.toLocaleString('id-ID')}
Margin: ${profit.marginPercent}%
Max Ads Aman/Order: Rp${profit.maxSafeAdsPerOrder.toLocaleString('id-ID')}
Status Profit: ${profit.status}

=== HASIL DIAGNOSIS AI ===
Business Health Score: ${diagnosis.businessScore}/100 (${diagnosis.scoreStatus})
Score Breakdown: Profit ${diagnosis.scoreBreakdown.profitScore}/30, Campaign ${diagnosis.scoreBreakdown.campaignScore}/30, Offer ${diagnosis.scoreBreakdown.offerScore}/20, Review ${diagnosis.scoreBreakdown.reviewScore}/20
Campaign Readiness: ${diagnosis.campaignReadiness}
Bottleneck Utama: ${diagnosis.mainBottleneck}
Profit Health: ${diagnosis.profitHealth}
${diagnosis.reviewInsight ? `Review Insight: ${diagnosis.reviewInsight}` : ''}

Priority Fixes:
${fixes}

Action Plan 7 Hari:
${plan}

Executive Summary: ${diagnosis.executiveSummary}
=== END DATA ===
`.trim();
}

// ─── Verdict color helper ─────────────────────────────────────────────────────

function verdictBannerStyle(readiness: DiagnosisResult['campaignReadiness']) {
  if (readiness === 'Ready to Scale') return { bg: '#f0fdf4', border: 'rgba(22,163,74,.2)', dot: '#16a34a', text: '#15803d' };
  if (readiness === 'Fix Before Launch') return { bg: '#fffbeb', border: 'rgba(217,119,6,.2)', dot: '#d97706', text: '#92400e' };
  return { bg: '#fef2f2', border: 'rgba(220,38,38,.2)', dot: '#dc2626', text: '#991b1b' };
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chips, setChips] = useState<string[]>(FALLBACK_CHIPS);
  const [hydrated, setHydrated] = useState(false);
  const [bizCtx, setBizCtx] = useState<BusinessContext | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hydratedRef = useRef(false);

  // Hydrate from localStorage
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;

    const ctx = loadBusinessContext();
    const history = loadHistory();
    const dismissed = localStorage.getItem(BANNER_DISMISSED_KEY) === '1';

    queueMicrotask(() => {
      setBizCtx(ctx);
      setBannerDismissed(dismissed);

      // If no history yet, show greeting
      if (history.length === 0) {
        setMessages([buildGreeting(ctx)]);
      } else {
        setMessages(history);
      }

      if (ctx) {
        setChips(buildChipsFromContext(ctx));
      }

      setHydrated(true);
    });
  }, []);

  // Persist on change
  useEffect(() => {
    if (!hydrated) return;
    saveHistory(messages);
  }, [messages, hydrated]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (!hydrated) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, hydrated]);

  // Focus input on mount
  useEffect(() => {
    if (hydrated) inputRef.current?.focus();
  }, [hydrated]);

  const dismissBanner = () => {
    setBannerDismissed(true);
    localStorage.setItem(BANNER_DISMISSED_KEY, '1');
  };

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      setInput('');

      const userMsg: Message = { id: uid(), role: 'user', content: trimmed };
      const assistantId = uid();
      const assistantMsg: Message = { id: assistantId, role: 'assistant', content: '', isStreaming: true };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsLoading(true);

      // Update chips based on message context
      const ctxKey = detectContext(trimmed);
      if (ctxKey && CONTEXT_CHIPS_MAP[ctxKey]) {
        setChips(CONTEXT_CHIPS_MAP[ctxKey]);
      }

      const history = messages
        .filter((m) => m.id !== 'greeting' && !m.isStreaming)
        .map((m) => ({ role: m.role, content: m.content }));
      history.push({ role: 'user', content: trimmed });

      abortRef.current = new AbortController();

      try {
        const body: { messages: typeof history; businessContext?: string } = { messages: history };
        if (bizCtx) {
          body.businessContext = serializeContext(bizCtx);
        }

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: abortRef.current.signal,
        });

        if (!res.ok || !res.body) throw new Error('Gagal menghubungi AI');

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          for (const line of chunk.split('\n')) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6).trim();
            if (data === '[DONE]') break;
            try {
              const parsed = JSON.parse(data);
              const delta = parsed.choices?.[0]?.delta?.content ?? '';
              if (delta) {
                accumulated += delta;
                setMessages((prev) =>
                  prev.map((m) => m.id === assistantId ? { ...m, content: accumulated, isStreaming: true } : m)
                );
              }
            } catch { /* skip malformed SSE */ }
          }
        }

        setMessages((prev) =>
          prev.map((m) => m.id === assistantId ? { ...m, isStreaming: false } : m)
        );
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: 'Maaf, terjadi kesalahan. Coba lagi ya.', isStreaming: false }
              : m
          )
        );
      } finally {
        setIsLoading(false);
        inputRef.current?.focus();
      }
    },
    [isLoading, messages, bizCtx]
  );

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); sendMessage(input); };
  const handleChip = (chip: string) => sendMessage(chip.replace(/^[\p{Emoji}\s]+/u, '').trim());
  const handleSample = () => sendMessage(SAMPLE_MESSAGE);

  const handleClear = () => {
    localStorage.removeItem(STORAGE_KEY);
    const ctx = bizCtx;
    setMessages([buildGreeting(ctx)]);
    setChips(ctx ? buildChipsFromContext(ctx) : FALLBACK_CHIPS);
    inputRef.current?.focus();
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setIsLoading(false);
    setMessages((prev) => prev.map((m) => m.isStreaming ? { ...m, isStreaming: false } : m));
  };

  const bannerStyle = bizCtx ? verdictBannerStyle(bizCtx.diagnosis.campaignReadiness) : null;

  return (
    <div
      className="h-screen flex flex-col"
      style={{
        background:
          'radial-gradient(circle at 18% 8%, rgba(232,240,254,.92), transparent 31%), radial-gradient(circle at 82% 22%, rgba(222,237,255,.9), transparent 30%), linear-gradient(135deg, #ffffff 0%, #f8fbff 44%, #edf4ff 100%)',
      }}
    >
      {/* ── Header ── */}
      <header
        className="flex-shrink-0 flex items-center justify-between px-4 sm:px-6 h-[60px] border-b"
        style={{ background: 'rgba(255,255,255,.85)', borderColor: 'rgba(17,24,39,.07)', backdropFilter: 'blur(12px)' }}
      >
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100 transition-colors text-[#667085]"
            aria-label="Kembali ke beranda"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex-shrink-0"
              style={{
                background: 'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
                boxShadow: 'inset 0 0 0 3px rgba(255,255,255,.6)',
              }}
            />
            <span className="text-sm font-semibold text-[#344054]">GrowthScope AI</span>
            <span
              className="hidden sm:inline text-xs font-medium px-2 py-0.5 rounded-full"
              style={{ background: '#eaf7ee', color: '#137333' }}
            >
              Online
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!bizCtx && (
            <button
              onClick={handleSample}
              disabled={isLoading}
              className="hidden sm:flex text-xs font-medium px-3 py-1.5 rounded-full transition-colors hover:bg-gray-100 text-[#667085] disabled:opacity-50"
            >
              Coba Sample ☕
            </button>
          )}
          {messages.length > 1 && (
            <button
              onClick={handleClear}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-colors hover:bg-red-50 text-[#9aa0ab] hover:text-red-500"
              aria-label="Hapus riwayat chat"
            >
              <Trash2 size={13} />
              <span className="hidden sm:inline">Hapus chat</span>
            </button>
          )}
          <Link href="/diagnosis">
            <Button
              className="rounded-full text-xs h-8 px-3 flex items-center gap-1.5"
              style={{ background: '#141529', color: '#fff', border: 'none' }}
            >
              <Stethoscope size={13} />
              <span>{bizCtx ? 'Diagnosis Baru' : 'Diagnosis Lengkap'}</span>
            </Button>
          </Link>
        </div>
      </header>

      {/* ── Context Banner ── */}
      {bizCtx && !bannerDismissed && bannerStyle && (
        <div
          className="flex-shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5 border-b"
          style={{
            background: bannerStyle.bg,
            borderColor: bannerStyle.border,
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: bannerStyle.dot }}
            />
            <p className="text-xs font-medium truncate" style={{ color: bannerStyle.text }}>
              Bicara soal:{' '}
              <span className="font-semibold">{bizCtx.input.businessName}</span>
              {' · '}
              Score <span className="font-semibold">{bizCtx.diagnosis.businessScore}/100</span>
              {' · '}
              <span className="font-semibold">{bizCtx.diagnosis.campaignReadiness}</span>
              {' · '}
              Margin <span className="font-semibold">{bizCtx.profit.marginPercent}%</span>
            </p>
            <Link
              href="/result"
              className="hidden sm:flex items-center gap-0.5 text-xs font-semibold flex-shrink-0 hover:underline"
              style={{ color: bannerStyle.dot }}
            >
              Lihat hasil <ChevronRight size={11} />
            </Link>
          </div>
          <button
            onClick={dismissBanner}
            className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/10 transition-colors"
            style={{ color: bannerStyle.text }}
            aria-label="Tutup banner"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* ── Messages ── */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-[760px] mx-auto px-4 sm:px-6 py-6 space-y-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div
                  className="w-8 h-8 rounded-xl flex-shrink-0 mt-0.5"
                  style={{
                    background: 'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
                    boxShadow: 'inset 0 0 0 3px rgba(255,255,255,.6)',
                  }}
                />
              )}
              <div
                className={`max-w-[78%] sm:max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#141529] text-white rounded-tr-sm'
                    : 'bg-white text-[#111827] rounded-tl-sm'
                }`}
                style={
                  msg.role === 'assistant'
                    ? { border: '1px solid rgba(17,24,39,.08)', boxShadow: '0 2px 8px rgba(28,45,84,.06)' }
                    : {}
                }
              >
                {msg.role === 'assistant' ? (
                  msg.content ? (
                    <span dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }} />
                  ) : (
                    <span className="flex gap-1 items-center py-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9aa0ab] animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9aa0ab] animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9aa0ab] animate-bounce" style={{ animationDelay: '300ms' }} />
                    </span>
                  )
                ) : (
                  msg.content
                )}
                {msg.isStreaming && msg.content && (
                  <span className="inline-block w-1.5 h-4 bg-[#1a73e8] ml-1 animate-pulse rounded-sm align-middle" />
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* ── Bottom bar ── */}
      <div
        className="flex-shrink-0 border-t"
        style={{ background: 'rgba(255,255,255,.92)', borderColor: 'rgba(17,24,39,.07)', backdropFilter: 'blur(12px)' }}
      >
        {/* Chips */}
        <div className="max-w-[760px] mx-auto px-4 sm:px-6 pt-3 pb-2 flex gap-2 flex-wrap">
          {chips.map((chip) => (
            <button
              key={chip}
              onClick={() => handleChip(chip)}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: '#15162a', color: '#fff', border: '1px solid rgba(255,255,255,.08)' }}
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="max-w-[760px] mx-auto px-4 sm:px-6 pb-4 pt-1">
          <form onSubmit={handleSubmit}>
            <div
              className="flex items-center gap-3 rounded-2xl px-4 py-3"
              style={{ background: '#f8faff', border: '1px solid rgba(17,24,39,.10)', boxShadow: '0 2px 8px rgba(28,45,84,.05)' }}
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  bizCtx
                    ? `Tanya soal ${bizCtx.input.businessName}...`
                    : 'Tanya soal profit, margin, campaign, atau strategi growth...'
                }
                disabled={isLoading}
                className="flex-1 bg-transparent text-sm text-[#172033] placeholder:text-[#9aa0ab] outline-none disabled:opacity-60"
              />
              {isLoading ? (
                <button
                  type="button"
                  onClick={handleStop}
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all hover:scale-105"
                  style={{ background: '#fee2e2', color: '#dc2626' }}
                  aria-label="Hentikan"
                >
                  <span className="w-3 h-3 rounded-sm bg-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
                  style={{ background: '#141529', color: '#fff' }}
                  aria-label="Kirim pesan"
                >
                  <Send size={15} />
                </button>
              )}
            </div>
          </form>
          <p className="text-center text-[10px] text-[#c0c7d4] mt-2">
            GrowthScope AI bisa salah. Verifikasi angka penting sebelum keputusan bisnis.
          </p>
        </div>
      </div>
    </div>
  );
}
