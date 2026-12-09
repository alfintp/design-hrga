<script setup>
import { computed } from "vue";

/*
 * Grafik batang vertikal. Memakai HTML (bukan SVG) supaya teks tetap tajam dan terbaca di HP. Angka tertulis di tiap batang,
 * jadi terbaca pembaca layar. Warna dari token grafik (--chart-N), minimal 3:1 terhadap kartu.
 */
const props = defineProps({
    data: { type: Array, required: true },
    caption: { type: String, required: true },
    color: { type: Number, default: 1 },
    unit: { type: String, default: "" },
});
const max = computed(() => Math.max(1, ...props.data.map((d) => d.value)));
</script>

<template>
    <figure class="ds-ch ds-cols" :aria-label="caption">
        <div class="ds-cols-plot" role="list">
            <div v-for="d in data" :key="d.label" class="ds-col" role="listitem">
                <span class="ds-col-v">{{ d.value }} <span v-if="unit" class="ds-col-u">{{ unit }}</span></span>
                <span class="ds-col-area" aria-hidden="true">
                    <span class="ds-col-bar" :style="{ height: (d.value / max) * 100 + '%', background: 'hsl(var(--chart-' + color + '))' }"></span>
                </span>
                <span class="ds-col-l">{{ d.label }}</span>
            </div>
        </div>
        <figcaption class="ds-ch-cap">{{ caption }}</figcaption>
    </figure>
</template>
