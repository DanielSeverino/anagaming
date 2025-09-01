<script setup lang="ts">
import { Icon } from '@iconify/vue'

type SizeToken = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
const sizeMap: Record<SizeToken, number> = { xs: 12, sm: 16, md: 20, lg: 24, xl: 32 }

const props = withDefaults(defineProps<{
  icon: string
  size?: number | string | SizeToken
  class?: string
  ariaLabel?: string | null
  title?: string
}>(), {
  size: 'md',
  ariaLabel: null
})

const computedSize = computed(() => {
  if (typeof props.size === 'number') return props.size
  if (typeof props.size === 'string' && /^\d+(\.\d+)?(px|rem|em|%)$/.test(props.size)) return props.size
  if (typeof props.size === 'string' && props.size in sizeMap) return sizeMap[props.size as SizeToken]
  return 20
})
</script>

<template>
  <Icon
    :icon="icon"
    :width="computedSize"
    :height="computedSize"
    :class="class"
    :aria-hidden="ariaLabel ? undefined : 'true'"
    :aria-label="ariaLabel || undefined"
  >
    <title v-if="title">{{ title }}</title>
  </Icon>
</template>
