<template>
  <!-- Top Right -->
  <teleport to="body">
    <TransitionGroup name="stack-tr" tag="div" class="toast-stack top-right" v-if="stacks['top-right']?.length">
      <Toast
        v-for="t in stacks['top-right']"
        :key="t.id"
        v-bind="t"
        position="top-right"
        @close="remove(t.id)"
      />
    </TransitionGroup>
  </teleport>

  <!-- Top Left -->
  <teleport to="body">
    <TransitionGroup name="stack-tl" tag="div" class="toast-stack top-left" v-if="stacks['top-left']?.length">
      <Toast v-for="t in stacks['top-left']" :key="t.id" v-bind="t" position="top-left" @close="remove(t.id)" />
    </TransitionGroup>
  </teleport>

  <!-- Top Center -->
  <teleport to="body">
    <TransitionGroup name="stack-tc" tag="div" class="toast-stack top-center" v-if="stacks['top-center']?.length">
      <Toast v-for="t in stacks['top-center']" :key="t.id" v-bind="t" position="top-center" @close="remove(t.id)" />
    </TransitionGroup>
  </teleport>

  <!-- Bottom Right -->
  <teleport to="body">
    <TransitionGroup name="stack-br" tag="div" class="toast-stack bottom-right" v-if="stacks['bottom-right']?.length">
      <Toast v-for="t in stacks['bottom-right']" :key="t.id" v-bind="t" position="bottom-right" @close="remove(t.id)" />
    </TransitionGroup>
  </teleport>

  <!-- Bottom Left -->
  <teleport to="body">
    <TransitionGroup name="stack-bl" tag="div" class="toast-stack bottom-left" v-if="stacks['bottom-left']?.length">
      <Toast v-for="t in stacks['bottom-left']" :key="t.id" v-bind="t" position="bottom-left" @close="remove(t.id)" />
    </TransitionGroup>
  </teleport>

  <!-- Bottom Center -->
  <teleport to="body">
    <TransitionGroup name="stack-bc" tag="div" class="toast-stack bottom-center" v-if="stacks['bottom-center']?.length">
      <Toast v-for="t in stacks['bottom-center']" :key="t.id" v-bind="t" position="bottom-center" @close="remove(t.id)" />
    </TransitionGroup>
  </teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Toast from './Toast.vue'
import { toastStore, remove } from '../../plugins/toast'

const stacks = computed(() => toastStore.stacks)
</script>

<style scoped lang="scss">
.toast-stack {
  position: fixed;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: .5rem;
  pointer-events: none;
}
.toast-stack > * { pointer-events: auto; }

/* Posicionamento */
.top-right    { top: 16px; right: 16px; align-items: flex-end; }
.top-left     { top: 16px; left: 16px;  align-items: flex-start; }
.top-center   { top: 16px; left: 50%; transform: translateX(-50%); align-items: center; }
.bottom-right { bottom: 16px; right: 16px; align-items: flex-end; }
.bottom-left  { bottom: 16px; left: 16px;  align-items: flex-start; }
.bottom-center{ bottom: 16px; left: 50%; transform: translateX(-50%); align-items: center; }

/* Transições por direção */
.stack-tr-enter-from, .stack-br-enter-from { opacity: 0; transform: translateX(12px); }
.stack-tr-leave-to,   .stack-br-leave-to   { opacity: 0; transform: translateX(12px); }
.stack-tl-enter-from, .stack-bl-enter-from { opacity: 0; transform: translateX(-12px); }
.stack-tl-leave-to,   .stack-bl-leave-to   { opacity: 0; transform: translateX(-12px); }
.stack-tc-enter-from                          { opacity: 0; transform: translateY(-12px); }
.stack-tc-leave-to                            { opacity: 0; transform: translateY(-12px); }
.stack-bc-enter-from                          { opacity: 0; transform: translateY(12px); }
.stack-bc-leave-to                            { opacity: 0; transform: translateY(12px); }

.stack-tr-enter-active, .stack-tr-leave-active,
.stack-br-enter-active, .stack-br-leave-active,
.stack-tl-enter-active, .stack-tl-leave-active,
.stack-bl-enter-active, .stack-bl-leave-active,
.stack-tc-enter-active, .stack-tc-leave-active,
.stack-bc-enter-active, .stack-bc-leave-active {
  transition: transform .18s ease, opacity .18s ease;
}
.stack-tr-move, .stack-br-move,
.stack-tl-move, .stack-bl-move,
.stack-tc-move, .stack-bc-move {
  transition: transform .18s ease;
}

/* Respeita preferência do usuário */
@media (prefers-reduced-motion: reduce) {
  .stack-tr-enter-active, .stack-tr-leave-active,
  .stack-br-enter-active, .stack-br-leave-active,
  .stack-tl-enter-active, .stack-tl-leave-active,
  .stack-bl-enter-active, .stack-bl-leave-active,
  .stack-tc-enter-active, .stack-tc-leave-active,
  .stack-bc-enter-active, .stack-bc-leave-active,
  .stack-tr-move, .stack-br-move,
  .stack-tl-move, .stack-bl-move,
  .stack-tc-move, .stack-bc-move {
    transition: none !important;
  }
}
</style>
