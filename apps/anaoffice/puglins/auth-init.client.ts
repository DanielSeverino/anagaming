export default defineNuxtPlugin(async () => {
  const auth = useAuthStore()
  const route = useRoute()

  // já tem sessão? nada a fazer
  if (auth.isAuthenticated) return

  // tenta recuperar sessão pelo refresh cookie (se não estiver na rota de login)
  if (route.path !== '/user/login') {
    try {
      await auth.refresh() // chama /auth/refresh (credentials: 'include' na store)
    } catch {
      // sem sessão, segue para o guard decidir
    }
  }
})