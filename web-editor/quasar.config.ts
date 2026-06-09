import { defineConfig } from '#q-app/wrappers'
import wasm from 'vite-plugin-wasm'
import topLevelAwait from 'vite-plugin-top-level-await'

export default defineConfig((/* ctx */) => {
  return {
    boot: ['pinia', 'wasm'],

    css: ['app.scss'],

    extras: ['material-icons'],

    build: {
      target: {
        browser: ['es2020'],
        node: 'node20',
      },
      typescript: {
        strict: true,
      },
      vitePlugins: [
        wasm(),
        topLevelAwait(),
      ],
    },

    devServer: {
      host: '0.0.0.0',
      port: 9000,
      open: false,
    },

    framework: {
      config: {},
      plugins: ['Notify', 'Loading', 'Dialog'],
    },

    animations: [],

    ssr: { pwa: false },
    pwa: {},
    cordova: {},
    capacitor: { hideSplashscreen: true },
    electron: { inspectPort: 5858, bundler: 'packager' },
    bex: { extraScripts: [] },
  }
})
