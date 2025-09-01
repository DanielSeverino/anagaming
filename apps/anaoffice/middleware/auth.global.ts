// /middleware/auth.global.ts
import { useAuthStore } from '@/stores/auth'

export default defineNuxtRouteMiddleware(async (to) => {
  const loginPath = '/login'
  const publicRoutes = new Set<string>([loginPath, '/register', '/forgot', '/twofa'])

  // Opcional: exigir auth por prefixo (/app/**). Deixe true se quiser essa regra junto com meta.
  const ENFORCE_PREFIX_APP = true

  // Normalizações simples
  const path = to.path.replace(/\/+$/, '') || '/'
  const isLogin = path === loginPath
  const isPublic = publicRoutes.has(path)

  // Regras via meta
  const requiresAuthByMeta = Boolean(to.meta.requiresAuth)

  // Regras via prefixo
  const requiresAuthByPrefix = ENFORCE_PREFIX_APP && path.startsWith('/app')

  // A rota exigirá auth se meta OU prefixo pedirem
  const requiresAuth = requiresAuthByMeta || requiresAuthByPrefix

  // Rotas públicas → segue
  if (isPublic) return

  const auth = useAuthStore()

  // Se já logado e tentou ir ao login, manda pra área logada (respeita redirect)
  if (auth.isAuthenticated && isLogin) {
    const q = to.query.redirect
    const redirect = Array.isArray(q) ? q[0] : q
    const dest = typeof redirect === 'string' && redirect.trim() ? redirect : '/app'
    if (dest !== loginPath) {
      return navigateTo(dest, { replace: true })
    }
    return navigateTo('/app', { replace: true })
  }

  // SSR: não dá para garantir refresh de cookie HttpOnly; não redirecione aqui.
  if (process.server) return

  // Garante sessão no client (token válido/refresh silencioso etc.)
  // Retorna true/false conforme sua implementação do store
  const ok = await auth.ensureSession()

  // Se a rota exige auth e não está autenticado ou sessão falhou → login
  if (requiresAuth && (!auth.isAuthenticated || !ok)) {
    // evita loop se já está tentando acessar o login
    if (!isLogin) {
      return navigateTo(
        { path: loginPath, query: { redirect: to.fullPath } },
        { replace: true }
      )
    }
    return
  }

})
