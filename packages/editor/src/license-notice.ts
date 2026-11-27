import type { Translate } from './i18n';

const BY_KIND: Record<string, 'licenseExpired' | 'licenseWrongDomain' | 'licenseDomainUnavailable' | 'licenseV1' | 'licenseBadSignature' | 'licenseNoReleaseKey'> = {
  expired: 'licenseExpired',
  wrong_domain: 'licenseWrongDomain',
  domain_unavailable: 'licenseDomainUnavailable',
  v1_format: 'licenseV1',
  bad_signature: 'licenseBadSignature',
  no_release_key: 'licenseNoReleaseKey',
};

/** Show (or hide, when `kind` is null) the license banner for the last activation result. */
export function renderLicenseNotice(el: HTMLElement | undefined, t: Translate, kind: string | null): void {
  if (!el) return;
  if (kind === null) {
    el.hidden = true;
    el.textContent = '';
    return;
  }
  el.textContent = `${t('licenseTitle')} ${t(BY_KIND[kind] ?? 'licenseInvalid')}`;
  el.dataset['kind'] = kind;
  el.hidden = false;
}
