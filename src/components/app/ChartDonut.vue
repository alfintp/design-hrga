<script setup>
import { computed } from "vue";

/*
 * Donat. segments: [{ label, value, color }], color berupa nilai CSS (mis. hsl(var(--ok-ink))). Teks alternatif menyebut semua
 * angka, legenda di sebelahnya memuat label, angka, dan persen. Pusat donat menampilkan total.
 */
const props = defineProps({
    segments: { type: Array, required: true },
    total: { type: Number, default: null },
    totalLabel: { type: String, default: "dokumen" },
    caption: { type: String, required: true },
});
const sum = computed(() => props.segments.reduce((a, s) => a + s.value, 0));
const shown = computed(() => (props.total === null ? sum.value : props.total));
const arcs = computed(() => {
    let acc = 0;
    return props.segments.map((s) => {
        const len = sum.value ? (s.value / sum.value) * 100 : 0;
        const a = { ...s, dash: Math.max(0, len - 0.8) + " " + (100 - Math.max(0, len - 0.8)), offset: 25 - acc, pct: sum.value ? Math.round((s.value / sum.value) * 100) : 0 };
        acc += len;
        return a;
    });
});
const alt = computed(() => props.caption + ": " + props.segments.map((s) => s.label + " " + s.value).join(", ") + ".");
</script>

<template>
    <figure class="ds-ch ds-donut">
        <div class="ds-donut-wrap">
            <svg viewBox="0 0 42 42" role="img" :aria-label="alt" class="ds-donut-svg">
                <circle class="ds-donut-bg" cx="21" cy="21" r="15.9155" fill="none" stroke-width="5.5" />
                <circle v-for="a in arcs" :key="a.label" cx="21" cy="21" r="15.9155" fill="none" stroke-width="5.5" :stroke="a.color" :stroke-dasharray="a.dash" :stroke-dashoffset="a.offset" />
            </svg>
            <p class="ds-donut-c"><b>{{ shown }}</b><span>{{ totalLabel }}</span></p>
        </div>
        <ul class="ds-donut-leg">
            <li v-for="a in arcs" :key="a.label">
                <span class="ds-donut-sw" :style="{ background: a.color }" aria-hidden="true"></span>
                <span class="ds-donut-n">{{ a.label }}</span>
                <span class="ds-donut-v">{{ a.value }} ({{ a.pct }}%)</span>
            </li>
        </ul>
        <figcaption class="ds-ch-cap">{{ caption }}</figcaption>
    </figure>
</template>
