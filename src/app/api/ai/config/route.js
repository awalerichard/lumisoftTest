import { NextResponse } from 'next/server';

/**
 * GET /api/ai/config
 * Returns the current AI configuration
 */
export async function GET() {
  const aiProvider = (process.env.AI_PROVIDER || 'openai').toLowerCase();
  const openaiModel = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const geminiModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const model = aiProvider === 'gemini' ? geminiModel : openaiModel;

  return NextResponse.json({
    aiProvider,
    provider: aiProvider,
    model,
    openaiModel,
    geminiModel,
    available: {
      gemini: !!process.env.GEMINI_API_KEY,
      openai: !!process.env.OPENAI_API_KEY,
    },
  });
}
