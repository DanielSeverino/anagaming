<script setup lang="ts">
    const auth = useAuthStore()
    const form = reactive({ name: '', email: '', password: '' })
    async function submit() {
        await auth.register(form)
        navigateTo('/app')
    }
</script>

<template>
  <div class="p-8 max-w-sm mx-auto">
    <Card>
      <h2>Criar conta</h2>
      <FormField label="Nome"><InputText v-model="form.name" /></FormField>
      <FormField label="E-mail"><InputText v-model="form.email" type="email" /></FormField>
      <FormField label="Senha"><InputText v-model="form.password" type="password" /></FormField>
      <JButton variant="primary" @click="submit">Cadastrar</JButton>
    </Card>
  </div>
</template>