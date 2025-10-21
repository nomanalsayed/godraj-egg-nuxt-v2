export default defineNuxtConfig({
  compatibilityDate: '2025-10-22',
  css: ['~/assets/css/main.css'],
  postcss: {
    plugins: {
      '@tailwindcss/postcss': {},
      autoprefixer: {},
    },
  },
})
