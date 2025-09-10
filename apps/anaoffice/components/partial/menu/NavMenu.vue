<template>
  <ul class="main-menu">
    <li v-for="(item, i) in menus" :key="i"
        :class="[
          item.child ? 'item-has-children' : '',
          activeSubmenu === i ? 'open' : '',
          route.path === item.link ? 'selected' : ''
        ]">

      <!-- item simples -->
      <NuxtLink v-if="!item.child && !item.isHeadr" :to="item.link">
        <span><Icons :icon="toIcon(item.icon)" /></span>
        <div>{{ item.title }}</div>
        <span v-if="item.badge">{{ item.badge }}</span>
      </NuxtLink>

      <!-- label -->
      <div v-else-if="item.isHeadr">{{ item.title }}</div>

      <!-- pai com submenu -->
      <div v-else class="menu-link"
           :class="activeSubmenu === i ? 'parent_active not-collapsed' : 'collapsed'"
           @click="toggleSubmenu(i)">
        <span><Icons :icon="toIcon(item.icon)" /></span>
        <div>{{ item.title }}</div>
        <div 
        :class="['div-arrow efeito-trans', activeSubmenu === i  ? 'efeito-rotation' : '']"
        ><Icons icon="heroicons-outline:chevron-right" /></div>
      </div>

      <Submenu
        :active-submenu="activeSubmenu"
        :item="item"
        :i="i"
        :location-name="route.path"
      />
    </li>
  </ul>
</template>

<script setup lang="ts">
    import { useRoute } from 'vue-router'
    import Submenu from './Submenu.vue'

    defineProps<{ menus: any[] }>()
    const route = useRoute()
    const activeSubmenu = ref<number | null>(null)

    function toggleSubmenu(i: number) {
    activeSubmenu.value = activeSubmenu.value === i ? null : i
    }

    function toIcon(n?: string) { return n || 'heroicons-outline:square-3-stack-3d' }
</script>