export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, message: string, code = 'API_ERROR', details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const rawBaseUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim() ?? '';
const API_BASE_URL = rawBaseUrl ? rawBaseUrl.replace(/\/$/, '') : '/api';

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError(
      0,
      'Could not connect to the CodeEasy server. Please check your connection and try again.',
      'NETWORK_ERROR'
    );
  }

  let payload: Record<string, unknown> = {};
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      payload = (await response.json()) as Record<string, unknown>;
    } catch {
      payload = {};
    }
  }

  if (!response.ok) {
    let message: string;
    let code: string;
    if (typeof payload.error === 'string') {
      message = payload.error;
      code = typeof payload.code === 'string' ? payload.code : 'API_ERROR';
    } else if (response.status >= 500 && !contentType.includes('application/json')) {
      message =
        'Cannot reach the CodeEasy backend server right now. Start the backend (npm run dev:backend) and ensure MongoDB is configured in backend/.env.';
      code = 'BACKEND_UNAVAILABLE';
    } else {
      message = `Request failed with status ${response.status}.`;
      code = typeof payload.code === 'string' ? payload.code : 'API_ERROR';
    }
    throw new ApiError(response.status, message, code, payload.details);
  }

  return payload as T;
}
