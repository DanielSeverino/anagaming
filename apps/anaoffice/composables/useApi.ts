import { useAuthStore } from "~/stores/auth"

export function useApi(base?: string) {
  const config = useRuntimeConfig()
  const baseURL = base || config.public.apiBase
  const auth = useAuthStore()

  const headers = () => {
    const h: Record<string, string> = { 'Content-Type': 'application/json' }
    if (auth.accessToken) h.Authorization = `Bearer ${auth.accessToken}`
    return h
  }

  async function request<T>(path: string, opts: RequestInit = {}): Promise<T> {
    const res = await fetch(`${base}${path}`, {
      ...opts,
      headers: { ...headers(), ...(opts.headers || {}) },
    })
    if (res.status === 401 && auth.refreshToken) {
      await auth.refresh()
      const res2 = await fetch(`${base}${path}`, {
        ...opts,
        headers: { ...headers(), ...(opts.headers || {}) },
      })
      if (!res2.ok) throw await errorFrom(res2)
      return res2.json()
    }
    if (!res.ok) throw await errorFrom(res)
    return res.json()
  }

  async function errorFrom(res: Response) {
    try { return await res.json() } catch { return { message: res.statusText, status: res.status } }
  }

  return {
    get: <T>(p: string) => request<T>(p),
    post: <T>(p: string, body?: any) => request<T>(p, { method: 'POST', body: JSON.stringify(body) }),
    put: <T>(p: string, body?: any) => request<T>(p, { method: 'PUT', body: JSON.stringify(body) }),
    del: <T>(p: string) => request<T>(p, { method: 'DELETE' }),
  }
}