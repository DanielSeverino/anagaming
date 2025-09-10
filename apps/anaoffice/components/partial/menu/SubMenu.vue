<template>
  <Transition>
    <div 
    :class="activeSubmenu === i ? 'sub-menu-not-collapsed' : 'sub-menu-collapsed'"
    >
      <ul class="sub-menu">
        <li v-for="(subItem, j) in item.child" :key="j">
          <Icons icon="heroicons-outline:chevron-double-right" />
          <div class="collapse-div" v-if="subItem?.multi_menu" @click.stop="toggleMultiMenu(j)"
              :class="[activeMultiMenu === j ? 'selected' : 'not-selected', 'efeito-trans']">
            
            <span :class="[activeMultiMenu === j ? 'selected' : '']">{{ subItem.childtitle }}</span>
            <span :class="['flex-none efeito-trans', activeMultiMenu === j ? 'efeito-rotation' : '']">
              <Icons icon="ph:caret-right" />
            </span>
          </div>

          <Multilevel
            v-if="subItem?.multi_menu"
            :active-multi-menu="activeMultiMenu"
            :j="j"
            :sub-item="subItem"
            :location-name="locationName"
          />

          <NuxtLink v-else :to="subItem.childlink"> 
            <span :class="[locationName === subItem.childlink ? 'selected' : 'not-selected', 'efeito-trans']">
              <span :class="[locationName === subItem.childlink ? 'selected' : 'not-selected', 'efeito-trans']"></span>
              <span :class="[locationName === subItem.childlink ? 'selected' : '']">
                {{ subItem.childtitle }}
              </span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </Transition>
</template>

<script setup lang="ts">
    const props = defineProps<{
    activeSubmenu: number | null
    item: any
    i: number
    locationName: string
    }>()

    const activeMultiMenu = ref<number | null>(null)
    function toggleMultiMenu(j: number) {
    activeMultiMenu.value = activeMultiMenu.value === j ? null : j
    }
</script>

<style scoped>
    .collapse-enter-active, .collapse-leave-active { transition: all .2s ease; }
    .collapse-enter-from, .collapse-leave-to { opacity: 0; transform: translateY(-4px); }
</style>