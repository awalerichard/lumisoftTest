#!/usr/bin/env node

/**
 * Quick test script to verify Gemini AI integration
 */

const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
['.env.local', '.env'].forEach((envFile) => {
  const absolutePath = path.resolve(process.cwd(), envFile);
  dotenv.config({ path: absolutePath, override: false });
});

const { ChironAgent } = require('./src/lib/chiron-agent');

async function testGeminiIntegration() {
  console.log('🧪 Testing Gemini AI Integration...\n');
  
  // Check environment
  const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase();
  console.log(`📋 AI Provider: ${provider}`);
  console.log(`🔑 Gemini API Key: ${process.env.GEMINI_API_KEY ? '✓ Present' : '✗ Missing'}`);
  console.log(`🤖 Gemini Model: ${process.env.GEMINI_MODEL || 'gemini-1.5-flash'}\n`);
  
  if (provider !== 'gemini') {
    console.log('⚠️  AI_PROVIDER is not set to "gemini" in .env.local');
    console.log('   Set AI_PROVIDER=gemini to activate Gemini AI\n');
  }
  
  if (!process.env.GEMINI_API_KEY) {
    console.error('❌ GEMINI_API_KEY not found in environment variables');
    process.exit(1);
  }
  
  try {
    // Initialize agent
    const agent = new ChironAgent({
      aiProvider: provider,
      openaiApiKey: process.env.OPENAI_API_KEY,
      openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      geminiApiKey: process.env.GEMINI_API_KEY,
      geminiModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      restaurantInfo: {
        name: 'Test Restaurant',
        address: '123 Test St',
        phone: '+1-555-0123',
        email: 'test@restaurant.com',
        cuisine: ['Italian'],
        description: 'A test restaurant',
        priceRange: '$$',
      },
    });
    
    console.log('✓ ChironAgent initialized successfully\n');
    
    // Test conversation
    const testMessage = "Hi, I'd like to make a reservation for 2 people tomorrow at 7pm";
    console.log(`💬 Testing with message: "${testMessage}"\n`);
    
    const conversation = {
      context: {},
      messages: [],
    };
    
    console.log('🤔 Processing message with Gemini...');
    const startTime = Date.now();
    
    const result = await agent.processMessage(testMessage, conversation);
    
    const duration = Date.now() - startTime;
    
    console.log(`✓ Response received in ${duration}ms\n`);
    console.log('📝 Response:');
    console.log('─'.repeat(60));
    console.log(result.response);
    console.log('─'.repeat(60));
    console.log('\n📊 Context:');
    console.log(JSON.stringify(result.updatedContext, null, 2));
    
    console.log('\n✅ Gemini AI integration test PASSED!');
    console.log('🎉 Your Chiron agent is now powered by Gemini AI');
    
  } catch (error) {
    console.error('\n❌ Test FAILED:');
    console.error(error.message);
    console.error('\nStack trace:');
    console.error(error.stack);
    process.exit(1);
  }
}

// Run the test
testGeminiIntegration().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
