<script setup>
import { sel } from "@/design/theme.js";

/*
 * Pilihan ukuran teks untuk pengguna: Kecil, Sedang, Besar. Memakai sel.fs (dahulu juga ada di panel Opsi, kini hanya di menu akun)
 * (B = Kecil, A = Sedang, C = Besar). Seluruh teks, tinggi kontrol, dan lebar sidebar ikut berubah.
 */
const SIZES = [
    { k: "B", n: "Kecil", px: 13 },
    { k: "A", n: "Sedang", px: 16 },
    { k: "C", n: "Besar", px: 19 },
];
</script>

<template>
    <div class="ds-ts-seg" role="group" aria-label="Ukuran teks">
        <button v-for="x in SIZES" :key="x.k" type="button" class="ds-ts-opt" :aria-pressed="sel.fs === x.k" @click="sel.fs = x.k">
            <span class="ds-ts-aa" :style="{ fontSize: x.px + 'px' }" aria-hidden="true">Aa</span>{{ x.n }}
        </button>
    </div>
</template>
