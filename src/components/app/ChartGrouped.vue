<script setup>
import { computed } from "vue";

/*
 * Grafik batang berkelompok (dua seri per kategori, mis. target dan aktual). HTML, bukan SVG, supaya teks tajam. Angka tiap batang
 * ada di atribut title dan di tabel di bawah grafik (tabel disediakan halaman), dan caption merangkum isinya untuk pembaca layar.
 * Warna dari token grafik (--chart-N). Bila kategori banyak, grafik bisa digeser mendatar.
 */
const props = defineProps({
    data: { type: Array, required: true }, // [{ label, a, b }]
    names: { type: Array, default: () => ["Target", "Aktual"] },
    colors: { type: Array, default: () => [7, 3] },
    caption: { type: String, required: true },
    unit: { type: String, default: "pcs" },
    height: { type: Number, default: 200 },
});
const max = computed(() => Math.max(1, ...props.data.flatMap((d) => [d.a, d.b])));
const fmt = (n) => Number(n).toLocaleString("id-ID", { maximumFractionDigits: 0 });
const alt = computed(() => props.caption + ": " + props.data.map((d) => `${d.label} ${props.names[0]} ${fmt(d.a)}, ${props.names[1]} ${fmt(d.b)}`).join("; ") + ".");
const ticks = computed(() => [1, 0.5, 0].map((f) => Math.round(max.value * f)));
</script>

<template>
    <figure class="cg" :aria-label="alt">
        <div class="cg-wrap">
            <div class="cg-y" aria-hidden="true" :style="{ height: height + 'px' }"><span v-for="t in ticks" :key="t">{{ fmt(t) }}</span></div>
            <div class="cg-scroll">
                <div class="cg-plot" :style="{ height: height + 'px', minWidth: data.length * 34 + 'px' }" aria-hidden="true">
                    <div v-for="d in data" :key="d.label" class="cg-g">
                        <span class="cg-b" :style="{ height: (d.a / max) * 100 + '%', background: 'hsl(var(--chart-' + colors[0] + '))' }" :title="names[0] + ' ' + fmt(d.a) + ' ' + unit"></span>
                        <span class="cg-b" :style="{ height: (d.b / max) * 100 + '%', background: 'hsl(var(--chart-' + colors[1] + '))' }" :title="names[1] + ' ' + fmt(d.b) + ' ' + unit"></span>
                    </div>
                </div>
                <div class="cg-x" :style="{ minWidth: data.length * 34 + 'px' }" aria-hidden="true"><span v-for="d in data" :key="d.label" :title="d.label">{{ d.label }}</span></div>
            </div>
        </div>
        <figcaption class="cg-leg">
            <span v-for="(n, i) in names" :key="n"><i :style="{ background: 'hsl(var(--chart-' + colors[i] + '))' }"></i>{{ n }} ({{ unit }})</span>
        </figcaption>
    </figure>
</template>
