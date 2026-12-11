import { NextResponse } from 'next/server';

/**
 * GET /api/twiml/voice - Generate TwiML for voice calls
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const message = searchParams.get('message') || 'Hello from Mesa Restaurant';
    const voice = searchParams.get('voice') || 'alice';
    const language = searchParams.get('language') || 'en-US';

    // Escape XML characters
    const escapeXml = (unsafe) => {
      return unsafe.replace(/[<>&'"]/g, (c) => {
        switch (c) {
          case '<': return '&lt;';
          case '>': return '&gt;';
          case '&': return '&amp;';
          case '\'': return '&apos;';
          case '"': return '&quot;';
        }
      });
    };

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="${voice}" language="${language}">${escapeXml(message)}</Say>
    <Pause length="1"/>
    <Say voice="${voice}" language="${language}">If you need further assistance, please call us back or visit our restaurant. Thank you and have a great day!</Say>
</Response>`;

    return new NextResponse(twiml, {
      headers: {
        'Content-Type': 'application/xml',
      },
    });

  } catch (error) {
    console.error('TwiML generation error:', error);
    
    const errorTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="alice" language="en-US">We're sorry, there was an error processing your call. Please try again later or contact us directly.</Say>
</Response>`;

    return new NextResponse(errorTwiml, {
      status: 500,
      headers: {
        'Content-Type': 'application/xml',
      },
    });
  }
}