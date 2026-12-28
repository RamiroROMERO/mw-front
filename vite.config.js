import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import react from '@vitejs/plugin-react'
import { apiUrlError } from './src/helpers/apiUrlRule.js'

// El build no sale si la API no va cifrada: el token viaja en cada petición.
const requireHttpsApi = () => ({
  name: 'require-https-api',
  apply: (_config, { command }) => command === 'build',
  config(_config, { mode }) {
    const error = apiUrlError(loadEnv(mode, process.cwd(), 'VITE_').VITE_URL_API)
    if (error) throw new Error(error)
  },
})

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    port: 3000,
    watch: {
      // El polling es muy costoso en Windows (el SCSS tardaba ~50s en compilar). Solo activarlo
      // si se trabaja sobre un volumen de red/Docker: VITE_USE_POLLING=true
      usePolling: process.env.VITE_USE_POLLING === 'true'
    }
  },
  plugins: [
    react(),
    requireHttpsApi(),
  ],
  build: {
    commonjsOptions: {
      transformMixedEsModules: true
    },
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: "entry/[name].[hash].js",
        chunkFileNames: "js/[name].[hash].js",
        assetFileNames: "assets/[name].[ext]"
      }
    }
  },
  base: './',
  css: {
    preprocessorOptions: {
      scss: {
        // Legacy @import + old global color functions (darken/lighten/etc.)
        // are used throughout src/assets/sass/**; migrating to @use/@forward
        // and the sass:color module is tracked separately in TECH_DEBT.md.
        silenceDeprecations: ['import', 'color-functions', 'global-builtin'],
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      '@Components': path.resolve(import.meta.dirname, './src/components'),
      '@Constants': path.resolve(import.meta.dirname, './src/constants'),
      '@Containers': path.resolve(import.meta.dirname, './src/containers'),
      '@Helpers': path.resolve(import.meta.dirname, './src/helpers'),
      '@Hooks': path.resolve(import.meta.dirname, './src/hooks'),
      '@Layouts': path.resolve(import.meta.dirname, './src/layouts'),
      '@Redux': path.resolve(import.meta.dirname, './src/redux'),
      '@Router': path.resolve(import.meta.dirname, './src/router'),
      '@Views': path.resolve(import.meta.dirname, './src/views'),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
  },
})
