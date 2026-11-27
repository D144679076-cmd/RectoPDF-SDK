<template>
  <section class="p-wrap section">
    <h1 class="page-h1">{{ t.compare.h }}</h1>
    <p class="lead">{{ t.compare.lead }}</p>
    <div class="table-wrap">
      <table class="ptable">
        <thead><tr><th v-for="c in t.compare.cols" :key="c" scope="col">{{ c }}</th></tr></thead>
        <tbody><tr v-for="r in t.compare.rows" :key="r[0]"><th scope="row">{{ r[0] }}</th><td :data-label="t.compare.cols[1]">{{ r[1] }}</td><td :data-label="t.compare.cols[2]">{{ r[2] }}</td></tr></tbody>
      </table>
    </div>
    <p class="muted small">{{ t.compare.foot }}</p>
  </section>
</template>
<script setup lang="ts">
import { useLang } from '../lib/useLang';
const { t } = useLang();
</script>
