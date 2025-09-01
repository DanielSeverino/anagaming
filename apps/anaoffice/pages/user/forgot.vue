<script setup lang="ts">
const auth = useAuthStore()
const email = ref('')
const sent = ref(false)
async function submit() { await auth.forgot(email.value); sent.value = true }
</script>

<template>
  <div class="p-8 max-w-sm mx-auto">
    <Card>
      <h2>Recuperar senha</h2>
      <p v-if="sent">Enviamos instruções para seu e-mail.</p>
      <div v-else>
        <FormField label="E-mail"><InputText v-model="email" type="email" /></FormField>
        <JButton variant="primary" @click="submit">Enviar</JButton>
      </div>
    </Card>
  </div>
</template>