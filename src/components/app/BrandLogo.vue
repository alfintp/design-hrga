<script setup>
import logoFull from "@/assets/logo-lsi.png";
import logoMark from "@/assets/logo-lsi-lambang.png";
import logoFullWhite from "@/assets/logo-lsi-putih.png";
import logoMarkWhite from "@/assets/logo-lsi-lambang-putih.png";

/*
 * Logo Ladang Sehat Indonesia.
 * Berwarna di latar terang. Di latar gelap, logo dipakai sebagai satu warna
 * (warna teks sekitarnya), diatur oleh src/design/themes/logo.css.
 * mark: hanya lambang (untuk sidebar mode ikon).
 * mono: paksa satu warna (panel berlatar aksen).
 * color: paksa warna asli di semua tema, termasuk Dark (untuk watermark). Di sidebar gelap, versi color memakai gambar bertulisan putih
 * (lambang tetap berwarna) supaya tulisan LSI dan Ladang Sehat Indonesia terbaca.
 */
defineProps({
    mark: { type: Boolean, default: false },
    mono: { type: Boolean, default: false },
    color: { type: Boolean, default: false },
});
</script>

<template>
    <span class="ds-bl" :class="{ 'ds-bl--mark': mark, 'ds-bl--mono': mono, 'ds-bl--color': color }">
        <img class="ds-bl-img" :src="mark ? logoMark : logoFull" alt="Ladang Sehat Indonesia" decoding="async" />
        <img class="ds-bl-img-w" :src="mark ? logoMarkWhite : logoFullWhite" alt="" aria-hidden="true" decoding="async" />
        <span class="ds-bl-mono" :style="{ '--bl-src': 'url(' + (mark ? logoMark : logoFull) + ')' }" aria-hidden="true"></span>
    </span>
</template>
