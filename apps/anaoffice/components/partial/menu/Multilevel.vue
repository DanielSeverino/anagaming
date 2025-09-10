<template>
  <Transition name="collapse">
    <ul v-if="activeMultiMenu === j" class="sub-multilevel">
      <li v-for="(it, i) in subItem.multi_menu" :key="i">
        <NuxtLink :to="it.multiLink">
          <span :class="[locationName === it.multiLink ? 'selected' : 'not-selected', 'efeito-transicional']">
            <span :class="[locationName === it.multiLink ? 'selected' : 'not-selected', 'span-']"></span>
            <span>{{ it.multiTitle }}</span>
          </span>
        </NuxtLink>
      </li>
    </ul>
  </Transition>
</template>

<script setup lang="ts">
defineProps<{
  activeMultiMenu: number | null
  j: number
  subItem: any
  locationName: string
}>()
</script>