<script setup>
/*
 * Kartu ringkasan: label huruf biasa, angka rata (tabular), satuan di samping angka. Angka harus nyata atau berlabel data
 * contoh. tone (wait, ok, bad) memberi penanda kecil berwarna sesuai arti status, dan teks tetap menyebut artinya.
 */
defineProps({
    label: { type: String, required: true },
    value: { type: [Number, String], required: true },
    unit: { type: String, default: "" },
    caption: { type: String, default: "" },
    tone: { type: String, default: "" },
});
</script>

<template>
    <div class="ds-card ds-stat">
        <p class="ds-stat-l"><span v-if="tone" class="ds-stat-dot" :data-tone="tone" aria-hidden="true"></span>{{ label }}</p>
        <p class="ds-stat-n">{{ value }} <span v-if="unit" class="ds-stat-u">{{ unit }}</span></p>
        <p v-if="caption" class="ds-stat-c">{{ caption }}</p>
    </div>
</template>
