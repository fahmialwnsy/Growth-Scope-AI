import { NextRequest, NextResponse } from 'next/server';
import type { BusinessInput } from '@/lib/types';
import { calculateProfit } from '@/lib/profit';
import { buildDiagnosisPrompt, callGeminiAPI } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as BusinessInput;

    // Validate required fields
    if (!body.businessName || !body.productName || !body.price || !body.cost) {
      return NextResponse.json(
        { error: 'Data bisnis tidak lengkap' },
        { status: 400 }
      );
    }

    // Calculate profit locally
    const profit = calculateProfit(body);

    // Build prompt and call Gemini
    const prompt = buildDiagnosisPrompt(body, profit);
    const diagnosis = await callGeminiAPI(prompt);

    return NextResponse.json({ profit, diagnosis });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
