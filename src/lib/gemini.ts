import { GoogleGenAI } from '@google/genai';
import type { BusinessInput, ProfitResult, DiagnosisResult } from './types';

// ─── Prompt builder ───────────────────────────────────────────────────────────

export function buildDiagnosisPrompt(input: BusinessInput, profit: ProfitResult): string {
  return `Kamu adalah GrowthScope AI, AI Growth & Profit Doctor untuk UMKM Indonesia.
Tugasmu adalah membantu owner UMKM memahami kondisi profit, kesiapan campaign, bottleneck bisnis, dan prioritas action plan.
Gunakan bahasa Indonesia yang natural, praktis, dan mudah dipahami.
Jangan memberi jawaban generik. Selalu hubungkan analisis dengan data yang diberikan user.
Output harus ringkas, jelas, dan actionable.

---

Analisis data bisnis UMKM berikut:

Nama bisnis: ${input.businessName}
Kategori: ${input.category}
Produk utama: ${input.productName}
Harga jual: Rp${input.price.toLocaleString('id-ID')}
HPP: Rp${input.cost.toLocaleString('id-ID')}
Fee platform: ${input.platformFeePercent}%
Packaging/biaya tambahan: Rp${input.packagingCost.toLocaleString('id-ID')}
Budget iklan: ${input.adBudget ? `Rp${input.adBudget.toLocaleString('id-ID')}` : 'Tidak diisi'}
Jumlah order: ${input.orders ?? 'Tidak diisi'}
Copy iklan: ${input.adCopy || 'Tidak diisi'}
Review pelanggan: ${input.customerReviews || 'Tidak diisi'}
Masalah utama: ${input.mainProblem}

Hasil kalkulasi profit lokal:
- Profit bersih per order: Rp${profit.profitPerOrder.toLocaleString('id-ID')}
- Margin: ${profit.marginPercent}%
- Max ads aman per order: Rp${profit.maxSafeAdsPerOrder.toLocaleString('id-ID')}
- Status profit: ${profit.status}

---

Buat diagnosis dalam format JSON berikut. HANYA kembalikan JSON murni, tanpa markdown, tanpa teks sebelum atau sesudah JSON, tanpa komentar, tanpa trailing comma.

{
  "businessScore": 75,
  "scoreStatus": "Hampir Siap",
  "scoreBreakdown": {
    "profitScore": 25,
    "campaignScore": 20,
    "offerScore": 15,
    "reviewScore": 15
  },
  "profitHealth": "Margin cukup sehat di 22%, masih ada ruang untuk iklan",
  "campaignReadiness": "Fix Before Launch",
  "mainBottleneck": "Copy iklan belum menyentuh pain point utama pembeli",
  "priorityFixes": [
    {
      "priority": 1,
      "title": "Judul fix pertama",
      "explanation": "Penjelasan detail fix pertama",
      "impact": "Tinggi",
      "effort": "Sedang",
      "area": "Copywriting"
    },
    {
      "priority": 2,
      "title": "Judul fix kedua",
      "explanation": "Penjelasan detail fix kedua",
      "impact": "Sedang",
      "effort": "Rendah",
      "area": "Profit"
    },
    {
      "priority": 3,
      "title": "Judul fix ketiga",
      "explanation": "Penjelasan detail fix ketiga",
      "impact": "Sedang",
      "effort": "Sedang",
      "area": "Offer"
    }
  ],
  "actionPlan": [
    { "day": 1, "action": "Aksi hari 1" },
    { "day": 2, "action": "Aksi hari 2" },
    { "day": 3, "action": "Aksi hari 3" },
    { "day": 4, "action": "Aksi hari 4" },
    { "day": 5, "action": "Aksi hari 5" },
    { "day": 6, "action": "Aksi hari 6" },
    { "day": 7, "action": "Aksi hari 7" }
  ],
  "executiveSummary": "Ringkasan 2-3 kalimat kondisi bisnis dan rekomendasi utama.",
  "reviewInsight": "Insight dari review pelanggan, atau null jika tidak ada review"
}

Ganti semua nilai contoh di atas dengan analisis nyata berdasarkan data bisnis yang diberikan.

Pastikan businessScore = profitScore + campaignScore + offerScore + reviewScore.
Pastikan businessScore konsisten dengan scoreStatus:
- 0-39: Tidak Siap
- 40-59: Perlu Diperbaiki
- 60-79: Hampir Siap
- 80-100: Siap Scale

Panduan scoreBreakdown:
- profitScore (0-30): 30 jika margin >25%, 20 jika >18%, 10 jika >8%, 0 jika ≤0%
- campaignScore (0-30): nilai kesiapan iklan berdasarkan margin, copy iklan, dan data order
- offerScore (0-20): nilai kekuatan offer berdasarkan copy iklan dan deskripsi produk
- reviewScore (0-20): nilai sinyal review berdasarkan review pelanggan (10 jika tidak ada review)

Berikan tepat 3 priorityFixes.`;
}

// ─── JSON extractor ───────────────────────────────────────────────────────────

function repairJson(raw: string): string {
  let s = raw;

  // Remove trailing commas before ] or }
  s = s.replace(/,\s*([\]}])/g, '$1');

  // Remove single-line comments
  s = s.replace(/\/\/[^\n]*/g, '');

  // Replace smart/curly quotes with straight quotes
  s = s.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");

  // Replace literal <...> placeholder values that Gemini sometimes echoes back
  // e.g. <angka 0-100> → 0, <string> → ""
  s = s.replace(/":\s*<[^>]*>/g, '": null');

  return s;
}

function extractJson(text: string): DiagnosisResult {
  // Strip markdown code fences
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in response');

  const slice = cleaned.slice(start, end + 1);

  // First try raw parse
  try {
    return JSON.parse(slice) as DiagnosisResult;
  } catch {
    // Try with repair
    const repaired = repairJson(slice);
    try {
      return JSON.parse(repaired) as DiagnosisResult;
    } catch (err2) {
      // Surface the original raw text in the error for easier debugging
      throw new Error(
        `JSON parse failed after repair: ${(err2 as Error).message}\n\nRaw slice (first 500 chars):\n${slice.slice(0, 500)}`
      );
    }
  }
}

// ─── Error classifier — should we fallback? ───────────────────────────────────

function isFallbackError(err: unknown): boolean {
  if (err instanceof Error) {
    const msg = err.message.toLowerCase();
    // quota, rate limit, timeout, network, overloaded
    if (
      err.name === 'AbortError' ||
      msg.includes('429') ||
      msg.includes('503') ||
      msg.includes('504') ||
      msg.includes('quota') ||
      msg.includes('rate') ||
      msg.includes('timeout') ||
      msg.includes('overloaded') ||
      msg.includes('unavailable') ||
      msg.includes('fetch failed')
    ) return true;
  }
  return false;
}

// ─── Primary: Gemini direct (non-streaming) ───────────────────────────────────

async function callGeminiDirect(prompt: string, timeoutMs = 30000): Promise<DiagnosisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not set');

  const ai = new GoogleGenAI({ apiKey });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { temperature: 0.4, maxOutputTokens: 8192 },
    });
    clearTimeout(timer);
    const text = response.text ?? '';
    return extractJson(text);
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

// ─── Fallback: OpenRouter (non-streaming) ────────────────────────────────────

async function callOpenRouter(prompt: string): Promise<DiagnosisResult> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not set');

  const MODELS = [
    'google/gemini-2.0-flash-001',
    'openai/gpt-4o-mini',
    'anthropic/claude-haiku',
  ];

  let lastError = '';

  for (const model of MODELS) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);

      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
          'X-Title': 'GrowthScope AI',
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4,
          max_tokens: 8192,
        }),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!res.ok) {
        const errText = await res.text();
        if (res.status === 429 || res.status === 503 || res.status === 504) {
          lastError = `${model} → ${res.status}`;
          continue;
        }
        throw new Error(`OpenRouter error: ${errText}`);
      }

      const data = await res.json();
      const text: string = data.choices?.[0]?.message?.content ?? '';
      return extractJson(text);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        lastError = `${model} timed out`;
        continue;
      }
      throw err;
    }
  }

  throw new Error(`All OpenRouter models failed. Last: ${lastError}`);
}

// ─── Public: callGeminiAPI (diagnose) — primary + fallback ───────────────────
//
// PRIMARY path: Google Gemini (gemini-2.5-flash) called directly via @google/genai.
// GrowthScope AI is built on Gemini as its core AI engine for all diagnosis.
//
// FALLBACK path: OpenRouter — only triggered on transient Gemini errors
// (429 rate limit, 503/504 service unavailable, timeout, quota exceeded).
// The first fallback model is also Google Gemini (google/gemini-2.0-flash-001)
// routed through OpenRouter, keeping the AI experience consistent.

export async function callGeminiAPI(prompt: string): Promise<DiagnosisResult> {
  // PRIMARY: Gemini direct
  try {
    return await callGeminiDirect(prompt, 30000);
  } catch (err) {
    // FALLBACK: only on transient/availability errors, not logic errors
    if (isFallbackError(err)) {
      console.warn('[GrowthScope] Gemini direct failed, falling back to OpenRouter:', (err as Error).message);
      return await callOpenRouter(prompt);
    }
    throw err;
  }
}

// ─── Streaming helpers ────────────────────────────────────────────────────────

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const CHAT_SYSTEM_PROMPT = `Kamu adalah GrowthScope AI — asisten diagnosis bisnis untuk UMKM Indonesia.

Tugasmu:
- Bantu owner UMKM memahami profit, margin, campaign readiness, dan strategi growth
- Jawab pertanyaan soal HPP, fee marketplace, biaya iklan, dan kalkulasi profit
- Berikan saran konkret dan actionable, bukan jawaban generik
- Selalu hubungkan jawaban dengan konteks bisnis UMKM Indonesia (Shopee, TikTok Shop, Instagram, WhatsApp)

Gaya bahasa:
- Bahasa Indonesia yang natural dan praktis
- Singkat, jelas, langsung ke poin
- Gunakan angka dan contoh konkret kalau relevan
- Boleh pakai emoji secukupnya untuk keterbacaan

Batasan:
- Jangan buat diagnosis lengkap di chat — arahkan ke halaman /diagnosis untuk analisis penuh
- Jangan jawab pertanyaan di luar konteks bisnis UMKM
- Kalau user tanya soal diagnosis lengkap, sarankan klik tombol "Diagnosis Lengkap"

Format markdown yang didukung: **bold**, [link](url), baris baru.`;

const CONTEXT_ADDON = `

PENTING: Kamu sudah memiliki data bisnis user di bawah ini. Gunakan data ini untuk menjawab pertanyaan secara spesifik — sebut angka nyata, nama produk, dan kondisi bisnis mereka. Jangan jawab secara generik kalau data sudah tersedia.

Kalau user tanya tentang angka (profit, margin, max ads, score), gunakan angka dari data di bawah — jangan buat estimasi.`;

export function buildChatSystemPrompt(businessContext?: string): string {
  if (!businessContext) return CHAT_SYSTEM_PROMPT;
  return CHAT_SYSTEM_PROMPT + CONTEXT_ADDON + '\n\n' + businessContext;
}

/**
 * Gemini direct streaming for /api/chat.
 * Returns a ReadableStream of SSE chunks (OpenAI-compatible format)
 * so the client doesn't need to change.
 * Throws if first chunk not received within firstChunkTimeoutMs.
 */
export async function streamGeminiDirect(
  messages: ChatMessage[],
  systemPrompt: string,
  firstChunkTimeoutMs = 8000
): Promise<ReadableStream<Uint8Array>> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not set');

  const ai = new GoogleGenAI({ apiKey });

  // Build contents array from messages
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  // Gemini streaming
  const geminiStream = await ai.models.generateContentStream({
    model: 'gemini-2.5-flash',
    contents,
    config: {
      systemInstruction: systemPrompt,
      temperature: 0.7,
      maxOutputTokens: 1024,
    },
  });

  const encoder = new TextEncoder();

  // Wrap Gemini stream into OpenAI-compatible SSE ReadableStream
  // with a first-chunk watchdog — if no chunk in firstChunkTimeoutMs, throw
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let firstChunkReceived = false;

      const watchdog = setTimeout(() => {
        if (!firstChunkReceived) {
          controller.error(new Error('Gemini first-chunk timeout'));
        }
      }, firstChunkTimeoutMs);

      try {
        for await (const chunk of geminiStream) {
          const text = chunk.text ?? '';
          if (!firstChunkReceived) {
            firstChunkReceived = true;
            clearTimeout(watchdog);
          }
          if (text) {
            // Emit OpenAI-compatible SSE chunk
            const payload = JSON.stringify({
              choices: [{ delta: { content: text } }],
            });
            controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
          }
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      } catch (err) {
        clearTimeout(watchdog);
        controller.error(err);
      }
    },
  });
}

/**
 * OpenRouter streaming for /api/chat fallback.
 * Returns the raw SSE ReadableStream from OpenRouter (already OpenAI-compatible).
 */
export async function streamOpenRouter(
  messages: ChatMessage[],
  systemPrompt: string
): Promise<ReadableStream<Uint8Array>> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not set');

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
      'X-Title': 'GrowthScope AI',
    },
    body: JSON.stringify({
      model: 'google/gemini-2.0-flash-001',
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      temperature: 0.7,
      max_tokens: 1024,
      stream: true,
    }),
  });

  if (!res.ok || !res.body) {
    const err = await res.text();
    throw new Error(`OpenRouter stream error: ${err}`);
  }

  return res.body;
}
