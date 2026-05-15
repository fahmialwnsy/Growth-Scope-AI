'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';

// ─── Types ───────────────────────────────────────────────────────────────────

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
};

type ChipSet = {
  chips: string[];
};

// ─── Constants ───────────────────────────────────────────────────────────────

const STORAGE_KEY = 'growthscope_chat_history';

const INITIAL_CHIPS: ChipSet = {
  chips: [
    '💡 Margin berapa yang sehat?',
    '📈 Kapan aman scale iklan?',
    '🔢 Cara hitung profit per order?',
  ],
};

const CONTEXT_CHIPS: Record<string, ChipSet> = {
  margin: {
    chips: [
      '🔢 Hitung max ads aman',
      '📊 Cek campaign readiness',
      '💰 Cara naikkan margin?',
    ],
  },
  profit: {
    chips: [
      '📈 Kapan aman scale iklan?',
      '🎯 Cara fix profit bocor?',
      '🔢 Hitung max ads aman',
    ],
  },
  iklan: {
    chips: [
      '💡 Margin berapa yang sehat?',
      '🎯 Cara buat offer kuat?',
      '📊 Diagnosis bisnis lengkap',
    ],
  },
  default: INITIAL_CHIPS,
};

const SAMPLE_MESSAGE =
  'Saya jual kopi susu botolan Rp25.000, HPP Rp11.000, fee marketplace 8%, packaging Rp1.500, budget iklan Rp150.000, order 12. Konten lumayan ramai tapi order belum stabil. Review customer bilang rasanya enak dan creamy, tapi beberapa bilang kurang dingin saat sampai.';

const GREETING: Message = {
  id: 'greeting',
  role: 'assistant',
  content:
    'Halo! 👋 Saya GrowthScope AI — asisten diagnosis bisnis UMKM.\n\nTanyakan apapun soal profit, margin, campaign iklan, atau strategi growth bisnismu.\n\nAtau langsung mulai **[Diagnosis Bisnis →](/diagnosis)** untuk analisa lengkap.',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function detectContext(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('margin') || t.includes('sehat')) return 'margin';
  if (t.includes('profit') || t.includes('hpp') || t.includes('harga')) return 'profit';
  if (t.includes('iklan') || t.includes('ads') || t.includes('campaign') || t.includes('scale')) return 'iklan';
  return 'default';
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
  // Escape first, then apply safe markdown patterns only
  const escaped = escapeHtml(text);
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Only allow relative paths or https links to prevent javascript: injection
    .replace(/\[(.+?)\]\(((?:https?:\/\/|\/)[^)]*)\)/g, '<a href="$2" class="text-blue-600 underline font-semibold">$1</a>')
    .replace(/\n/g, '<br />');
}

function loadHistory(): Message[] {
  if (typeof window === 'undefined') return [GREETING];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [GREETING];
    const parsed = JSON.parse(raw) as Message[];
    return parsed.length > 0 ? parsed : [GREETING];
  } catch {
    return [GREETING];
  }
}

function saveHistory(messages: Message[]) {
  if (typeof window === 'undefined') return;
  // Keep last 20 messages to avoid bloat
  const toSave = messages.slice(-20).map((m) => ({ ...m, isStreaming: false }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function AIChatWidget() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chips, setChips] = useState<string[]>(INITIAL_CHIPS.chips);
  const [hydrated, setHydrated] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const widgetRef = useRef<HTMLElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);

  // Hydrate from localStorage after mount — use a ref to avoid setState-in-effect lint
  const hydratedRef = useRef(false);
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    const history = loadHistory();
    // Batch update via queueMicrotask to satisfy the lint rule
    queueMicrotask(() => {
      setMessages(history);
      setHydrated(true);
    });
  }, []);

  // Persist on change
  useEffect(() => {
    if (!hydrated) return;
    saveHistory(messages);
  }, [messages, hydrated]);

  // Track whether user has sent at least one message this session
  const hasInteractedRef = useRef(false);

  // Auto-scroll message list to bottom on new messages
  useEffect(() => {
    if (!hydrated) return;
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, hydrated]);

  // Scroll page to widget only after user interaction (not on initial load)
  useEffect(() => {
    if (!hydrated || !hasInteractedRef.current) return;
    widgetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, hydrated]);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      setInput('');
      hasInteractedRef.current = true;

      const userMsg: Message = { id: uid(), role: 'user', content: trimmed };
      const assistantId = uid();
      const assistantMsg: Message = {
        id: assistantId,
        role: 'assistant',
        content: '',
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsLoading(true);

      // Update chips based on context
      const ctx = detectContext(trimmed);
      setChips(CONTEXT_CHIPS[ctx]?.chips ?? INITIAL_CHIPS.chips);

      // Build history for API (exclude greeting, exclude current streaming msg)
      const history = messages
        .filter((m) => m.id !== 'greeting' && !m.isStreaming)
        .map((m) => ({ role: m.role, content: m.content }));

      history.push({ role: 'user', content: trimmed });

      abortRef.current = new AbortController();

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: history }),
          signal: abortRef.current.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error('Gagal menghubungi AI');
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6).trim();
            if (data === '[DONE]') break;

            try {
              const parsed = JSON.parse(data);
              const delta = parsed.choices?.[0]?.delta?.content ?? '';
              if (delta) {
                accumulated += delta;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? { ...m, content: accumulated, isStreaming: true }
                      : m
                  )
                );
              }
            } catch {
              // skip malformed SSE chunk
            }
          }
        }

        // Mark streaming done
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, isStreaming: false } : m
          )
        );
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: 'Maaf, terjadi kesalahan. Coba lagi ya.',
                  isStreaming: false,
                }
              : m
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleChip = (chip: string) => {
    const clean = chip.replace(/^[\p{Emoji}\s]+/u, '').trim();
    hasInteractedRef.current = true;
    widgetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    sendMessage(clean);
  };

  const handleSample = () => {
    hasInteractedRef.current = true;
    widgetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    sendMessage(SAMPLE_MESSAGE);
  };

  const handleClear = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
    setMessages([GREETING]);
    setChips(INITIAL_CHIPS.chips);
  };

  return (
    <section ref={widgetRef} className="max-w-[930px] mx-auto px-6 pb-10">
      <div
        className="rounded-[28px] overflow-hidden"
        style={{
          background: 'rgba(255,255,255,.88)',
          border: '1px solid rgba(255,255,255,.92)',
          boxShadow: '0 24px 56px rgba(28,45,84,.13)',
          backdropFilter: 'blur(18px)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-3.5 border-b"
          style={{ borderColor: 'rgba(17,24,39,.07)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex-shrink-0"
              style={{
                background:
                  'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
                boxShadow: 'inset 0 0 0 3px rgba(255,255,255,.6)',
              }}
            />
            <span className="text-sm font-semibold text-[#344054]">✦ GrowthScope AI</span>
            <span
              className="text-xs font-medium px-2 py-0.5 rounded-full"
              style={{ background: '#eaf7ee', color: '#137333' }}
            >
              Online
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSample}
              className="text-xs font-medium px-3 py-1.5 rounded-full transition-colors hover:bg-gray-100 text-[#667085]"
            >
              Coba Sample Kopi Susu ☕
            </button>
            {messages.length > 1 && (
              <button
                onClick={handleClear}
                className="text-xs font-medium px-3 py-1.5 rounded-full transition-colors hover:bg-red-50 text-[#9aa0ab] hover:text-red-500"
              >
                Hapus chat
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        <div ref={messagesRef} className="px-5 py-4 space-y-4 max-h-[380px] overflow-y-auto">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div
                  className="w-8 h-8 rounded-xl flex-shrink-0 mt-0.5"
                  style={{
                    background:
                      'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
                    boxShadow: 'inset 0 0 0 3px rgba(255,255,255,.6)',
                  }}
                />
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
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
                  <span
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                  />
                ) : (
                  msg.content
                )}
                {msg.isStreaming && (
                  <span className="inline-block w-1.5 h-4 bg-[#1a73e8] ml-1 animate-pulse rounded-sm align-middle" />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Chips */}
        <div
          className="px-5 py-3 flex gap-2 flex-wrap border-t"
          style={{ borderColor: 'rgba(17,24,39,.06)' }}
        >
          {chips.map((chip) => (
            <button
              key={chip}
              onClick={() => handleChip(chip)}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: '#15162a',
                color: '#fff',
                border: '1px solid rgba(255,255,255,.08)',
              }}
            >
              {chip}
            </button>
          ))}
          <Link
            href="/diagnosis"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-all hover:-translate-y-0.5"
            style={{
              background: '#fff',
              color: '#344054',
              border: '1px solid rgba(17,24,39,.10)',
            }}
          >
            🩺 Diagnosis Lengkap
          </Link>
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="px-5 pb-5 pt-2"
        >
          <div
            className="flex items-center gap-3 rounded-2xl px-4 py-3"
            style={{
              background: '#f8faff',
              border: '1px solid rgba(17,24,39,.08)',
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya soal profit, margin, campaign..."
              disabled={isLoading}
              className="flex-1 bg-transparent text-sm text-[#172033] placeholder:text-[#9aa0ab] outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105"
              style={{ background: '#141529', color: '#fff' }}
              aria-label="Kirim pesan"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M14 8L2 2l2.5 6L2 14l12-6z" fill="currentColor" />
                </svg>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
