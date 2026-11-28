<template>
  <section id="pricing" class="p-wrap section" aria-labelledby="pricing-h">
    <h2 id="pricing-h">{{ t.pricing.h }}</h2>
    <p class="lead">{{ t.pricing.lead }}</p>
    <div class="plans">
      <article class="plan" aria-labelledby="plan-free">
        <h3 id="plan-free" class="mono">{{ t.pricing.free }}</h3>
        <p class="price">$0</p>
        <ul><li v-for="x in t.pricing.freeList" :key="x">{{ x }}</li></ul>
        <a class="btn btn-outline" :href="l('/app')">{{ t.pricing.freeCta }}</a>
      </article>
      <article class="plan plan-pro" aria-labelledby="plan-pro">
        <h3 id="plan-pro" class="mono">{{ t.pricing.pro }}</h3>
        <p class="price">$150 <span class="per">{{ t.pricing.perYear }}</span></p>
        <ul><li v-for="x in t.pricing.proList" :key="x">{{ x }}</li></ul>
        <a class="btn btn-ink" data-testid="buy-pro" :href="proLink.href" :target="proLink.external ? '_blank' : undefined" :rel="proLink.external ? 'noopener' : undefined">{{ t.pricing.proCta }}</a>
        <p v-if="proLink.external" class="muted small form-note">{{ t.pricing.formNote }}</p>
      </article>
      <article class="plan" aria-labelledby="plan-ent">
        <h3 id="plan-ent" class="mono">{{ t.pricing.ent }}</h3>
        <p class="price">{{ t.pricing.entPrice }}</p>
        <ul><li v-for="x in t.pricing.entList" :key="x">{{ x }}</li></ul>
        <a class="btn btn-outline" data-testid="contact-sales" :href="entLink.href" :target="entLink.external ? '_blank' : undefined" :rel="entLink.external ? 'noopener' : undefined">{{ t.pricing.entCta }}</a>
        <p v-if="entLink.external" class="muted small form-note">{{ t.pricing.formNote }}</p>
      </article>
    </div>
    <p id="contact" class="muted small">{{ t.pricing.note }} <a :href="l('/docs/guide/licensing')">{{ t.footer.license }}</a> · <a v-if="CONTACT_EMAIL" :href="`mailto:${CONTACT_EMAIL}`">{{ CONTACT_EMAIL }}</a><template v-else><a data-testid="contact-form" :href="CONTACT_FORM_URL" target="_blank" rel="noopener">{{ t.footer.contact }}</a> {{ t.pricing.formNote }}</template></p>
  </section>
</template>
<script setup lang="ts">
import { useLang } from '../lib/useLang';
import { CONTACT_EMAIL, CONTACT_FORM_URL, PAYMENT_URL, contactLink } from '../../recto';
const { t, l } = useLang();
const proLink = PAYMENT_URL ? { href: PAYMENT_URL, external: false } : contactLink(t.value.pricing.mailSubjectPro);
const entLink = contactLink(t.value.pricing.mailSubjectEnt);
</script>
