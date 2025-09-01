<template>
  <button
    :disabled="disabled"
    type="submit">
    <slot />
  </button>
</template>

<script setup>
  defineProps({
    disabled: Boolean
  });
</script>
