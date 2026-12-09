<script setup>
import { DIM_NAME, OPT } from "@/design/options.js";
import { sel } from "@/design/theme.js";

/*
 * Pemilih gaya untuk satu atau beberapa dimensi. Sengaja netral (warna tetap, bukan token) supaya tidak ikut
 * berubah oleh tema yang diuji. Kelas berawalan lab-.
 */
defineProps({
    dims: { type: Array, required: true },
});
const cur = (d) => OPT[d].find((o) => o.k === sel[d]);
</script>

<template>
    <div class="lab-picks">
        <div v-for="d in dims" :key="d" class="lab-pick" role="group" :aria-labelledby="'lp-' + d">
            <p :id="'lp-' + d" class="lab-pick-t">{{ DIM_NAME[d] }}</p>
            <div class="lab-chips">
                <button
                    v-for="o in OPT[d]"
                    :key="o.k"
                    type="button"
                    class="lab-chip"
                    :aria-pressed="sel[d] === o.k"
                    :aria-label="DIM_NAME[d] + ' ' + o.k + ': ' + o.n"
                    @click="sel[d] = o.k"
                >
                    <b aria-hidden="true">{{ o.k }}</b>
                    <span aria-hidden="true">{{ o.n }}</span>
                </button>
            </div>
            <p class="lab-pick-d" aria-live="polite">
                <strong>{{ sel[d] }}. {{ cur(d).n }}</strong>
                {{ cur(d).d }}
            </p>
        </div>
    </div>
</template>

<style scoped>
.lab-picks { --focus-c: 207 89% 34%; display: flex; flex-direction: column; gap: 14px; }
.lab-pick-t { margin: 0 0 6px; font-size: 13px; font-weight: 600; color: #4f4a45; }
.lab-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.lab-chip {
    display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 12px;
    border: 1px solid #8a847d; background: #fff; color: #1f1d1b; border-radius: 5px; font: inherit; font-size: 14px; cursor: pointer;
}
.lab-chip b { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 4px; background: #e4e0da; font-size: 13px; }
.lab-chip:hover { border-color: #1f1d1b; background: #efede9; }
.lab-chip[aria-pressed="true"] { background: #1f1d1b; color: #fff; border-color: #1f1d1b; }
.lab-chip[aria-pressed="true"] b { background: #fff; color: #1f1d1b; }
.lab-pick-d { margin: 8px 0 0; font-size: 13.5px; color: #3f3a36; max-width: 78ch; }
.lab-pick-d strong { display: block; color: #1f1d1b; }
</style>
