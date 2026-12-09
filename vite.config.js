import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import { generateSeoFiles } from './scripts/generateSeoFiles.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    devtools: {
      apply: 'serve',
    },
    plugins: [
      react(),
      {
        name: 'ipama-seo-files',
        apply: 'build',
        closeBundle: () =>
          generateSeoFiles({
            outDir: resolve(process.cwd(), 'dist'),
            siteUrl: env.VITE_SITE_URL ?? '',
          }),
      },
    ],
  }
})
