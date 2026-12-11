import { NextResponse } from 'next/server';
import { getMessageStore } from '../../../lib/message-store';
import { createClient } from '@supabase/supabase-js';

/**
 * Messages API Endpoint
 * Handles fetching SMS and WhatsApp messages with filtering and pagination
 * GDPR Compliant - respects privacy settings
 */

const store = getMessageStore();

// GET endpoint - Fetch messages
export async function GET(request) {
  try {
    // Verify Supabase auth
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const type = searchParams.get('type') || 'all'; // all, sms, whatsapp
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const contactId = searchParams.get('contactId');
    const view = searchParams.get('view') || 'messages'; // messages or conversations
    const search = searchParams.get('search') || '';
    
    const { messages, hasMore, limit: safeLimit, offset: safeOffset } = store.listMessages({
      type,
      limit,
      offset,
      contactId,
      search,
    });

    const stats = store.getStats(messages);
    
    // Return appropriate view
    if (view === 'conversations') {
      const conversations = store.getConversations(messages);
      return NextResponse.json({
        success: true,
        view: 'conversations',
        conversations,
        stats,
        pagination: {
          limit: safeLimit,
          offset: safeOffset,
          hasMore
        }
      });
    }
    
    // Default: return messages
    return NextResponse.json({
      success: true,
      view: 'messages',
      messages,
      stats,
      pagination: {
        limit: safeLimit,
        offset: safeOffset,
        hasMore
      },
      privacy: {
        phoneNumbersAnonymized: true,
        retentionDays: 90,
        gdprCompliant: true
      }
    });
    
  } catch (error) {
    console.error('Messages API Error:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}

// POST endpoint - Mark messages as read, delete, etc.
export async function POST(request) {
  try {
    const body = await request.json();
    const { action, messageIds, contactId } = body;
    
    // Simulate actions
    switch (action) {
      case 'markRead':
        return NextResponse.json({
          success: true,
          action: 'markRead',
          updatedCount: messageIds?.length || 0
        });
        
      case 'delete':
        return NextResponse.json({
          success: true,
          action: 'delete',
          deletedCount: messageIds?.length || 0
        });
        
      case 'archive':
        return NextResponse.json({
          success: true,
          action: 'archive',
          archivedCount: messageIds?.length || 0
        });
        
      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid action'
        }, { status: 400 });
    }
    
  } catch (error) {
    console.error('Messages POST Error:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
