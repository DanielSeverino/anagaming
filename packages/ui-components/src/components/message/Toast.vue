<template>
  <div
    class="toast"
    :class="[`toast--${type}`, positionClass]"
    role="status"
    :aria-live="type === 'error' ? 'assertive' : 'polite'"
    @mouseenter="onPause"
    @mouseleave="onResume"
  >
    <div class="toast__badge" aria-hidden="true">
      <Icons v-if="icon" :icon="icon" class="toast__badge-icon" />
      <Icons v-else-if="type === 'success'"  icon="heroicons-solid:check-circle"      class="toast__badge-icon"  />
      <Icons v-else-if="type === 'error'"    icon="heroicons-solid:x-circle"          class="toast__badge-icon" />
      <Icons v-else-if="type === 'warning'"  icon="heroicons-solid:exclamation-triangle" class="toast__badge-icon" />
      <Icons v-else                          icon="heroicons-solid:information-circle"   class="toast__badge-icon" />
    </div>

    <div class="toast__content">
      <p class="toast__title" v-if="title">{{ title }}</p>
      <p class="toast__message" v-if="message">{{ message }}</p>
      <div class="toast__actions" v-if="actions?.length">
        <button
          v-for="(a, i) in actions"
          :key="i"
          class="toast__action"
          type="button"
          @click="a.onClick?.()"
        >
          <Icons v-if="a.icon" :icon="a.icon" class="toast__action-icon" />
          {{ a.label }}
        </button>
      </div>
    </div>

    <button class="toast__close" type="button" @click="$emit('close')">
      <Icons icon="heroicons-outline:x-circle" />
    </button>

    <div class="toast__bar" v-if="showProgress">
      <div class="toast__bar-inner" :style="{ width: barWidth + '%' }" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

type ToastType = 'success' | 'error' | 'info' | 'warning'
type Position =
  | 'top-right' | 'top-left' | 'top-center'
  | 'bottom-right' | 'bottom-left' | 'bottom-center'

const emit = defineEmits<{ (e: 'close'): void }>()

const props = withDefaults(defineProps<{
  id: string
  type?: ToastType
  title?: string
  message?: string
  duration?: number
  icon?: string | null
  actions?: Array<{ label: string; icon?: string; onClick?: () => void }>
  showProgress?: boolean
  position?: Position
}>(), {
  type: 'info',
  title: '',
  message: '',
  duration: 3000,
  icon: null,
  actions: () => [],
  showProgress: true,
  position: 'top-right'
})

const startAt = ref<number>(0)
const remaining = ref<number>(props.duration)
const finished = ref(false)       // 🆕 trava a barra em 0 quando terminar
let timer: number | null = null

// 🆕: loop reativo para atualizar a UI
const now = ref(performance.now())
let raf: number | null = null
const running = ref(false)

const progress = computed(() => {
  if (!props.duration) return 0
  const elapsed = Math.min(Date.now() - startAt.value, props.duration)
  return 100 - (elapsed / props.duration) * 100
})

function tick(t: number) {
  now.value = t                // <- torna reativo
  if (running.value) raf = requestAnimationFrame(tick)
}
function startTick() {
  stopTick()
  running.value = true
  raf = requestAnimationFrame(tick)
}
function stopTick() {
  running.value = false
  if (raf != null) cancelAnimationFrame(raf)
  raf = null
}

// ✅ largura baseada no tempo restante (inclui pausas)
const barWidth = computed(() => {
  // se finalizou ou não tem duração, mantém 0%
  if (finished.value || !props.duration || props.duration <= 0) 
  {
    emit('close');
    return 0
  }

  // força reatividade por frame
  void now.value

  const segElapsed = running.value ? (Date.now() - startAt.value) : 0
  const remainingLive = Math.max(0, remaining.value - segElapsed)
  return (remainingLive / props.duration) * 100
})

const positionClass = computed(() => `toast--pos-${props.position}`)

function startTimer() {
  if (props.duration <= 0) return
  finished.value = false                 // 🆕 reinicia estado visual
  stopTimer()
  startAt.value = Date.now()
  timer = window.setTimeout(() => emitClose(), remaining.value)
  startTick()
}

function stopTimer() {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  stopTick() // 🆕 para a animação da barra
}

function onPause() {
  if (props.duration <= 0) return
  // desconta o tempo já corrido neste segmento
  remaining.value -= Date.now() - startAt.value
  stopTimer() // pausa timer + barra
}

function onResume() {
  if (props.duration <= 0) return
  startTimer() // retoma timer + barra a partir de `remaining`
}

function emitClose() {
  // 🆕 garanta que a barra fique em 0% até sair
  finished.value = true
  remaining.value = 0
  stopTimer()
  // @ts-expect-error defineEmits typed acima
  emit('close')
}

function handleManualClose() {
  finished.value = true
  remaining.value = 0
  stopTimer()
  // @ts-expect-error defineEmits typed acima
  emit('close')
}

onMounted(() => {
  remaining.value = props.duration // 🆕 garante valor correto ao montar
  startTimer()
})
onBeforeUnmount(stopTimer)
</script>

<style scoped lang="scss">
.toast {
  /* Paleta clara */
  --tw-bg: #ffffff;
  --tw-fg: #0b1220;
  --tw-muted: #5b6472;

  /* Tons por tipo (usamos --tone nas bordas/ícone) */
  --success: #16a34a;
  --error:   #ef4444;
  --info:    #2563eb;
  --warning: #d97706;

  position: relative;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: .75rem;
  padding: .9rem 1rem;
  border-radius: .25rem;
  background: var(--tw-bg);
  color: var(--tw-fg);
  
  box-shadow:
    0 1px 2px rgba(16, 24, 40, 0.04),
    0 8px 24px rgba(16, 24, 40, 0.08);
  min-width: 280px;
  max-width: 460px;
}

/* Define a cor principal (--tone) por tipo */
.toast--success { --tone: var(--success); }
.toast--error   { --tone: var(--error);   }
.toast--info    { --tone: var(--info);    }
.toast--warning { --tone: var(--warning); }

/* Acento colorido: lado direito/esquerdo/embaixo conforme a posição */
.toast::after {
  content: "";
  position: absolute;
  border-radius: .75rem;
  background: var(--tone);
  opacity: .95;
}

/* Right stacks → borda à direita */
.toast--pos-top-right::after,
.toast--pos-bottom-right::after {
  top: 0; bottom: 0; left: 0; width: 4px;
  border-top-right-radius: 0; border-bottom-right-radius: 0;
  border-top-left-radius: .75rem; border-bottom-left-radius: .75rem;
  
}

/* Left stacks → borda à esquerda */
.toast--pos-top-left::after,
.toast--pos-bottom-left::after {
  top: 0; bottom: 0; left: 0; width: 4px;
  border-top-right-radius: 0; border-bottom-right-radius: 0;
  border-top-left-radius: .75rem; border-bottom-left-radius: .75rem;
}

/* Center stacks → borda embaixo */
.toast--pos-top-center::after,
.toast--pos-bottom-center::after {
  left: 8px; right: 8px; bottom: 6px; height: 3px;
  border-radius: 99px;
}

/* Badge do ícone (círculo suave com tom) */
.toast__badge {
  width: 36px; height: 36px;
  display: grid; place-items: center;
  border-radius: 9px;
  background: transparent;
}
.toast__badge-icon{
  color: color-mix(in oklab, var(--tone) 60%, black)
}

:deep(.toast__badge-icon) { 
  width: 32px; 
  height: 32px; 
  font-size: 32px; 
  line-height: 1;
}

/* Conteúdo */
.toast__title {
  font-weight: 700;
  line-height: 1.25;
  margin: 0;
}
.toast__message {
  margin: .125rem 0 0;
  font-size: 1.2rem;
  color: var(--tw-fg);
  opacity: .92;
  height: 90%;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center; 
}

/* Ações (botões secundários) */
.toast__actions {
  margin-top: .5rem;
  display: flex;
  flex-wrap: wrap;
  gap: .375rem;
}
.toast__action {
  height: 30px;
  padding: 0 .6rem;
  border-radius: .5rem;
  border: 1px solid #e6ebf2;
  background: #ffffff;
  color: var(--tw-fg);
  font-weight: 600;
}
.toast__action:hover {
  background: #f9fafb;
}
.toast__action-icon { width: 16px; height: 16px; margin-right: .25rem; }

/* Botão fechar */
.toast__close {
  background: transparent;
  border: none;
  color: #6699aa;
  align-self: start;
}
.toast__close :deep(svg) { 
  position:absolute;
  top:2px;
  width: 18px; height: 18px; }

/* Barra de progresso */
.toast__bar {
  position: absolute;
  left: 5px; right: 10px; bottom: 0px;
  height: 3px;
  border-radius: 3px;
  background: #eef2f7;    
  overflow: hidden;
}
.toast__bar-inner {
  height: 100%;
  transition: width .1s linear;
  background: color-mix(in oklab, var(--tw-muted) 75%, white);
}

/* Posições (classe já existe via prop, deixo como ganchos) */
.toast--pos-top-right    {}
.toast--pos-top-left     {}
.toast--pos-top-center   {}
.toast--pos-bottom-right {}
.toast--pos-bottom-left  {}
.toast--pos-bottom-center{}
</style>