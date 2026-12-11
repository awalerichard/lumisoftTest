import { NextResponse } from 'next/server';
import { getCommunicationService } from '../../../../lib/communication-service';

/**
 * POST /api/communication/send - Send a message via WhatsApp, SMS, or Voice
 */
export async function POST(request) {
  try {
    const body = await request.json();
    
    const { to, message, channel = 'auto', priority = 'normal', options = {} } = body;

    if (!to || !message) {
      return NextResponse.json({
        success: false,
        error: 'Phone number and message are required'
      }, { status: 400 });
    }

    const commService = getCommunicationService();
    
    const result = await commService.sendMessage(to, message, {
      channel,
      priority,
      ...options
    });

    return NextResponse.json({
      success: true,
      data: result,
      message: `Message sent successfully via ${result.channel || channel}`
    });

  } catch (error) {
    console.error('Communication API error:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}

/**
 * GET /api/communication/status - Get communication service status
 */
export async function GET() {
  try {
    const commService = getCommunicationService();
    const status = await commService.getStatus();

    return NextResponse.json({
      success: true,
      data: status
    });

  } catch (error) {
    console.error('Communication status error:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}