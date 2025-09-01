<script setup lang="ts">
  import { ref } from 'vue'
  import TowaCode from '@/components/utils/TowaCode.vue';
  import '@/assets/styles/auth.scss'

  const toast = useToast()
  const auth = useAuthStore()
  const route = useRoute()

  const code = ref('')
  const loading = ref(false)
  const error = ref<string | null>(null)
  const countdown = ref(0)
  let t: any = null

async function onConfirm() {
  loading.value = true
  error.value = null
  try {
    await auth.verify2FA(code.value)
    const q = route.query.redirect
    const to = typeof q === 'string' && q ? q : Array.isArray(q) ? q[0] : '/app'
    await navigateTo(to as string, { replace: true })
  } catch {
    toast.error('Código incorreto ou expirado.')
  } finally {
    loading.value = false
  }
}

function onResend() {
  // chame sua API de reenvio e inicie o contador
  countdown.value = 30
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) clearInterval(timer)
  }, 1000)
}
</script>

<template>
  <h1>Código de verificação</h1>
  <div className="h-icon-left">
    <Icons icon="heroicons-outline:lock-closed" />
    <p>Digite o código de 6 dígitos enviado ao seu e-mail.</p>
  </div>
  <TowaCode
    v-model="code"
    :loading="loading"
    :error="error"
    :resend-countdown="countdown"
    hint="Digite o código de 6 dígitos enviado ao seu e-mail"
    @confirm="onConfirm"
    @resend="onResend"
  >
    <template #title>Confirme sua identidade</template>
  </TowaCode>
</template>