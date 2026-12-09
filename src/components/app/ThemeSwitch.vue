<script setup>
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import { currentMode } from "@/design/themeMode.js";
import ThemeChoices from "./ThemeChoices.vue";

/*
 * Ikon tema untuk halaman masuk (tidak ada menu pengguna di sana). Ikon menunjukkan tema aktif (matahari untuk Light,
 * bulan untuk Dark, matahari terbenam untuk Warm). Saat diklik muncul pilihan Light, Dark, Warm.
 * Di aplikasi, pilihan yang sama ada di menu pengguna pada header (AppHeader).
 */
</script>

<template>
    <PopoverRoot>
        <PopoverTrigger as-child>
            <button type="button" class="ds-icon-btn" aria-label="Pilih tema tampilan" title="Pilih tema tampilan">
                <component :is="currentMode.icon" aria-hidden="true" />
            </button>
        </PopoverTrigger>
        <PopoverPortal>
            <PopoverContent class="ds-pop ds-ts-pop" align="end" :side-offset="6">
                <p class="ds-pop-title">Tema tampilan</p>
                <ThemeChoices />
            </PopoverContent>
        </PopoverPortal>
    </PopoverRoot>
</template>
