<template>
  <div
    class="ui-menu-item"
    role="menuitem"
    tabindex="0"
    @click="select"
    @keydown.enter.prevent="select"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ (e: 'select'): void }>()
const state = inject<{ close: () => void }>('menuState')!
function select() { emit('select'); state.close() }
</script>


