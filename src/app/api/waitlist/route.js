import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

// Lightweight persistence to a local JSON file (replace with DB/CRM in production)
const waitlist = new Map();
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const dataDir = path.join(process.cwd(), 'data');
const waitlistFile = path.join(dataDir, 'waitlist.json');
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const getServiceClient = () => {
  if (!supabaseUrl || !supabaseServiceKey) return null;
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

async function loadWaitlist() {
  try {
    const file = await fs.readFile(waitlistFile, 'utf8');
    const parsed = JSON.parse(file);

    if (Array.isArray(parsed?.entries)) {
      parsed.entries.forEach((entry) => {
        const email = (entry?.email || '').trim().toLowerCase();
        if (email && emailRegex.test(email)) {
          waitlist.set(email, {
            email,
            firstName: (entry?.firstName || '').trim(),
            lastName: (entry?.lastName || '').trim(),
            location: (entry?.location || '').trim(),
            country: (entry?.country || '').trim(),
            role: (entry?.role || '').trim(),
            submittedAt: entry?.submittedAt || new Date().toISOString(),
          });
        }
      });
    } else if (Array.isArray(parsed?.emails)) {
      parsed.emails.forEach((e) => {
        const email = (e || '').trim().toLowerCase();
        if (email && emailRegex.test(email)) {
          waitlist.set(email, {
            email,
            firstName: '',
            lastName: '',
            location: '',
            country: '',
            role: '',
            submittedAt: new Date().toISOString(),
          });
        }
      });
    }
  } catch (err) {
    // File may not exist on first run; ignore
  }
}

async function persistWaitlist() {
  await fs.mkdir(dataDir, { recursive: true });
  const payload = JSON.stringify({ entries: Array.from(waitlist.values()), updatedAt: new Date().toISOString() }, null, 2);
  await fs.writeFile(waitlistFile, payload, 'utf8');
}

async function forwardToWebhook(payload) {
  const webhookUrl = process.env.WAITLIST_WEBHOOK_URL;
  if (!webhookUrl) return;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        source: 'waitlist',
        timestamp: new Date().toISOString(),
      }),
    });
  } catch (err) {
    console.warn('Waitlist webhook failed', err?.message || err);
  }
}

await loadWaitlist();

export async function POST(request) {
  try {
    const body = await request.json();
    const email = (body?.email || '').trim().toLowerCase();
    const firstName = (body?.firstName || '').trim();
    const lastName = (body?.lastName || '').trim();
    const location = (body?.location || '').trim();
    const country = (body?.country || '').trim();
    const role = (body?.role || '').trim();
    const sourceButton = (body?.sourceButton || '').trim();
    const pagePath = (body?.pagePath || '').trim();

    if (!email || !emailRegex.test(email)) {
      return NextResponse.json({ ok: false, error: 'Invalid email' }, { status: 400 });
    }

    const entry = {
      email,
      firstName,
      lastName,
      location,
      country,
      role,
      sourceButton,
      pagePath,
      submittedAt: new Date().toISOString(),
    };

    const service = getServiceClient();
    if (service) {
      const { error } = await service
        .from('waitlist_signups')
        .upsert({
          email,
          first_name: firstName,
          last_name: lastName,
          location,
          country,
          role,
          source_button: sourceButton || null,
          page_path: pagePath || null,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'email' });

      if (error) {
        console.error('Supabase waitlist insert failed', error);
      }
    }

    waitlist.set(email, entry);
    await persistWaitlist();
    await forwardToWebhook(entry);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Waitlist POST error', error);
    return NextResponse.json({ ok: false, error: 'Internal error' }, { status: 500 });
  }
}
