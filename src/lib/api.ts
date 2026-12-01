/** Base URL for the iShop backend API (server-side only). */
export const API_BASE_URL = process.env.ISHOP_BASE_URL;

/** Authentication request/response types. */
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken?: string;
  token?: string;
  message?: string;
  user?: {
    id?: string | number;
    email?: string;
    name?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword?: string;
  fullName?: string;
  phoneNumber?: string;
  username?: string;
}

export interface RegisterResponse {
  message?: string;
  user?: {
    id?: string | number;
    email?: string;
    name?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

/** Generic API error shape returned by the iShop backend. */
export interface ApiErrorResponse {
  error?: {
    code?: string | number;
    description?: string;
    message?: string;
    [key: string]: unknown;
  };
  message?: string;
  [key: string]: unknown;
}

/**
 * Perform a POST request to the iShop backend.
 * Throws an ApiErrorResponse on non-ok responses.
 */
export async function postApi<T>(path: string, body: unknown): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data: T & ApiErrorResponse = (await res.json().catch(() => ({}))) as T & ApiErrorResponse;

  if (!res.ok) {
    const errMsg =
      data.error?.description ||
      data.error?.message ||
      data.message ||
      `Request failed with status ${res.status}`;
    const err = new Error(errMsg) as Error & { status?: number; data?: ApiErrorResponse };
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data as T;
}
