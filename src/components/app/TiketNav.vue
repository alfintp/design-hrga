<script setup>
import { computed } from "vue";
import { ClipboardList, Plus } from "lucide-vue-next";
import { hrefFor, routerState } from "@/shims/router-state.js";
import { hitung } from "@/pages/tiket.js";

/*
 * Menu Ticketing di semua halaman Hubungi IT: Buat Laporan dan Riwayat Laporan, satu klik pindah halaman.
 * Halaman detail tiket dianggap bagian dari Riwayat Laporan. Titik pada Riwayat Laporan berarti ada tiket dengan pembaruan baru.
 */
const id = computed(() => routerState.path.split("/")[2]);
const items = computed(() => [
    { id: "tiket-buat", label: "Buat Laporan", icon: Plus, on: id.value === "tiket-buat" },
    { id: "tiket-saya", label: "Riwayat Laporan", icon: ClipboardList, on: id.value === "tiket-saya" || id.value === "tiket-detail", dot: hitung().perhatian },
]);
</script>

<template>
    <nav class="tk-nav" aria-label="Menu Ticketing IT">
        <a v-for="it in items" :key="it.id" class="tk-nav-i" :href="hrefFor('/halaman/' + it.id)" :aria-current="it.on ? 'page' : undefined">
            <component :is="it.icon" aria-hidden="true" />{{ it.label }}
            <span v-if="it.dot > 0" class="tk-dot" aria-hidden="true"></span><span v-if="it.dot > 0" class="sr-only">({{ it.dot }} tiket ada pembaruan)</span>
        </a>
    </nav>
</template>
