import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type LicenseTier = 'Free' | 'Pro' | 'Enterprise'

export interface LicenseInfo {
  tier: LicenseTier
  licensee: string
  expiry: number | null
}

export const useLicenseStore = defineStore('license', () => {
  const tier = ref<LicenseTier>('Free')
  const licensee = ref<string>('')
  const expiry = ref<number | null>(null)
  const activationError = ref<string | null>(null)

  const isPro = computed(() => tier.value === 'Pro' || tier.value === 'Enterprise')
  const isEnterprise = computed(() => tier.value === 'Enterprise')
  const isExpired = computed(() => {
    if (expiry.value === null) return false
    return Math.floor(Date.now() / 1000) > expiry.value
  })

  function hydrate(info: LicenseInfo) {
    tier.value = info.tier
    licensee.value = info.licensee
    expiry.value = info.expiry
    activationError.value = null
  }

  async function activate(key: string): Promise<boolean> {
    const { activate_license, current_license_info } = await import('src/pkg/pdf_core')
    try {
      activate_license(key, Math.floor(Date.now() / 1000))
      const raw = JSON.parse(current_license_info()) as LicenseInfo
      hydrate(raw)
      return true
    } catch (e: unknown) {
      activationError.value = e instanceof Error ? e.message : String(e)
      return false
    }
  }

  return { tier, licensee, expiry, activationError, isPro, isEnterprise, isExpired, hydrate, activate }
})
