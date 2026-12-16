<script setup>
import { sel } from "@/design/theme.js";
import { MODES, WARM, mode, pickMode } from "@/design/themeMode.js";

/*
 * Isi pilihan tema: tiga tombol Light, Dark, Warm. Memilih Warm memunculkan dua warna (Custom, ladangsehat.id).
 * Dipakai di menu pengguna (header) dan di popover ikon tema (halaman masuk).
 */
</script>

<template>
    <div class="ds-ts-seg" role="group" aria-label="Tema: Light, Dark, atau Warm">
        <button v-for="x in MODES" :key="x.m" type="button" class="ds-ts-opt" :aria-pressed="mode === x.m" @click="pickMode(x.m)">
            <component :is="x.icon" aria-hidden="true" />{{ x.n }}
        </button>
    </div>
    <div v-if="mode === 'warm'" class="ds-ts-sub" role="group" aria-label="Warna Warm">
        <button v-for="c in WARM" :key="c.k" type="button" class="ds-ts-opt ds-ts-opt--sm" :aria-pressed="sel.th === c.k" @click="sel.th = c.k">{{ c.n }}</button>
    </div>
</template>
