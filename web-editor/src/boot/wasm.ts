import { boot } from 'quasar/wrappers'
import { useLicenseStore } from 'src/stores/useLicenseStore'
import type { LicenseInfo } from 'src/stores/useLicenseStore'

export default boot(async () => {
  try {
    // wasm-pack can emit two shapes depending on its version:
    //   • `--target web` self-contained: the default export is an async init()
    //     that must run before any export touches the wasm instance.
    //   • bundler-style: the module auto-initializes on import (no default).
    // Handle both so a wasm-pack format flip doesn't break boot: await the
    // initializer when one is present, then enable the Rust-side logger.
    const mod = await import('src/pkg/pdf_core')
    const init = (mod as unknown as { default?: () => Promise<unknown> }).default
    if (typeof init === 'function') {
      await init()
    }
    mod.init_logging()

    // Attempt to activate from VITE_PDF_CORE_LICENSE_KEY if set at build time.
    const envKey = (import.meta.env.VITE_PDF_CORE_LICENSE_KEY as string | undefined) ?? ''
    if (envKey.trim().length > 0) {
      try {
        mod.activate_license(envKey.trim(), Math.floor(Date.now() / 1000))
      } catch (e) {
        console.warn('[license] env key activation failed:', e)
      }
    }

    // Hydrate the license store with whatever tier is now active.
    const store = useLicenseStore()
    const info = JSON.parse(mod.current_license_info()) as LicenseInfo
    store.hydrate(info)
  } catch (e) {
    console.error('[wasm] Failed to initialize pdf-core WASM module:', e)
    // App continues — components that need WASM will show an error state
    throw e
  }
})
