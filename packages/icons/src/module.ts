// packages/icons/src/module.ts
import { defineNuxtModule, addComponentsDir, createResolver } from '@nuxt/kit'
import type { NuxtModule } from '@nuxt/schema'

export interface ModuleOptions {}

const mod: NuxtModule<ModuleOptions> = defineNuxtModule<ModuleOptions>({
  meta: { name: '@anagaming/icons', configKey: 'anagamingIcons' },
  setup () {
    const { resolve } = createResolver(import.meta.url)
    addComponentsDir({ path: resolve('./components'), pathPrefix: false })
  }
})

export default mod as unknown as any
