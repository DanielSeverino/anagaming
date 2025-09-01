import { defineStore } from 'pinia'

type Role = 'admin' | 'read' | 'write' | 'approve'

type User = {
  id: string
  name: string
  email: string
  roles: Role[]
  createdAt: string
}

type LoginResponse = {
  tokenType: 'Bearer'
  accessToken: string
  expiresIn: string // ex: "15m"
  user: User
}

type LoginResponse2FA =
  | { twoFactorRequired: true; challengeId: string; devOtp?: string }
  | LoginResponse

function parseExpiresIn(ex: string) {
  const m = ex.match(/^(\d+)(ms|s|m|h|d)$/i)
  if (!m) return 10 * 60 * 1000
  const v = Number(m[1]); const u = m[2].toLowerCase()
  switch (u) {
    case 'ms': return v
    case 's': return v * 1000
    case 'm': return v * 60_000
    case 'h': return v * 3_600_000
    case 'd': return v * 86_400_000
    default: return 10 * 60 * 1000
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    accessToken: '' as string,
    refreshToken: '' as string,
    needs2FA: false as boolean,
    refreshing: false as boolean,
    attemptedRefresh: false as boolean,
    refreshTimer: null as ReturnType<typeof setTimeout> | null,
    pendingChallengeId: '' as string
  }),
  getters: {
    isAuthenticated: (s) => !!s.accessToken && !!s.user,
    hasRole: (s) => (r: Role) => !!s.me?.roles?.includes(r),
  },
  actions: {
    setSession(payload: LoginResponse) {
      //this.accessToken = localStorage.getItem('accessToken') || ''
      this.accessToken = payload.accessToken
      this.refreshToken = localStorage.getItem('refreshToken') || ''
      this.user = payload.user
      this.user.profilePicture = "https://lh3.googleusercontent.com/ogw/AF2bZygo2Apa381P3tTenUZOxAW69ABb2cPZhU2dW2p28lLFOUQ=s32-c-mo"

      // agenda auto-refresh: um “buffer” de 60s antes de expirar
      const ttlMs = parseExpiresIn(payload.expiresIn)
      const when = Math.max(ttlMs - 60_000, 30_000)
      if (this.refreshTimer) clearTimeout(this.refreshTimer)
      this.refreshTimer = setTimeout(() => this.refresh(), when)
    },

    async verify2FA(code: string) {
      const baseURL = useRuntimeConfig().public.apiBase
      const res = await $fetch<LoginResponse>('/auth/2fa/verify', {
        method: 'POST',
        baseURL,
        credentials: 'include',
        body: { challengeId: this.pendingChallengeId, code }
      })
      this.pendingChallengeId = ''
      this.setSession(res)
    },

     async resend2FA() {
      const baseURL = useRuntimeConfig().public.apiBase
      return $fetch<{ ok: true; devOtp?: string }>('/auth/2fa/resend', {
        method: 'POST',
        baseURL,
        credentials: 'include',
        body: { challengeId: this.pendingChallengeId }
      })
    },

    async login(email: string, password: string) {
      const config = useRuntimeConfig()
      const baseURL = config.public.apiBase
      // precisa enviar credenciais para setar cookie HttpOnly do refresh
      const res = await $fetch<LoginResponse2FA>('/auth/login', {
        method: 'POST',
        baseURL,
        credentials: 'include',
        body: { email, password }
      })

      if ('twoFactorRequired' in res && res.twoFactorRequired) {
        this.pendingChallengeId = res.challengeId
        // Em DEV, se quiser, 
        console.log(res.devOtp)
        return '2fa'
      }
      this.setSession(res)
      return 'ok'
   },

    async refresh() {
      if (this.refreshing) return
      this.refreshing = true
      try {
        const config = useRuntimeConfig()
        const baseURL = config.public.apiBase
        const res = await $fetch<LoginResponse>('/auth/refresh', {
          method: 'POST',
          baseURL,
          credentials: 'include'
        })
        this.setSession(res)
      } catch (err) {
        // refresh falhou → derruba sessão
        //this.logout(false)
      } finally {
        this.refreshing = false
        this.attemptedRefresh = true
      }
    },

    async ensureSession() {
      if (this.isAuthenticated) return true
      if (!this.attemptedRefresh) {
        try { await this.refresh() } catch {}
      }
      return this.isAuthenticated
    },

    async logout(callApi = true) {
      try {
        if (callApi) {
          const config = useRuntimeConfig()
          await $fetch('/auth/logout', {
            method: 'POST',
            baseURL: config.public.apiBase,
            credentials: 'include'
          })
        }
      } finally {
        this.user = null
        this.accessToken = ''
        if (this.refreshTimer) clearTimeout(this.refreshTimer)
        this.refreshTimer = null
      }
    }
  }
})