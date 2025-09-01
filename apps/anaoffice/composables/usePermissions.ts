import { useAuthStore } from '@/stores/auth'

type Perm = 'read' | 'write' | 'approve' | 'admin'

// mapa de permissões por role do usuário
// ajuste conforme seu domínio real
const roleMatrix: Record<string, Perm[]> = {
  admin: ['admin', 'approve', 'write', 'read'],
  manager: ['approve', 'write', 'read'],
  editor: ['write', 'read'],
  user: ['read']
}

export function usePermissions() {
  const auth = useAuthStore()
  const role = auth.user?.role ?? 'user'

  function can(required: Perm) {
    if (role === 'admin') return true
    const allowed = roleMatrix[role] ?? []
    return allowed.includes(required)
  }

  return { can }
}
