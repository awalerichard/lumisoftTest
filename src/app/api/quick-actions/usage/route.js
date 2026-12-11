// In-memory usage store (ephemeral). In production replace with DB.
const usageStore = new Map();

function jsonResponse(data, init = 200) {
  return new Response(JSON.stringify(data), {
    status: init,
    headers: { 'Content-Type': 'application/json' }
  });
}

export async function GET() {
  const obj = {};
  for (const [k,v] of usageStore.entries()) obj[k] = v;
  return jsonResponse({ usage: obj });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { actionId } = body || {};
    if (!actionId) return jsonResponse({ error: 'actionId required' }, 400);
    const current = usageStore.get(actionId) || 0;
    const next = current + 1;
    usageStore.set(actionId, next);
    return jsonResponse({ actionId, count: next });
  } catch (e) {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }
}
