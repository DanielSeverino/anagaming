<template>
  <header>
    <div>
      <div id="m-apps" v-if="width >= breakpoints.md"></div>

      <div class="cabecalho_pagina" v-if="width >= breakpoints.md">
        <h2>{{ title }}</h2>
      </div>

      <div id="bar-config" v-if="width >= breakpoints.md">
        <div id="b-notify">
          <SwitchDark />
          <Notification />
        </div>
        <Profile :user="user" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import SwitchDark from './Tools/SwitchDark.vue'
import Notification from './Tools/Notification.vue'
import Profile from './Tools/Profile.vue'
import { useTitle } from '@/composables/useTitle'
import useWidth from '@/composables/useWidth'
import { useAuth } from '@/composables/useAuth'

const { user } = useAuth()
const { title } = useTitle()
const { width, breakpoints } = useWidth()
</script>
