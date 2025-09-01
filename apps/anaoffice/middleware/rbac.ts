import { usePermissions } from '@/composables/usePermissions'
import { useAuthStore } from '@/stores/auth'

export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()
  const { can } = usePermissions()

  // Apenas processa RBAC se a página pedir auth (boa prática)
  const requiresAuth = Boolean(to.meta.requiresAuth)
  if (!requiresAuth) return

  // Se admin, passa em tudo
  if (auth.user?.role === 'admin') return

  // Aceita requiredRole string ou array
  const required = to.meta.requiredRole as
    | 'admin' | 'read' | 'write' | 'approve'
    | Array<'admin' | 'read' | 'write' | 'approve'>
    | undefined

  if (!required) return

  // Se for array, passa se qualquer um for permitido
  const ok = Array.isArray(required)
    ? required.some(r => can(r))
    : can(required)

  if (!ok) {
    // Evita loop: redirecione para uma rota que NÃO exija role específica
    return navigateTo('/403', { replace: true }) 
  }
})
