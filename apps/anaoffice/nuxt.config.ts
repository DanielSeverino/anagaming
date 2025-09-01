// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const r = (p: string) => resolve(dirname(fileURLToPath(import.meta.url)), p)

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  components: [{ path: '~/components', pathPrefix: false }],
  devtools: { enabled: true },
  ssr: false,
  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR', class: 'h-full' },  
      bodyAttrs: { class: 'min-h-screen' },          
      titleTemplate: '%s · ANA Office', 
      title: 'ANA Office',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Mulish:ital,wght@0,200..1000;1,200..1000&display=swap' }
      
      ],
       meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { 'http-equiv': 'X-UA-Compatible', content: 'IE=edge' },
        { name: 'description', content: 'Backoffice Ana Gaming' }
       ]
    }
  },
  modules: [
      '@nuxt/image',
      '@nuxt/eslint', 
      '@pinia/nuxt', 
      '@anagaming/ui-components',
      '@anagaming/icons/nuxt' 
  ],

  css: [
    '@anagaming/ui-components/index.css'
    //'@/assets/ui-overrides.scss' // sua camada overrides
  ],

  uiComponents: {
    styles: true,                 // usa tokens/base/utilities da lib
    componentsStyles: ['button'], // carrega CSS somente do button
  },

  image: { format: ['webp', 'avif'] },

  runtimeConfig: {
    public: {
      apiBase: process.env.API_BASE || '/api'
    }
  }
})
