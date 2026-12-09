<script setup>
import { computed, ref } from "vue";
import AppTabs from "@/components/app/AppTabs.vue";
import { ROWS } from "../../pages/sample.js";

const tab = ref("wait");
const tabs = computed(() => [
    { value: "wait", label: "Menunggu", count: ROWS.filter((r) => r.status === "wait").length },
    { value: "done", label: "Selesai", count: ROWS.filter((r) => r.status !== "wait").length },
]);
</script>

<template>
    <div class="flex flex-col gap-3">
        <AppTabs v-model="tab" :tabs="tabs" label="Status dokumen">
            <template #wait><p class="text-sm">Dokumen yang menunggu keputusan Anda: {{ tabs[0].count }} dokumen contoh.</p></template>
            <template #done><p class="text-sm">Dokumen yang sudah disetujui atau ditolak: {{ tabs[1].count }} dokumen contoh.</p></template>
        </AppTabs>
        <p class="text-sm text-muted-foreground">Panah kiri dan kanan berpindah tab, hanya tab aktif yang bisa difokus. Angka di tab adalah jumlah data contoh.</p>
    </div>
</template>
