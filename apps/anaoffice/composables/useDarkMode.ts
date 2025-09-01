export default function useDarkMode() {
  const isDark = useState<boolean>('is-dark', () => false)

  watch(isDark, (v) => {
    const html = document.documentElement
    html.toggleAttribute('data-theme-dark', v) // ou html.classList.toggle('dark', v)
  }, { immediate: true })

  const setDarkMode = (v: boolean) => { isDark.value = v }
  return [isDark, setDarkMode] as const
}