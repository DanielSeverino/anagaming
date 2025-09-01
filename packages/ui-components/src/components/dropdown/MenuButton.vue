<template>
  <button type="button" class="ui-menu-button" @click.stop="onClick">
    <slot />
  </button>
</template>

<script setup lang="ts">
const state = inject<{ open: Ref<boolean>; toggle: () => void }>('menuState')!
function onClick() {
  state.toggle()
}
</script>

<style scoped>
.ui-menu-button { cursor: pointer; background: transparent; border: 0; }
</style>
