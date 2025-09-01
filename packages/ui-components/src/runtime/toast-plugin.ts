import { defineNuxtPlugin } from '#app'
import { ToastPlugin } from '../plugins/toast'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(ToastPlugin)
})
