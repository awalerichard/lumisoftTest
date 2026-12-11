import { NextResponse } from 'next/server';
import { ChironAgent } from '../../../../lib/chiron-agent';

const getChironConfig = () => {
  const aiProvider = (process.env.AI_PROVIDER || 'openai').toLowerCase();
  const openaiModel = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp';

  return {
    aiProvider,
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    openaiModel,
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiModel,
    model: aiProvider === 'gemini' ? geminiModel : openaiModel,
    restaurantInfo: {
    name: process.env.RESTAURANT_NAME || 'Demo Restaurant',
    address: process.env.RESTAURANT_ADDRESS || '123 Main St',
    phone: process.env.RESTAURANT_PHONE || '+1-555-0123',
    email: process.env.RESTAURANT_EMAIL || 'info@restaurant.com',
    cuisine: ['Italian', 'American'],
    description: 'A cozy neighborhood restaurant',
    priceRange: '$$',
  },
  };
};

function getAgent() {
  // Avoid side effects during module evaluation (e.g., next build page-data collection)
  if (!globalThis.__chironAgent) {
    globalThis.__chironAgent = new ChironAgent(getChironConfig());
  }
  return globalThis.__chironAgent;
}

/**
 * POST /api/ai/chat
 * Send a message to the AI and get a response !
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { message, context = {} } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const conversation = {
      context: context || {},
      messages: context.conversationHistory || [],
    };

    const agent = getAgent();
    const result = await agent.processMessage(message, conversation);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in AI chat:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
