<script setup>
import logoFull from "@/assets/logo-lsi.png";
import logoMark from "@/assets/logo-lsi-lambang.png";

/*
 * Logo Ladang Sehat Indonesia.
 * Berwarna di latar terang. Di latar gelap, logo dipakai sebagai satu warna
 * (warna teks sekitarnya), diatur oleh src/design/themes/logo.css.
 * mark: hanya lambang (untuk sidebar mode ikon).
 * mono: paksa satu warna (panel berlatar aksen).
 * color: paksa warna asli di semua tema, termasuk Dark (untuk watermark).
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
        <span class="ds-bl-mono" :style="{ '--bl-src': 'url(' + (mark ? logoMark : logoFull) + ')' }" aria-hidden="true"></span>
    </span>
</template>
