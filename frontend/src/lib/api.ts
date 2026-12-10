const isLocalhost =
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname)

// Local dev talks to Express on :5000. In production the frontend proxies
// /api through its own origin (see vercel.json), which keeps the auth cookie
// same-origin and avoids cross-site cookie rules.
const API_URL =
  import.meta.env.VITE_API_URL ?? (isLocalhost ? "http://localhost:5000/api" : "/api")

export type AuthUser = {
  _id: string
  name: string
  email: string
  isVerified: boolean
  lastLogin: string
  createdAt: string
  updatedAt: string
}

export type ApiResult<T> = {
  ok: boolean
  status: number
  data: T | null
  message?: string
}

export async function api<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {})
      },
      ...options
    })

    const data = await response.json().catch(() => null)

    return {
      ok: response.ok,
      status: response.status,
      data,
      message: data?.message
    }
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      message: "Network error. Please check your connection and try again."
    }
  }
}

export const authApi = {
  signup: (body: { name: string; email: string; password: string }) =>
    api<{ user: AuthUser; verificationCode?: string }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(body)
    }),

  verifyEmail: (code: string) =>
    api<{ user: AuthUser }>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ code })
    }),

  login: (body: { email: string; password: string }) =>
    api<{ user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body)
    }),

  logout: () => api("/auth/logout", { method: "POST" }),

  checkAuth: () => api<{ user: AuthUser }>("/auth/check-auth"),

  forgotPassword: (email: string) =>
    api("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email })
    }),

  resetPassword: (token: string, password: string) =>
    api(`/auth/reset-password/${token}`, {
      method: "POST",
      body: JSON.stringify({ password })
    })
}
