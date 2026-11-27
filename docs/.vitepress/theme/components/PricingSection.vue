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
        <a class="btn btn-ink" data-testid="buy-pro" :href="PAYMENT_URL || mail(t.pricing.mailSubjectPro)">{{ t.pricing.proCta }}</a>
      </article>
      <article class="plan" aria-labelledby="plan-ent">
        <h3 id="plan-ent" class="mono">{{ t.pricing.ent }}</h3>
        <p class="price">{{ t.pricing.entPrice }}</p>
        <ul><li v-for="x in t.pricing.entList" :key="x">{{ x }}</li></ul>
        <a class="btn btn-outline" data-testid="contact-sales" :href="mail(t.pricing.mailSubjectEnt)">{{ t.pricing.entCta }}</a>
      </article>
    </div>
    <p id="contact" class="muted small">{{ t.pricing.note }} <a :href="l('/docs/guide/licensing')">{{ t.footer.license }}</a> · <a :href="`mailto:${CONTACT_EMAIL}`">{{ CONTACT_EMAIL }}</a></p>
  </section>
</template>
<script setup lang="ts">
import { useLang } from '../lib/useLang';
import { CONTACT_EMAIL, PAYMENT_URL } from '../../recto';
const { t, l } = useLang();
const mail = (subject: string): string => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
</script>
