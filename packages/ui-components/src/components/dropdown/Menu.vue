<template>
  <div class="ui-menu" ref="wrapper" :class="{ 'is-open': open }">
    <slot />
  </div>
</template>

<script setup lang="ts">
/**
 * UiMenu com v-model:open
 * Uso: <Menu v-model:open="isOpen">... </Menu>
 */
const model = defineModel<boolean>('open', { default: false })  // <- Vue 3.4+
const open = model                                              // alias

const wrapper = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)

function toggle()   { open.value = !open.value }
function close()    { open.value = false }
function openMenu() { open.value = true }

provide('menuState', { open, toggle, close, openMenu, wrapper, panelRef })

function onDocClick(e: MouseEvent) {
  if (!open.value) return
  const t = e.target as Node
  const w = wrapper.value
  const p = panelRef.value
  if (!w) return
  // clique dentro do wrapper OU dentro do painel -> ignora
  if (w.contains(t) || (p && p.contains(t))) return
  close()
}

// capture = true ajuda em algumas ordens de bubbling
onMounted(() => document.addEventListener('click', onDocClick, true))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick, true))

onMounted(() => console.log('[UiMenu] mounted; open=', open.value))
</script>

<style scoped>

</style>
