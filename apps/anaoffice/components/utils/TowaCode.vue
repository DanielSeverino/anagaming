<template>
  <div class="towa" role="group" aria-label="Código de verificação">
      <div class="towa__inputs" @click="focusFirstEmpty()">
      <input
        v-for="(char, idx) in cells"
        :key="idx"
        ref="inputs"
        class="towa__cell"
        type="text"
        inputmode="numeric"
        autocomplete="one-time-code"
        pattern="[0-9]*"
        :aria-label="`Dígito ${idx + 1} de ${length}`"
        :maxlength="1"
        :value="displayValue(idx)"
        :disabled="disabled"
        :readonly="readonly"
        @input="onInput($event as InputEvent, idx)"
        @keydown="onKeydown($event as KeyboardEvent, idx)"
        @paste="onPaste($event as ClipboardEvent)"
      />
    </div>

    <div class="towa__actions">
      <Button
        class="towa__btn towa__btn--primary"
        type="button"
        :disabled="!isComplete || disabled || loading"
        @click="emitConfirm"
      >
        <span v-if="loading" class="towa__spinner" aria-hidden="true"></span>
        <span v-else>Confirmar</span>
      </Button>

      <button
        class="towa__btn towa__btn--ghost"
        type="button"
        :disabled="resendDisabled || disabled || loading"
        @click="$emit('resend')"
      >
        <Icons icon="heroicons-outline:qrcode" class="towa__btn-icon" aria-hidden="true" />
        <span>
          <template v-if="resendCountdown && resendCountdown > 0">
            Reenviar ({{ resendCountdown }}s)
          </template>
          <template v-else>Reenviar</template>
        </span>
      </button>
    </div>

    <p v-if="error" class="towa__error" role="alert">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch, type Ref } from 'vue'

type MaskMode = 'none' | 'dot' | 'asterisk'

const props = withDefaults(defineProps<{
  modelValue?: string
  length?: number
  autofocus?: boolean
  disabled?: boolean
  readonly?: boolean
  loading?: boolean
  error?: string | null
  hint?: string | null
  mask?: MaskMode
  resendDisabled?: boolean
  resendCountdown?: number | null
}>(), {
  modelValue: '',
  length: 6,
  autofocus: true,
  disabled: false,
  readonly: false,
  loading: false,
  error: null,
  hint: null,
  mask: 'none',
  resendDisabled: false,
  resendCountdown: null
})

const emit = defineEmits<{
  (e: 'update:modelValue', v: string): void
  (e: 'filled', v: string): void
  (e: 'confirm', v: string): void
  (e: 'resend'): void
}>()

const inputs = ref<HTMLInputElement[]>([]) as Ref<HTMLInputElement[]>

const cells = computed(() => Array.from({ length: props.length }))
const valueArr = computed(() => (props.modelValue || '').padEnd(props.length, ' ').slice(0, props.length).split(''))
const isComplete = computed(() => (props.modelValue || '').length === props.length && /^[0-9]+$/.test(props.modelValue!))

function normalizeDigits(s: string) {
  return (s || '').replace(/\D+/g, '').slice(0, props.length)
}

function setCharAt(idx: number, ch: string) {
  const arr = [...valueArr.value]
  arr[idx] = ch
  const joined = arr.join('').replace(/\s/g, '')
  emit('update:modelValue', joined)
}

function focusCell(idx: number) {
  const el = inputs.value[idx]
  if (el) el.focus()
}

function focusFirstEmpty() {
  const firstEmpty = valueArr.value.findIndex(c => c.trim() === '')
  focusCell(firstEmpty >= 0 ? firstEmpty : props.length - 1)
}

function onInput(e: InputEvent, idx: number) {
  const target = e.target as HTMLInputElement
  let v = target.value.replace(/\D+/g, '')
  if (!v) {
    setCharAt(idx, ' ')
    return
  }

  // Suporta colagem de múltiplos dígitos no próprio @input
  if (v.length > 1) {
    const base = [...valueArr.value]
    let i = idx
    for (const d of v) {
      if (i >= props.length) break
      base[i++] = d
    }
    const joined = base.join('').replace(/\s/g, '')
    emit('update:modelValue', joined)
    nextTick(() => focusCell(Math.min(idx + v.length, props.length - 1)))
  } else {
    setCharAt(idx, v)
    nextTick(() => focusCell(Math.min(idx + 1, props.length - 1)))
  }
}

function onKeydown(e: KeyboardEvent, idx: number) {
  const key = e.key
  if (key === 'Backspace') {
    e.preventDefault()
    if (valueArr.value[idx].trim() === '') {
      // volta e apaga anterior
      const prev = Math.max(0, idx - 1)
      setCharAt(prev, ' ')
      nextTick(() => focusCell(prev))
    } else {
      setCharAt(idx, ' ')
      nextTick(() => focusCell(idx))
    }
    return
  }

  if (key === 'ArrowLeft') {
    e.preventDefault()
    focusCell(Math.max(0, idx - 1))
    return
  }
  if (key === 'ArrowRight') {
    e.preventDefault()
    focusCell(Math.min(props.length - 1, idx + 1))
    return
  }

  if (key.length === 1 && /\d/.test(key)) {
    // substitui o conteúdo pela tecla pressionada
    e.preventDefault()
    setCharAt(idx, key)
    nextTick(() => focusCell(Math.min(props.length - 1, idx + 1)))
    return
  }

  // Bloqueia caracteres não numéricos
  if (key.length === 1 && !/\d/.test(key)) {
    e.preventDefault()
  }
}

function onPaste(e: ClipboardEvent) {
  const text = e.clipboardData?.getData('text') || ''
  const digits = normalizeDigits(text)
  if (!digits) return
  e.preventDefault()
  emit('update:modelValue', digits)
  nextTick(() => focusCell(Math.min(digits.length, props.length) - 1))
}

function emitConfirm() {
  if (isComplete.value) emit('confirm', props.modelValue!)
}

function displayValue(idx: number) {
  const ch = valueArr.value[idx]
  if (!ch || ch === ' ') return ''
  if (props.mask === 'dot') return '•'
  if (props.mask === 'asterisk') return '*'
  return ch
}

// Expose helpers
function clear() {
  emit('update:modelValue', '')
  nextTick(() => focusCell(0))
}
function focus() {
  focusFirstEmpty()
}

defineExpose({ clear, focus })

watch(isComplete, (done) => {
  if (done) emit('filled', props.modelValue!)
})

onMounted(() => {
  if (props.autofocus && !props.disabled && !props.readonly) {
    nextTick(focusFirstEmpty)
  }
})
</script>

<style scoped lang="scss">
@use '@/assets/styles/app-variables'    as av;
@use '@/assets/styles/app-mixins'    as mx;
@use 'sass:color';

.towa {
  --tw-primary: var(--primary-color);
  --tw-primary-press: #4338ca;

  display: grid;
  gap: 2.25rem;
  
}




.towa__inputs {
  display: grid;
  grid-template-columns: repeat(6, minmax(44px, 1fr));
  gap: .5rem;
}
.towa__cell {
  height: 56px;
  text-align: center;
  font-size: 2.375rem;
  font-weight: 700;
  color: #40444D;
  border:0;
  border-bottom: 1px solid var(--primary-color);
  background: #f9f9f9;
  border-radius: .35rem;
  outline: none;
  transition: transform .08s ease, box-shadow .08s ease, border-color .08s ease, background .08s ease;
}
.towa__cell:focus {
  border-color: var(--tw-primary);
  background-color: rgba(102, 110, 122, 0.1);
}
.towa__cell:disabled {
  opacity: .6;
  cursor: not-allowed;
}

.towa__actions {
  display: flex;
  gap: .75rem;
  flex-wrap: wrap;
}
.towa__btn {
  height: 44px;
  padding: 0 1rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  transition: transform .08s ease, background .12s ease, border-color .12s ease, opacity .12s ease;
}
.towa__btn:disabled {
  opacity: .6;
  cursor: not-allowed;
}
.towa__btn--primary:active:not(:disabled) { transform: translateY(1px); }
.towa__btn--primary:hover:not(:disabled) { background: var(--tw-primary-press); }
.towa__btn--ghost {
  background: av.$btn-bgcolor-other;
  color: av.$btn-color-other;
  border-color: rgba(255,255,255,.12);
}
.towa__btn--ghost:hover:not(:disabled) {
  background: color.scale(av.$btn-bgcolor-other, $lightness: -15%);
}
.towa__btn-icon {
  width: 18px;
  height: 18px;
}
.towa__spinner {
  width: 16px; height: 16px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,.6);
  border-top-color: transparent;
  display: inline-block;
  animation: towa-spin .9s linear infinite;
}
@keyframes towa-spin { to { transform: rotate(360deg); } }

.towa__error {
  color: av.$color-error;
  font-size: 1.2rem;
}

@media (min-width: 1024px) {
    .towa{
      max-width: 24rem;
    }
}
</style>
