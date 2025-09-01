<template>
  <section id="home">
    <!-- seu conteúdo -->
  </section>
</template>

<script setup lang="ts">
  definePageMeta({
    middleware: ['rbac'], 
    requiresAuth: true,
    requiredRole: ['read', 'write','admin','approve'],
    layout: 'app',
    title: 'Visão geral'
  })

  const { setTitle } = useTitle()
  onMounted(() => setTitle('Visão geral'))

</script>