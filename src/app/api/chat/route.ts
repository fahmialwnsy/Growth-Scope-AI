import { NextRequest, NextResponse } from 'next/server';
import { buildChatSystemPrompt, streamGeminiDirect, streamOpenRouter } from '@/lib/gemini';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export async function POST(req: NextRequest) {
  try {
    const { messages, businessContext } = (await req.json()) as {
      messages: ChatMessage[];
      businessContext?: string;
    };

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages' }, { status: 400 });
    }

    const systemPrompt = buildChatSystemPrompt(businessContext);

    const sseHeaders = {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    };

    // ── PRIMARY: Google Gemini (gemini-2.5-flash) ────────────────────────────
    // GrowthScope AI is built on Google Gemini as the core AI engine.
    // This is the primary and intended path for all chat interactions.
    try {
      const stream = await streamGeminiDirect(messages, systemPrompt, 8000);
      return new NextResponse(stream, { headers: sseHeaders });
    } catch (geminiErr) {
      const msg = geminiErr instanceof Error ? geminiErr.message : String(geminiErr);
      console.warn('[GrowthScope] Gemini stream failed, falling back to OpenRouter:', msg);
      // fall through to fallback
    }

    // ── FALLBACK: OpenRouter (Google Gemini via OpenRouter) ──────────────────
    // Safety net only — triggered when Gemini is temporarily unavailable
    // (rate limit, timeout, or service disruption). The fallback model is also
    // Google Gemini (google/gemini-2.0-flash-001) routed through OpenRouter,
    // so the AI experience remains consistent.
    const fallbackStream = await streamOpenRouter(messages, systemPrompt);
    return new NextResponse(fallbackStream, { headers: sseHeaders });

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
