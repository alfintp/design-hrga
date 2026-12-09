<script setup>
import { computed } from "vue";
import { urgOf } from "@/pages/tiket.js";

/*
 * Indikator urgensi: tiga batang "sinyal" (rendah 1, sedang 2, tinggi 3) dan teks. Batang hanya penegas, arti selalu
 * terbaca dari teks. Warna dari token status (ok, wait, bad) supaya ikut tema.
 */
const props = defineProps({
    urgency: { type: String, required: true },
    showLabel: { type: Boolean, default: true },
});
const u = computed(() => urgOf(props.urgency));
const tone = computed(() => ({ 1: "ok", 2: "wait", 3: "bad" })[u.value.level]);
</script>

<template>
    <span class="tk-urg" :data-tone="tone" :title="'Urgensi ' + u.label">
        <span class="tk-urg-bars" aria-hidden="true"><span v-for="n in 3" :key="n" :class="{ on: n <= u.level }" :style="{ height: n * 5 + 1 + 'px' }"></span></span>
        <span v-if="showLabel" class="tk-urg-t">{{ u.label }}</span>
        <span v-else class="sr-only">Urgensi {{ u.label }}</span>
    </span>
</template>
