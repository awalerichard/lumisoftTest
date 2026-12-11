const DEFAULT_SEED_ENABLED = process.env.SEED_DEMO_DATA === 'true';

const toStartOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const clampInt = (value, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) => {
  const num = Number.parseInt(String(value), 10);
  if (Number.isNaN(num)) {
    return min;
  }
  return Math.min(max, Math.max(min, num));
};

class InMemoryMessageStore {
  constructor({ seedEnabled = DEFAULT_SEED_ENABLED } = {}) {
    this.messages = [];
    this.seedEnabled = seedEnabled;

    if (this.seedEnabled) {
      this.seed();
    }
  }

  seed() {
    // Deterministic demo data (no Math.random). Timestamped relative to today.
    const base = toStartOfDay(new Date());
    const contacts = [
      { id: 'c1', name: 'Customer A', phone: '+1***5678', type: 'regular' },
      { id: 'c2', name: 'Customer B', phone: '+1***9012', type: 'vip' },
      { id: 'c3', name: 'Customer C', phone: '+1***3456', type: 'regular' },
      { id: 'c4', name: 'Customer D', phone: '+1***7890', type: 'regular' },
    ];

    const smsTemplates = [
      { from: 'customer', text: "Hi, I'd like to make a reservation for 4 people tonight at 7pm" },
      { from: 'bot', text: 'Great! Let me check availability for 4 guests at 7:00 PM today.' },
      { from: 'bot', text: 'Perfect! I have a table available. May I have a name for the reservation?' },
      { from: 'customer', text: 'Yes, under John Smith please' },
      { from: 'bot', text: 'Excellent! Your reservation is confirmed for 4 guests at 7:00 PM under Smith. See you tonight!' },
      { from: 'customer', text: 'Do you have outdoor seating?' },
      { from: 'bot', text: 'Yes, we have a lovely patio! Would you like me to request outdoor seating for your reservation?' },
      { from: 'customer', text: 'That would be perfect, thank you!' },
      { from: 'customer', text: 'What time do you close tonight?' },
      { from: 'bot', text: "We're open until 10:00 PM tonight. Kitchen closes at 9:30 PM." },
    ];

    const whatsappTemplates = [
      { from: 'customer', text: '👋 Hello! Is there availability tomorrow night?' },
      { from: 'bot', text: 'Hi there! Yes, we have availability tomorrow. What time works best for you?' },
      { from: 'customer', text: 'Around 8pm for 2 people' },
      { from: 'bot', text: '✅ Perfect! I can reserve a table for 2 at 8:00 PM tomorrow. May I have your name?' },
      { from: 'customer', text: 'Sarah Johnson' },
      { from: 'bot', text: "🎉 All set! Reservation confirmed for Johnson, party of 2, tomorrow at 8:00 PM. We'll send a reminder 2 hours before." },
      { from: 'customer', text: 'Can I see your menu?' },
      { from: 'bot', text: "Absolutely! Here's our menu: [link to menu]. We also have daily specials!" },
      { from: 'customer', text: 'Do you accommodate dietary restrictions?' },
      { from: 'bot', text: 'Yes! We can accommodate vegetarian, vegan, gluten-free, and most allergies. Just let us know when you arrive.' },
    ];

    const add = (msg) => this.messages.push(msg);

    // SMS messages spaced every 15 minutes
    smsTemplates.forEach((template, idx) => {
      const contact = contacts[idx % contacts.length];
      const timestamp = new Date(base.getTime() + (9 * 60 + idx * 15) * 60_000).toISOString();
      const id = `sms-${String(idx + 1).padStart(4, '0')}`;

      add({
        id,
        type: 'sms',
        channel: 'SMS',
        direction: template.from === 'customer' ? 'inbound' : 'outbound',
        from: template.from === 'customer' ? contact.phone : 'Restaurant',
        to: template.from === 'customer' ? 'Restaurant' : contact.phone,
        contactId: contact.id,
        contactName: contact.name,
        contactType: contact.type,
        body: template.text,
        timestamp,
        status: 'delivered',
        isBot: template.from === 'bot',
        metadata: {
          messageId: `SM_DEMO_${String(idx + 1).padStart(6, '0')}`,
          segments: 1,
          currency: 'USD',
        },
      });
    });

    // WhatsApp messages spaced every 20 minutes
    whatsappTemplates.forEach((template, idx) => {
      const contact = contacts[idx % contacts.length];
      const timestamp = new Date(base.getTime() + (10 * 60 + idx * 20) * 60_000).toISOString();
      const id = `wa-${String(idx + 1).padStart(4, '0')}`;

      add({
        id,
        type: 'whatsapp',
        channel: 'WhatsApp',
        direction: template.from === 'customer' ? 'inbound' : 'outbound',
        from: template.from === 'customer' ? contact.phone : 'Restaurant',
        to: template.from === 'customer' ? 'Restaurant' : contact.phone,
        contactId: contact.id,
        contactName: contact.name,
        contactType: contact.type,
        body: template.text,
        timestamp,
        status: 'read',
        isBot: template.from === 'bot',
        metadata: {
          messageId: `WA_DEMO_${String(idx + 1).padStart(6, '0')}`,
          conversationId: `conv-${contact.id}`,
          hasMedia: false,
        },
      });
    });

    this.sort();
  }

  sort() {
    this.messages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  addMessage(message) {
    this.messages.push(message);
    this.sort();
  }

  listMessages({ type = 'all', limit = 50, offset = 0, contactId, search } = {}) {
    const safeLimit = clampInt(limit, { min: 1, max: 200 });
    const safeOffset = clampInt(offset, { min: 0, max: 10_000 });

    let results = this.messages;

    if (type !== 'all') {
      results = results.filter((msg) => msg.type === type);
    }

    if (contactId) {
      results = results.filter((msg) => msg.contactId === contactId);
    }

    if (search) {
      const q = String(search).toLowerCase();
      results = results.filter((msg) => {
        return (
          String(msg.body || '').toLowerCase().includes(q) ||
          String(msg.contactName || '').toLowerCase().includes(q)
        );
      });
    }

    const paged = results.slice(safeOffset, safeOffset + safeLimit);

    return {
      messages: paged,
      total: results.length,
      limit: safeLimit,
      offset: safeOffset,
      hasMore: safeOffset + safeLimit < results.length,
    };
  }

  getStats(messages) {
    const list = messages || this.messages;

    return {
      total: list.length,
      sms: list.filter((m) => m.type === 'sms').length,
      whatsapp: list.filter((m) => m.type === 'whatsapp').length,
      inbound: list.filter((m) => m.direction === 'inbound').length,
      outbound: list.filter((m) => m.direction === 'outbound').length,
      bot: list.filter((m) => m.isBot).length,
      manual: list.filter((m) => !m.isBot).length,
    };
  }

  getConversations(messages) {
    const list = messages || this.messages;
    const conversations = {};

    list.forEach((msg) => {
      if (!conversations[msg.contactId]) {
        conversations[msg.contactId] = {
          contactId: msg.contactId,
          contactName: msg.contactName,
          contactPhone: String(msg.from || '').includes('***') ? msg.from : msg.to,
          lastMessage: msg.body,
          lastMessageTime: msg.timestamp,
          unreadCount: 0,
          messageCount: 0,
          channels: new Set(),
        };
      }

      conversations[msg.contactId].messageCount += 1;
      conversations[msg.contactId].channels.add(msg.channel);

      if (new Date(msg.timestamp) > new Date(conversations[msg.contactId].lastMessageTime)) {
        conversations[msg.contactId].lastMessage = msg.body;
        conversations[msg.contactId].lastMessageTime = msg.timestamp;
      }
    });

    Object.values(conversations).forEach((conv) => {
      conv.channels = Array.from(conv.channels);
    });

    return Object.values(conversations).sort(
      (a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime),
    );
  }
}

let messageStoreInstance;

export function getMessageStore() {
  if (!messageStoreInstance) {
    messageStoreInstance = new InMemoryMessageStore();
  }
  return messageStoreInstance;
}

export { InMemoryMessageStore };
