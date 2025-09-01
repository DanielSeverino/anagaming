<template>
  <div
    v-show="state.open"
    ref="panel"
    class="ui-menu-items"
    role="menu"
    aria-hidden="false"
    @click.stop
    @keydown.esc.prevent.stop="state.close()"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
const state = inject<{
  open: Ref<boolean>
  close: () => void
  panelRef?: Ref<HTMLElement | null>
}>('menuState')!

const panel = ref<HTMLElement | null>(null)

onMounted(() => {
  if (state.panelRef) state.panelRef.value = panel.value!
  panel.value?.setAttribute('tabindex', '-1') // foco acessível opcional
})
</script>

<style scoped>
.ui-menu-items {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  min-width: 180px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 2px;
  padding: 4px;
  box-shadow: 0 8px 24px rgba(0,0,0,.08);
  z-index: 1000;
  /* animação simples se quiser com v-show */
  transition: opacity .12s ease, transform .12s ease;
}
.ui-menu:not(.is-open) .ui-menu-items {
  opacity: 0; transform: scale(.96); pointer-events: none;
}
</style>
