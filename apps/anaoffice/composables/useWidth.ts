export default function useWidth() {
  const width = useState('screen-width', () =>
    process.client ? window.innerWidth : 1920
  )

  const breakpoints = {
    sm: 640,
    md: 768,
    lg: 1460,
    xl: 1680,
    '2xl': 1536,
  }

  if (process.client) {
    const update = () => (width.value = window.innerWidth)

    onMounted(() => {
      update()
      window.addEventListener('resize', update)
    })

    onBeforeUnmount(() => {
      window.removeEventListener('resize', update)
    })
  }

  return { width, breakpoints }
}