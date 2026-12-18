<script setup>
import { computed } from "vue";

/*
 * Grafik batang horizontal untuk kategori. Angka tertulis di ujung tiap batang. Tiap kategori memakai warna grafik berbeda
 * (--chart-N) supaya mudah dibedakan, tetapi kategori tetap dikenali dari tulisan, bukan warna.
 */
const props = defineProps({
    data: { type: Array, required: true },
    caption: { type: String, required: true },
    unit: { type: String, default: "" },
    // 0 = tiap kategori warna berbeda; 1 sampai 7 = semua batang memakai satu warna grafik tersebut
    color: { type: Number, default: 0 },
});
const max = computed(() => Math.max(1, ...props.data.map((d) => d.value)));
</script>

<template>
    <figure class="ds-ch ds-hbars" :aria-label="caption">
        <ul class="ds-hbars-list">
            <li v-for="(d, i) in data" :key="d.label" class="ds-hbar">
                <span class="ds-hbar-l">{{ d.label }}</span>
                <span class="ds-hbar-track" aria-hidden="true">
                    <span class="ds-hbar-fill" :style="{ width: Math.max(2, (d.value / max) * 100) + '%', background: 'hsl(var(--chart-' + (color || (i % 7) + 1) + '))' }"></span>
                </span>
                <span class="ds-hbar-v">{{ d.value }} <span v-if="unit">{{ unit }}</span></span>
            </li>
        </ul>
        <figcaption class="ds-ch-cap">{{ caption }}</figcaption>
    </figure>
</template>
