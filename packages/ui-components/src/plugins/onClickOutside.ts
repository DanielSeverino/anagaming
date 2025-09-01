export function useClickOutside(elRef: Ref<HTMLElement | null>, handler: () => void) {
  const onDocClick = (e: MouseEvent) => {
    const el = elRef.value
    if (!el) return
    if (el === e.target || el.contains(e.target as Node)) return
    handler()
  }

  onMounted(() => document.addEventListener('click', onDocClick))
  onBeforeUnmount(() => document.removeEventListener('click', onDocClick))
}