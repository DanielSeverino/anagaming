export default defineNuxtPlugin((nuxtApp) => {
  const auth = useAuthStore()

  const api = $fetch.create({
    onRequest({ options }) {
      // injeta Authorization em TODAS as requisições (quando houver token)
      if (auth.accessToken) {
        options.headers = {
          ...(options.headers || {}),
          Authorization: `Bearer ${auth.accessToken}`
        }
      }
    },
    async onResponseError({ request, response, options }) {
      // se 401, tenta 1x refresh e reexecuta a chamada
      if (response.status === 401 && !auth.refreshing) {
        try {
          await auth.refresh()
          // retry com novo token
          return await $fetch.raw(request as any, options)
        } catch (_) {
          // refresh falhou → derruba sessão e deixa a tela decidir
          await auth.logout(false)
        }
      }
      throw response
    }
  })

  // expõe como $api caso queira usar diretamente
  return {
    provide: { api }
  }
})
