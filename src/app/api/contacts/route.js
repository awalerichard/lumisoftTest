import { NextResponse } from 'next/server';

// In-memory storage for demo - replace with database in production
const contacts = new Map();

// Initialize with demo contacts
contacts.set('owner', {
  id: 'owner',
  name: process.env.RESTAURANT_OWNER_NAME || 'Restaurant Owner',
  phone: process.env.RESTAURANT_OWNER_PHONE || '+1-555-0100',
  email: process.env.RESTAURANT_OWNER_EMAIL || 'owner@restaurant.com',
  role: 'owner',
  whatsapp: process.env.RESTAURANT_OWNER_WHATSAPP || process.env.RESTAURANT_OWNER_PHONE || '+1-555-0100',
  notifications: {
    reservations: true,
    emergencies: true,
    dailyReports: true,
    systemAlerts: true
  },
  createdAt: new Date().toISOString()
});

contacts.set('manager', {
  id: 'manager',
  name: process.env.RESTAURANT_MANAGER_NAME || 'Restaurant Manager',
  phone: process.env.RESTAURANT_MANAGER_PHONE || '+1-555-0101',
  email: process.env.RESTAURANT_MANAGER_EMAIL || 'manager@restaurant.com',
  role: 'manager',
  whatsapp: process.env.RESTAURANT_MANAGER_WHATSAPP || process.env.RESTAURANT_MANAGER_PHONE || '+1-555-0101',
  notifications: {
    reservations: true,
    emergencies: true,
    dailyReports: false,
    systemAlerts: true
  },
  createdAt: new Date().toISOString()
});

/**
 * GET /api/contacts - Get all contacts
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');

    let contactList = Array.from(contacts.values());
    
    if (role) {
      contactList = contactList.filter(contact => contact.role === role);
    }

    return NextResponse.json({
      success: true,
      data: contactList,
      count: contactList.length
    });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch contacts'
    }, { status: 500 });
  }
}

/**
 * POST /api/contacts - Create or update a contact
 */
export async function POST(request) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['name', 'phone'];
    const missingFields = requiredFields.filter(field => !body[field]);

    if (missingFields.length > 0) {
      return NextResponse.json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`
      }, { status: 400 });
    }

    const contactId = body.id || `contact_${Date.now()}`;
    const contact = {
      id: contactId,
      name: body.name,
      phone: body.phone,
      email: body.email || '',
      role: body.role || 'staff',
      whatsapp: body.whatsapp || body.phone,
      notifications: {
        reservations: body.notifications?.reservations ?? true,
        emergencies: body.notifications?.emergencies ?? true,
        dailyReports: body.notifications?.dailyReports ?? false,
        systemAlerts: body.notifications?.systemAlerts ?? true
      },
      createdAt: contacts.has(contactId) ? contacts.get(contactId).createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    contacts.set(contactId, contact);

    return NextResponse.json({
      success: true,
      data: contact,
      message: contacts.has(contactId) ? 'Contact updated successfully' : 'Contact created successfully'
    });

  } catch (error) {
    console.error('Error creating/updating contact:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to save contact'
    }, { status: 500 });
  }
}

/**
 * DELETE /api/contacts - Delete a contact
 */
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const contactId = searchParams.get('id');

    if (!contactId) {
      return NextResponse.json({
        success: false,
        error: 'Contact ID is required'
      }, { status: 400 });
    }

    if (!contacts.has(contactId)) {
      return NextResponse.json({
        success: false,
        error: 'Contact not found'
      }, { status: 404 });
    }

    contacts.delete(contactId);

    return NextResponse.json({
      success: true,
      message: 'Contact deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting contact:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to delete contact'
    }, { status: 500 });
  }
}