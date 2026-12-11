const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

const checks = [
  { path: '/', kind: 'html' },
  { path: '/dashboard', kind: 'html' },
  { path: '/settings', kind: 'html' },
  { path: '/api/messages?limit=5', kind: 'json' },
  { path: '/api/messages?view=conversations', kind: 'json' },
  { path: '/api/dashboard', kind: 'json' },
  { path: '/api/dashboard/metrics', kind: 'json' },
  // Outbound calling should remain disabled
  {
    path: '/api/telnyx/make-call',
    kind: 'json',
    method: 'POST',
    body: { reason: 'smoke-check' },
    expectedStatus: 410,
  },
];

const joinUrl = (base, path) => {
  const u = new URL(base);
  u.pathname = path.startsWith('/') ? path : `/${path}`;
  // Preserve querystring if present in path
  const qIndex = path.indexOf('?');
  if (qIndex >= 0) {
    u.pathname = path.slice(0, qIndex);
    u.search = path.slice(qIndex);
  }
  return u.toString();
};

async function checkOne({ path, kind, expectedStatus, method = 'GET', body }) {
  const url = joinUrl(baseUrl, path);
  const res = await fetch(url, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const statusOk = expectedStatus ? res.status === expectedStatus : res.ok;

  let detail = '';
  const contentType = res.headers.get('content-type') || '';

  if (kind === 'json') {
    if (!contentType.includes('application/json')) {
      detail = `non-json content-type: ${contentType || 'unknown'}`;
    } else {
      const json = await res.json();
      if (typeof json?.success === 'boolean') {
        detail = `success=${json.success}`;
      } else {
        detail = `keys=${Object.keys(json || {}).slice(0, 8).join(',')}`;
      }
    }
  } else {
    const text = await res.text();
    detail = `htmlBytes=${text.length}`;
  }

  return {
    url,
    status: res.status,
    ok: statusOk,
    detail,
  };
}

async function main() {
  const results = [];
  for (const c of checks) {
    results.push(await checkOne(c));
  }

  const failed = results.filter((r) => !r.ok);

  for (const r of results) {
    const mark = r.ok ? 'OK' : 'FAIL';
    console.log(`${mark} ${r.status} ${r.url} ${r.detail}`);
  }

  if (failed.length) {
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error('Smoke check crashed:', e);
  process.exitCode = 1;
});
