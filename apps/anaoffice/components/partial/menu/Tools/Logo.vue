<template>
  <div id="logo-sq">
    <NuxtLink to="/app">
      <NuxtImg
        v-if="width >= breakpoints.lg"
        width="100"
        src="/images/ana_gaming_logo.svg"
        alt="logo"
      />
      <NuxtImg
        v-else
        width="75"
        src="/images/ana_gaming_logo_trasnparente.svg"
        alt="logo compacto"
      />
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
import useWidth from '@/composables/useWidth'
const { width, breakpoints } = useWidth()
</script>
