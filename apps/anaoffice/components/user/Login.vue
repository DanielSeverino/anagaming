<template>
  
  <div class="auth-form">
    <form @submit.prevent="handleSubmit">
      <Input
        v-model="form.email"
        label="E-mail"
        name="email"
        placeholder="Digite seu e-mail"
      />

      <Input
        v-model="form.password"
        :type="showPassword ? 'text' : 'password'"
        label="Senha"
        name="password"
        placeholder="Digite sua senha"
        :eye-icon="showPassword ? 'heroicons-outline:eye' : 'heroicons-outline:eye-off'"
        @toggle-password="togglePassword"
      />

       <div class="auth-footer">
        <Button :disabled="pending">
          <span v-if="pending">Entrando...</span>
          <span v-else>ENTRAR</span>
        </Button>
      </div>

      <SocialLogin @google-login="signInGoogle" />
    </form>

    <slot />
  </div>
</template>

<script setup>
  import { useAuthStore } from '~/stores/auth' // ajuste o path se precisar
  
  const toast = useToast()
  const router = useRouter()
  const route = useRoute()
  const auth = useAuthStore()

  const form = reactive({ email: '', password: '' })
  const showPassword = ref(false)
  const pending = ref(false)

  function togglePassword() {
    showPassword.value = !showPassword.value
  }

  async function handleSubmit() {
    if (!form.email || !form.password) {
      toast.info('Informe e-mail e senha.')
      return
    }
    pending.value = true

    try 
    {
      const result = await auth.login(form.email.trim(), form.password)
      await nextTick()

      if (result === '2fa') {
        // manda para 2FA mantendo redirect original
        const q = route.query.redirect
        const redirect = Array.isArray(q) ? q[0] : q
        const to = typeof redirect === 'string' && redirect.trim() ? redirect : '/app'
        return navigateTo({ path: '/user/twofa', query: { redirect: to } }, { replace: true })
      }

      // redireciona para destino solicitado ou app
      const q = route.query.redirect
      const redirect = Array.isArray(q) ? q[0] : q
      const to = typeof redirect === 'string' && redirect.trim() ? redirect : '/app'
      router.push(to)
      //await navigateTo(to, { replace: true })
    } catch {
      // mensagens genéricas para segurança
      toast.error('E-mail ou senha inválidos.');
    } 
    finally {
        pending.value = false
    }
};

// placeholder (futuro SSO)
function signInGoogle() {
  // implementar OAuth posteriormente
}
</script>

<style lang="scss">
@use '@/assets/styles/app-variables'    as av;
@use '@/assets/styles/app-mixins'    as mx;
@use 'sass:color';

@layer components {
  .auth-form
  {
    width: 100%;
    position: relative;
    margin-bottom: 24px;
  }

  .auth-form-control
  {
    width: 100%;
    height: 48px;
    position: relative;
    margin-bottom: 20px;
    border-radius: 3px;
    overflow: hidden;
    background: rgba(102, 110,122 , 0.08);
  }

  .auth-form .auth-form-control:hover:not(.is-disabled) {
    background:rgba(0, 176, 230, 0.1) radial-gradient(circle, transparent 1%, rgba(0, 176, 230, 0.1) 1%) center/15000%;
  }

  .auth-form .auth-form-control:before {
    content: "";
    position: absolute;
    bottom: 0;
    height: .13333rem;
    width: 0;
    left: 50%;
    background: av.$primary-color;
    transition: all .4s ease-in-out;
    z-index: 1;
  }

  .auth-form .auth-form-control.is-focused {
    background-color: rgba(102, 110, 122, 0.1);
  }

  .auth-form .auth-form-control.is-focused:before {
    width: 100%;
    transform: translateX(-50%);
    background: var(--primary-color)
  }

  input[type=text]:focus,input[type=number]:focus,input[type=password]:focus,textarea:focus {
    border-bottom: none;
  }

  .auth-form .auth-form-control.has-value label,
  .auth-form .auth-form-control.is-focused label {
    transform: translateY(0) !important;
    top: 4px;
    transform: translateY(0);
    color: av.$primary-color;
  }

  .auth-form-control input{
      background: #f9f9f9;
  }
  .auth-form-control.has-value input,
  .auth-form-control.is-focused input
  {
    background: #fef0e4;
    background: color.scale(av.$primary-color, $lightness: 95%);
    font-size: 14px;
  }
  .auth-form-control input
  {
    width: 100%;
    height: 48px;
    position: relative;
    margin: 0;
    padding: 18px 12px 0;
    font-family: inherit;
    font-size: .875rem;
    font-weight: 400;
    color: #40444D;
    border: none;
    box-shadow: none;
    cursor: pointer;
    border-bottom: 1px solid var(--primary-color);
  }

  .auth-form-control input[type=password]:not(:placeholder-shown) {
    font-family: "pass", Helvetica, Arial, sans-serif;
    font-size: 1.5rem;
  }

  @media (min-width: 1024px) {
    .auth-form{
      max-width: 24rem;
    }
  
    .auth-form-control
    {
      height: 48px;
    }
  }
}
</style>