<template>
  <section class="p-wrap section" aria-labelledby="what-h">
    <h2 id="what-h">{{ t.what.h }}</h2>
    <div class="table-wrap">
      <table class="ptable">
        <thead><tr><th scope="col">{{ t.what.cap }}</th><th scope="col">{{ t.what.how }}</th><th scope="col">{{ t.what.tier }}</th></tr></thead>
        <tbody>
          <tr v-for="r in t.what.rows" :key="r[0]">
            <th scope="row">{{ r[0] }}</th><td :data-label="t.what.how">{{ r[1] }}</td><td :data-label="t.what.tier"><span class="tier mono">{{ r[2] }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
<script setup lang="ts">
import { useLang } from '../lib/useLang';
const { t } = useLang();
</script>
