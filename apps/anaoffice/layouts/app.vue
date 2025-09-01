<template>
   <div id="mainContent">
    <AppMenu />
    <AppHeader :user="user" />
    <div id="content">
      <slot />
    </div>
    <div id="rodape">
      <div id="footer">
        <div>
          <div>
            <img width="80" src="/images/logo_ana.svg" alt=""/>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
    import AppHeader from '@/components/partial/header/AppHeader.vue'
    import AppMenu from '@/components/partial/menu/AppMenu.vue'
    import { useAuth } from '@/composables/useAuth'
    const { user } = useAuth()
    import '@/assets/styles/main.scss'

// exemplo: efeito inicial (equivalente ao useEffect)
onMounted(() => {
  // $fetch('/api/users') ...
})
</script>
