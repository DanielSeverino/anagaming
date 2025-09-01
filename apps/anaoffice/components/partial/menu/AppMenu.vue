<template>
  <div id="main-menu">
    <div class="sq-menu">
      <Logo />
      
        <NavMenu :menus="menuItems" />
      
    </div>
  </div>
</template>

<script setup lang="ts">
    
    import Logo from './Tools/Logo.vue'
    import NavMenu from './NavMenu.vue'
    import { menuItems } from '@/constants/menuItems'
</script>