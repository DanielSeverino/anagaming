<template>
  <Transition
    :appear="appear"
    @before-enter="beforeEnter"
    @enter="enter"
    @after-enter="afterEnter"
    @before-leave="beforeLeave"
    @leave="leave"
    @after-leave="afterLeave"
  >
    <slot />
  </Transition>
</template>

<script setup lang="ts">
type Dur = number | { enter?: number; leave?: number }

const props = withDefaults(defineProps<{
  appear?: boolean
  enter?: string
  enterFrom?: string
  enterTo?: string
  leave?: string
  leaveFrom?: string
  leaveTo?: string
  duration?: Dur        // opcional: força duração em ms
}>(), {
  appear: false
})

const add = (el: Element, cls?: string) => {
  if (!cls) return
  el.classList.add(...cls.split(/\s+/).filter(Boolean))
}
const rm = (el: Element, cls?: string) => {
  if (!cls) return
  el.classList.remove(...cls.split(/\s+/).filter(Boolean))
}

// --- helpers de duração/espera
function normalizeDuration(d: Dur | undefined, phase: 'enter' | 'leave'): number | null {
  if (d == null) return null
  if (typeof d === 'number') return d
  return typeof d[phase] === 'number' ? (d[phase] as number) : null
}

function whenTransitionEnds(el: HTMLElement, cb: () => void) {
  // tenta ler a duração computada (segundos -> ms)
  const styles = getComputedStyle(el)
  const durs = styles.transitionDuration.split(',').map(s => Number(s.trim().replace('s','')) * 1000)
  const max = Math.max(0, ...durs)
  if (!max) {
    // sem transição: dispara no próximo frame
    requestAnimationFrame(cb)
    return
  }
  let done = false
  const end = () => {
    if (done) return
    done = true
    el.removeEventListener('transitionend', end)
    cb()
  }
  el.addEventListener('transitionend', end)
  // fallback: garante término mesmo se não houver evento
  setTimeout(end, max + 50)
}

// --- enter
function beforeEnter(el: Element) {
  add(el, props.enter)
  add(el, props.enterFrom)
}
function enter(el: Element, done: () => void) {
  // força reflow para aplicar classes
  void (el as HTMLElement).offsetHeight
  rm(el, props.enterFrom)
  add(el, props.enterTo)

  const d = normalizeDuration(props.duration, 'enter')
  const finish = () => { cleanupEnter(el); done() }
  if (d != null) setTimeout(finish, d)
  else whenTransitionEnds(el as HTMLElement, finish)
}
function afterEnter(el: Element) {
  cleanupEnter(el)
}
function cleanupEnter(el: Element) {
  rm(el, props.enter)
  rm(el, props.enterTo)
}

// --- leave
function beforeLeave(el: Element) {
  add(el, props.leave)
  add(el, props.leaveFrom)
}
function leave(el: Element, done: () => void) {
  void (el as HTMLElement).offsetHeight
  rm(el, props.leaveFrom)
  add(el, props.leaveTo)

  const d = normalizeDuration(props.duration, 'leave')
  const finish = () => { cleanupLeave(el); done() }
  if (d != null) setTimeout(finish, d)
  else whenTransitionEnds(el as HTMLElement, finish)
}
function afterLeave(el: Element) {
  cleanupLeave(el)
}
function cleanupLeave(el: Element) {
  rm(el, props.leave)
  rm(el, props.leaveTo)
}
</script>
