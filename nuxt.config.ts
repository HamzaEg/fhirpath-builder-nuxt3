export default defineNuxtConfig({
  devtools: { enabled: true },
  compatibilityDate: '2025-12-23',
  modules: [
    '@nuxtjs/tailwindcss'
  ],
  css: [
    '~/assets/css/main.css'
  ],
  app: {
    head: {
      title: 'FHIRPath v4 Query Builder',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Visual FHIRPath v4 Query Builder - Build complex queries without manual string entry' }
      ]
    }
  }
})
