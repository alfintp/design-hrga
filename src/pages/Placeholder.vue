<script setup>
import { computed } from "vue";
import { NAV } from "@/components/app/nav.js";
import PageHeader from "@/components/app/PageHeader.vue";
import { hrefFor, routerState } from "@/shims/router-state.js";

/*
 * Halaman untuk menu yang belum punya contoh. Menyebut dengan jelas bahwa isinya belum dibuat, dan memberi satu langkah:
 * menuju halaman yang sudah ada.
 */
const id = computed(() => routerState.path.split("/")[2]);
// halaman tujuan yang bukan menu sidebar
const EXTRA = { erpsc: "Supply Chain: Procurement" };
const name = computed(() => NAV.flatMap((g) => g.items).find((i) => i.id === id.value)?.t ?? EXTRA[id.value] ?? "Halaman");
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :crumb="'Menu / ' + name" :title="name" description="Halaman contoh. Isi halaman ini belum dibuat di lab desain." />
        <div class="ds-card px-5 py-10 text-center">
            <h2 class="mb-1.5 text-base">Belum ada contoh untuk {{ name }}</h2>
            <p class="mx-auto mb-4 max-w-md text-muted-foreground">Menu ini ditampilkan supaya struktur sidebar sama dengan aplikasi. Contoh halaman yang sudah ada: Dashboard, Pending Approvals, dan Buat Dokumen.</p>
            <div class="flex flex-wrap justify-center gap-3 text-sm font-semibold">
                <a class="underline underline-offset-4" :href="hrefFor('/halaman/dash')">Dashboard</a>
                <a class="underline underline-offset-4" :href="hrefFor('/halaman/pending')">Pending Approvals</a>
                <a class="underline underline-offset-4" :href="hrefFor('/halaman/doc')">Buat Dokumen</a>
            </div>
        </div>
    </div>
</template>
