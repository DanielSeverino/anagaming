<script setup lang="ts">
  import LoginBox from '@/components/user/Login.vue';
  import '@/assets/styles/auth.scss'
  
  definePageMeta({ middleware: ['guest'] })

</script>

<template>
  <div className="h-icon-left">
    <Icons icon="heroicons-outline:lock-closed" />
    <p>Ambiente Seguro</p>
  </div>
  <h1>Área interna</h1>
  <div className="auth-place">
    <LoginBox></LoginBox>
  </div>
</template>

