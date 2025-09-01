import { defineNuxtModule, addComponentsDir, addPlugin, addImports, createResolver } from '@nuxt/kit'
import fs from 'node:fs'

export interface ModuleOptions {
  styles?: boolean               // injeta dist/index.css
  componentsStyles?: string[]    // injeta dist/<name>.css (ex.: ["button"])
}

export default defineNuxtModule<ModuleOptions>({
  meta: { name: '@anagaming/ui-components', configKey: 'uiComponents' },
  defaults: { styles: true, componentsStyles: [] },
  setup (options, nuxt) {
    const { resolve } = createResolver(import.meta.url)

    // 1) Registrar componentes (se existirem no dist)
    const compPath = resolve('./components')
    if (fs.existsSync(compPath)) {
      addComponentsDir({ path: compPath, pathPrefix: false })
    }

    // 2) Injetar CSS compilado do pacote (evita /@fs e funciona em SSR/SPA)
    // Use EITHER this, OR import via nuxt.config.css (não os dois)
    if (options.styles) {
      nuxt.options.css.push('@anagaming/ui-components/index.css')
    }
    // if (Array.isArray(options.componentsStyles)) {
    //   for (const name of options.componentsStyles) {
    //     nuxt.options.css.push(`@anagaming/ui-components/${name}.css`)
    //   }
    // }

    // 3) Montar automaticamente o ToastPlugin no client
    addPlugin({ src: resolve('./runtime/toast-plugin'), mode: 'client' })

     const toastComposablesPath = resolve('./plugins/toast')
    addImports([
      { name: 'useToast', as: 'useToast', from: toastComposablesPath },
      { name: 'toast',    as: 'toast',    from: toastComposablesPath }
    ])
  }
})
