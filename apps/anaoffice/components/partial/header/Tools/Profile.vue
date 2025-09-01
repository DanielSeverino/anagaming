<template>
  <div id="h-profile" v-if="props.user">
    <Menu v-model:open="isOpen">
      <MenuButton>
        <div class="loginName">
          <div>
            <NuxtImg :src="props.user.profilePicture" alt="" class="image-prof" />
          </div>
          <div class="h-profile-label">
            <span>{{ props.user.name }}</span>
            <span><Icons icon="heroicons-outline:chevron-down" /></span>
          </div>
        </div>
      </MenuButton>

      <MenuItems class="menu-profile">
        <MenuItem @select="onSignOut">
          <div class="h-profile-menu-item">
            <span><Icons icon="heroicons-outline:login" /></span>
            <span>Sair</span>
          </div>
        </MenuItem>
      </MenuItems>
    </Menu>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables/useAuth'
import type { User } from '@/composables/useAuth'

const props = defineProps<{ user: User | null }>()
const auth = useAuth()

const onSignOut = async () => {
  await auth.logout(true)            // chama seu store
  await navigateTo('/login')         // opcional: força ir ao login
}


const isOpen = ref(false) // opcional (debug/controle externo)
</script>
