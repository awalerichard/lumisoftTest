'use client';

import { getAccessToken, signOut } from './supabaseClient';

export type ToolResponse<T = any> = {
  data: T;
  metadata?: Record<string, unknown>;
};

const getBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_MCP_BASE_URL;
  // If no base URL is set, use relative paths (for production on Vercel)
  if (!base || base === '') {
    return '';
  }
  return base.endsWith('/') ? base.slice(0, -1) : base;
};

type MCPRequestOptions = RequestInit & {
  accessToken?: string;
  skipAuth?: boolean;
};

const parseResponse = async (response: Response) => {
  const text = await response.text();
  return text ? (() => { try { return JSON.parse(text); } catch (_) { return text; } })() : null;
};

const handleUnauthorized = async () => {
  await signOut();
  if (typeof window !== 'undefined') {
    window.location.href = '/login';
  }
};

export async function mcpRequest<T = unknown>(path: string, options: MCPRequestOptions = {}): Promise<T> {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const baseUrl = getBaseUrl();
  const url = path.startsWith('http') ? path : `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.headers) {
    const extraHeaders = options.headers instanceof Headers
      ? Object.fromEntries(options.headers.entries())
      : Array.isArray(options.headers)
        ? Object.fromEntries(options.headers)
        : options.headers;
    Object.assign(headers, extraHeaders);
  }

  const token = options.skipAuth ? options.accessToken : (options.accessToken || await getAccessToken());
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const shouldSendJson = options.body && !(options.body instanceof FormData) && typeof options.body !== 'string';
  if (shouldSendJson) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  const response = await fetch(url, {
    ...options,
    headers,
    body: shouldSendJson ? JSON.stringify(options.body) : options.body,
  });

  const elapsedMs = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start);
  console.debug(`[MCP] request ${url} latency: ${elapsedMs}ms`);

  const parsed = await parseResponse(response);

  // Don't trigger sign out cascade if already unauthorized or signing out
  if (response.status === 401 && !options.skipAuth) {
    await handleUnauthorized();
  }

  if (!response.ok) {
    const error = new Error(
      `[MCP] request failed (${response.status}): ${typeof parsed === 'string' ? parsed : JSON.stringify(parsed)}`
    ) as Error & { status?: number; body?: unknown; code?: unknown };
    error.status = response.status;
    error.body = parsed;
    if (parsed && typeof parsed === 'object' && 'code' in parsed) {
      error.code = (parsed as { code?: unknown }).code;
    }
    throw error;
  }

  return parsed as T;
}

export async function callMcpTool<T = unknown, P = unknown>(
  toolName: string,
  payload: P,
  accessToken?: string,
): Promise<ToolResponse<T>> {
  return mcpRequest<ToolResponse<T>>(`/mcp/tools/${toolName}`, {
    method: 'POST',
    body: payload as unknown as BodyInit,
    accessToken,
  });
}
