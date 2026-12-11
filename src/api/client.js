import { isSandboxMode } from './sandboxStore';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const SANDBOX_ALLOWED_POST_PATHS = [
  '/api/method/login',
  '/api/method/logout',
  '/api/method/frappe.core.doctype.user.user.send_login_link',
  '/api/method/frappe.desk.search.search_link',
  '/api/method/frappe.desk.search.search_widget',
  '/api/method/frappe.desk.desktop.get_desktop_page',
  '/api/method/frappe.desk.query_report.run',
];

let cachedCsrfToken = null;

export function buildApiUrl(path) {
  if (!path) return API_BASE || '/';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export function resolveFileUrl(filePath) {
  if (!filePath) return '';
  if (filePath.startsWith('http://') || filePath.startsWith('https://') || filePath.startsWith('data:')) {
    return filePath;
  }
  const normalized = filePath.startsWith('/') ? filePath : `/${filePath}`;
  return `${API_BASE}${normalized}`;
}

export function clearCsrfToken() {
  cachedCsrfToken = null;
}

export async function ensureCsrfToken(forceRefresh = false) {
  if (cachedCsrfToken && !forceRefresh) return cachedCsrfToken;
  try {
    const res = await fetch(buildApiUrl('/'), {
      method: 'GET',
      credentials: 'include',
    });
    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(/csrf_token["']?\s*[:=]\s*["']([a-f0-9]{20,})["']/i);
    if (match && match[1]) {
      cachedCsrfToken = match[1];
      return cachedCsrfToken;
    }
  } catch {
    // Ignore when offline or cross-origin HTML fetch is disallowed
  }
  return null;
}

function stripHtml(text) {
  if (!text || typeof text !== 'string') return '';
  return text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function extractFrappeError(payload, fallback = 'Request failed') {
  if (!payload) return fallback;
  if (typeof payload === 'string') return stripHtml(payload) || fallback;

  if (payload._server_messages) {
    try {
      const outer = typeof payload._server_messages === 'string'
        ? JSON.parse(payload._server_messages)
        : payload._server_messages;
      if (Array.isArray(outer) && outer.length > 0) {
        const messages = outer
          .map((entry) => {
            try {
              const inner = typeof entry === 'string' ? JSON.parse(entry) : entry;
              return stripHtml(inner?.message || String(entry));
            } catch {
              return stripHtml(String(entry));
            }
          })
          .filter(Boolean);
        if (messages.length > 0) return messages.join(' | ');
      }
    } catch {
      // Fallback below
    }
  }

  if (payload.message && typeof payload.message === 'string') {
    return stripHtml(payload.message);
  }
  if (payload.exception && typeof payload.exception === 'string') {
    const parts = payload.exception.split(':');
    return stripHtml(parts.slice(1).join(':') || payload.exception);
  }
  if (payload.exc_type) {
    return String(payload.exc_type);
  }
  return fallback;
}

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    params,
    headers = {},
    isFormData = false,
    skipAuthEvent = false,
    _retriedCsrf = false,
  } = options;

  let url = buildApiUrl(path);
  if (params && typeof params === 'object') {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        search.set(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
      }
    });
    const qs = search.toString();
    if (qs) url += (url.includes('?') ? '&' : '?') + qs;
  }

  const finalHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (!isFormData && body !== undefined && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  const upperMethod = method.toUpperCase();
  if (upperMethod !== 'GET' && upperMethod !== 'HEAD') {
    if (isSandboxMode() && !SANDBOX_ALLOWED_POST_PATHS.some((allowed) => path.startsWith(allowed))) {
      throw new ApiError(
        `Blocked write (${upperMethod} ${path}) in PWA Sandbox Mode to protect live ERPNext.`,
        403,
        null
      );
    }
    const token = await ensureCsrfToken();
    if (token) {
      finalHeaders['X-Frappe-CSRF-Token'] = token;
    }
  }

  const res = await fetch(url, {
    method: upperMethod,
    credentials: 'include',
    headers: finalHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json().catch(() => null)
    : await res.text().catch(() => null);

  if (!res.ok) {
    const isCsrfError =
      !_retriedCsrf &&
      upperMethod !== 'GET' &&
      (res.status === 400 || res.status === 403) &&
      JSON.stringify(data || '').toLowerCase().includes('csrf');

    if (isCsrfError) {
      await ensureCsrfToken(true);
      return apiRequest(path, { ...options, _retriedCsrf: true });
    }

    if (res.status === 401 && !skipAuthEvent) {
      window.dispatchEvent(new CustomEvent('akuren:unauthorized'));
    }

    const msg = extractFrappeError(data, `HTTP ${res.status}`);
    throw new ApiError(msg, res.status, data);
  }

  return data;
}
