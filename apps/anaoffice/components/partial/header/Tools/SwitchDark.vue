<template>
  <span class="h-icon">
    <div @click="setDarkMode(!isDark)">
      <Icons icon="heroicons-outline:sun" v-if="isDark"/>
      <Icons icon="heroicons-outline:moon" v-else/>
    </div>
  </span>
</template>

<script setup lang="ts">
    import useDarkMode from '@/composables/useDarkMode'
    // unplugin-icons auto-importa quando nomeia Icon{Pack}{Name}
    const [isDark, setDarkMode] = useDarkMode()
</script>