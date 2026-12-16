import { defineConfig, type Plugin } from 'vite'

import { DevToolsVite } from '@effect/ui-devtools/node'
import tailwindcss from '@tailwindcss/vite'

import { ANALYTICS_TAGS } from './src/analytics'

// Adds the audience measurement to `index.html` (see src/analytics.ts).
const analytics = (): Plugin => ({
  name: 'analytics',
  transformIndexHtml: () => ANALYTICS_TAGS.map(tag => ({ ...tag })),
})

export default defineConfig({
  plugins: [tailwindcss(), DevToolsVite.plugin(), analytics()],
  optimizeDeps: {
    entries: ['src/entry.ts'],
  },
})
