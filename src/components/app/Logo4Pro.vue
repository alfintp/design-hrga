<script setup>
import logo4pro from "@/assets/logo-4pro.png";

/*
 * Logo 4PRO. Berwarna merah aslinya, juga di sidebar gelap. mono: satu warna mengikuti warna teks sekitarnya (untuk aksen,
 * tempat merah tidak terbaca). Tinggi lewat --l4-h pada elemen ini atau induknya. Gaya: src/design/themes/logo.css.
 */
defineProps({ mono: { type: Boolean, default: false } });
</script>

<template>
    <span class="ds-l4" :class="{ 'ds-l4--mono': mono }">
        <img class="ds-l4-img" :src="logo4pro" alt="4PRO" decoding="async" />
        <span class="ds-l4-mono" :style="{ '--l4-src': 'url(' + logo4pro + ')' }" aria-hidden="true"></span>
    </span>
</template>
