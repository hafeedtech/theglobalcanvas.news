import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { type Plugin, defineConfig } from 'vite'

import { DevToolsVite } from '@effect/ui-devtools/node'

import { ANALYTICS_TAGS, TRACKER_ORIGIN } from './src/analytics.ts'

// Adds the audience measurement to `index.html` (see src/analytics.ts). The
// page must allow that one script from another host, and no other.
const analytics = (): Plugin => ({
  name: 'analytics',
  transformIndexHtml(html) {
    if (!html.includes("script-src 'self' " + TRACKER_ORIGIN + ';'))
      throw new Error(
        'The Content Security Policy of index.html must allow the audience tracker.',
      )
    return ANALYTICS_TAGS.map(tag => ({ ...tag }))
  },
})

// Vite copies public/ verbatim, including ignored files. Keep this list narrow.
const checkPublicAssets = (): Plugin => ({
  name: 'check-public-assets',
  configResolved({ publicDir }) {
    if (!publicDir) return
    const inspect = (folder: string) => {
      for (const entry of readdirSync(join(publicDir, folder), {
        withFileTypes: true,
      })) {
        const name = folder + entry.name
        if (entry.isDirectory() && (name === 'photos' || name === 'fonts')) {
          inspect(name + '/')
          continue
        }
        if (
          !entry.isFile() ||
          !/^(?:favicon\.svg|world\.svg|credits\.md|photos\/(?:chip|city|europe|heritage|ice|lab|markets|mountain|polar|sea|space|sport|wind)\.jpg|fonts\/(?:inter|noto-sans-arabic|source-serif-4|space-grotesk|jetbrains-mono)\.(?:woff2|txt))$/.test(
            name,
          )
        ) {
          throw new Error(
            'Unexpected public asset. Keep private files and journal exports outside apps/web/public.',
          )
        }
      }
    }
    inspect('')
  },
})

// The inspector is opt-in. The journal and model prompts can contain personal data.
export default defineConfig(({ mode }) => ({
  envDir: false,
  envPrefix: [],
  plugins: [
    checkPublicAssets(),
    analytics(),
    mode === 'inspect' && DevToolsVite.plugin(),
  ],
  // Keep the interface catalog cacheable independently of interaction changes.
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'messages', test: /[/\\]src[/\\]messages\.ts$/ }],
        },
      },
    },
  },
  server: {
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem,key,p12,pfx,cer,der,p8,jks,kdbx,har,jsonl}',
        '.npmrc',
        '.yarnrc.yml',
        '**/.git/**',
        '.dev.vars',
        '.dev.vars.*',
        '**/.wrangler/**',
        '**/.claude/**',
        '**/.codex/**',
        '**/sessions/**',
        '**/exports/**',
        '**/private/**',
        '*.local.json',
        'canvas-*.json',
        '*.tgc.json',
        '**/public/**/*.json',
      ],
    },
  },
  optimizeDeps: { entries: ['src/entry.ts'] },
}))
