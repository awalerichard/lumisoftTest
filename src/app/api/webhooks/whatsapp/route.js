import { NextResponse } from 'next/server';
import { ChironAgent } from '../../../../lib/chiron-agent';
import { WhatsAppService } from '../../../../lib/whatsapp-service';

// This would typically come from environment variables or database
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
    address: process.env.RESTAURANT_ADDRESS || '123 Main St, City, State 12345',
    phone: process.env.RESTAURANT_PHONE || '+1-555-0123',
    email: process.env.RESTAURANT_EMAIL || 'info@restaurant.com',
    hours: {
      Monday: '11:00 AM - 10:00 PM',
      Tuesday: '11:00 AM - 10:00 PM',
      Wednesday: '11:00 AM - 10:00 PM',
      Thursday: '11:00 AM - 10:00 PM',
      Friday: '11:00 AM - 11:00 PM',
      Saturday: '10:00 AM - 11:00 PM',
      Sunday: '10:00 AM - 9:00 PM',
    },
    cuisine: ['Italian', 'American'],
    description: 'A cozy neighborhood restaurant serving fresh, locally-sourced dishes.',
    priceRange: '$$',
    capacity: 80,
    amenities: ['Outdoor Seating', 'Full Bar', 'Private Dining', 'Takeout', 'Delivery'],
  },
  whatsappConfig: {
    webhookUrl: process.env.WHATSAPP_WEBHOOK_URL || '',
    verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || '',
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
  },
  };
};

const chironAgent = new ChironAgent(getChironConfig());
const whatsAppService = new WhatsAppService(getChironConfig().whatsappConfig);

// In-memory storage for demo purposes - replace with database
const conversations = new Map();

/**
 * GET - Webhook verification for WhatsApp
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('hub.mode');
    const token = searchParams.get('hub.verify_token');
    const challenge = searchParams.get('hub.challenge');

    console.log('Webhook verification request:', { mode, token, challenge });

    if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
      console.log('Webhook verified successfully');
      return new NextResponse(challenge, { status: 200 });
    }

    console.log('Webhook verification failed');
    return new NextResponse('Forbidden', { status: 403 });
  } catch (error) {
    console.error('Error in webhook verification:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

/**
 * POST - Handle incoming WhatsApp messages
 */
export async function POST(request) {
  try {
    const body = await request.text();
    const payload = JSON.parse(body);

    console.log('Received webhook payload:', JSON.stringify(payload, null, 2));

    // Verify webhook signature (optional but recommended for production)
    const signature = request.headers.get('x-hub-signature-256');
    if (signature && !whatsAppService.verifyWebhookSignature(body, signature)) {
      console.log('Invalid webhook signature');
      return new NextResponse('Forbidden', { status: 403 });
    }

    // Process incoming messages
    const messages = whatsAppService.processWebhookPayload(payload);

    for (const message of messages) {
      if (message.type === 'text' && message.text?.body) {
        await handleTextMessage(message);
      }
    }

    return new NextResponse('OK', { status: 200 });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

/**
 * Handle incoming text messages
 */
async function handleTextMessage(whatsAppMessage) {
  try {
    const customerId = whatsAppMessage.from;
    const messageText = whatsAppMessage.text.body;
    const messageId = whatsAppMessage.id;

    console.log(`Processing message from ${customerId}: ${messageText}`);

    // Get or create conversation
    let conversation = conversations.get(customerId);
    if (!conversation) {
      conversation = {
        id: `conv_${customerId}_${Date.now()}`,
        platform: 'whatsapp',
        customerId,
        messages: [],
        context: {},
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    // Add user message to conversation
    const userMessage = {
      id: messageId,
      role: 'user',
      content: messageText,
      timestamp: new Date(),
      messageType: 'text',
    };
    conversation.messages.push(userMessage);

    // Process message with Chiron agent
    const { response, updatedContext } = await chironAgent.processMessage(
      messageText,
      conversation
    );

    // Add assistant response to conversation
    const assistantMessage = {
      id: `msg_${Date.now()}`,
      role: 'assistant',
      content: response,
      timestamp: new Date(),
      messageType: 'text',
    };
    conversation.messages.push(assistantMessage);

    // Update conversation context
    conversation.context = updatedContext;
    conversation.updatedAt = new Date();

    // Store updated conversation
    conversations.set(customerId, conversation);

    // Send response via WhatsApp
    await whatsAppService.sendMessage(customerId, response);

    // Mark original message as read
    await whatsAppService.markAsRead(messageId);

    // Handle specific intents with interactive messages
    if (updatedContext.intent === 'booking') {
      await handleBookingFlow(customerId, updatedContext, whatsAppService);
    }

    console.log(`Sent response to ${customerId}: ${response}`);
  } catch (error) {
    console.error('Error handling text message:', error);
    
    // Send error message to user
    const errorMessage = "I apologize, but I'm experiencing technical difficulties. Please try again or call us directly.";
    await whatsAppService.sendMessage(whatsAppMessage.from, errorMessage);
  }
}

/**
 * Handle booking flow with interactive elements
 */
async function handleBookingFlow(customerId, context, whatsAppService) {
  try {
    const extractedInfo = context.extractedInfo || {};

    // If we have partial booking info, send interactive options
    if (!extractedInfo.date) {
      // Send date picker options
      const today = new Date();
      const dates = [];
      for (let i = 1; i <= 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        dates.push({
          id: `date_${date.toISOString().split('T')[0]}`,
          title: date.toLocaleDateString(),
        });
      }

      await whatsAppService.sendQuickReplies(
        customerId,
        'Which date would you prefer?',
        dates.slice(0, 3) // WhatsApp allows max 3 buttons
      );
    } else if (!extractedInfo.time) {
      // Send time slot options
      const timeSlots = [
        { id: 'time_1800', title: '6:00 PM' },
        { id: 'time_1900', title: '7:00 PM' },
        { id: 'time_2000', title: '8:00 PM' },
      ];

      await whatsAppService.sendQuickReplies(
        customerId,
        'What time works best for you?',
        timeSlots
      );
    } else if (!extractedInfo.partySize) {
      // Send party size options
      const partySizes = [
        { id: 'party_2', title: '2 people' },
        { id: 'party_4', title: '4 people' },
        { id: 'party_6', title: '6+ people' },
      ];

      await whatsAppService.sendQuickReplies(
        customerId,
        'How many people will be dining?',
        partySizes
      );
    }
  } catch (error) {
    console.error('Error in booking flow:', error);
  }
}