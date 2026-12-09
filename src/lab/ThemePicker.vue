<script setup>
import { OPT } from "@/design/options.js";
import { sel } from "@/design/theme.js";

/*
 * Pilihan tema di bar atas, selalu terlihat. Dikelompokkan Light, Dark, Warm. Tiap pilihan punya swatch (latar dan aksen).
 * Sengaja netral (warna tetap, bukan token), kelas berawalan tp-.
 */
const short = (n) => { const t = n.replace(/^(Light|Dark|Warm) /, ""); return t.charAt(0).toUpperCase() + t.slice(1); };
const groups = ["Light", "Dark", "Warm"].map((g) => ({ g, items: OPT.th.filter((o) => o.g === g) }));
</script>

<template>
    <div class="tp" role="group" aria-label="Tema">
        <div v-for="grp in groups" :key="grp.g" class="tp-g" role="group" :aria-label="grp.g">
            <span class="tp-gl" aria-hidden="true">{{ grp.g }}</span>
            <button
                v-for="o in grp.items"
                :key="o.k"
                type="button"
                class="tp-b"
                :aria-pressed="sel.th === o.k"
                :aria-label="'Tema ' + o.k + ': ' + o.n"
                :title="o.d"
                @click="sel.th = o.k"
            >
                <span class="tp-sw" aria-hidden="true" :style="{ background: o.sw[0] }"><i :style="{ background: o.sw[1] }"></i></span>
                <span aria-hidden="true">{{ short(o.n) }}</span>
            </button>
        </div>
    </div>
</template>

<style scoped>
.tp { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; }
.tp-g { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.tp-gl { font-size: 12.5px; font-weight: 600; color: #4b535e; margin-right: 2px; }
.tp-b {
    display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 12px; border: 1px solid #6b7480; background: #fff; color: #1b1f24;
    border-radius: 6px; font: inherit; font-size: 14px; cursor: pointer; white-space: nowrap;
}
.tp-b:hover { border-color: #1b1f24; background: #eef0f3; }
.tp-b[aria-pressed="true"] { background: #1b1f24; color: #fff; border-color: #1b1f24; }
.tp-sw { position: relative; width: 22px; height: 22px; border-radius: 5px; border: 1px solid #98a0ab; flex: none; overflow: hidden; }
.tp-sw i { position: absolute; right: 0; bottom: 0; width: 11px; height: 11px; border-top-left-radius: 4px; }
@media (max-width: 760px) {
    .tp { flex: 1 1 100%; min-width: 0; max-width: 100%; flex-wrap: nowrap; overflow-x: auto; padding-bottom: 4px; }
    .tp-g { flex-wrap: nowrap; }
}
</style>
