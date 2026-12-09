<script setup>
import { computed, ref } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import AppFilterBar from "@/components/app/AppFilterBar.vue";
import { JENIS_OPTIONS, ROWS, STATUS_LABEL, STATUS_OPTIONS } from "../../pages/sample.js";

const filter = ref({ q: "", jenis: "", status: "" });
const filtered = computed(() =>
    ROWS.filter(
        (r) =>
            (!filter.value.jenis || r.jenis === filter.value.jenis) &&
            (!filter.value.status || r.status === filter.value.status) &&
            (!filter.value.q || (r.no + " " + r.pemohon).toLowerCase().includes(filter.value.q.toLowerCase()))
    )
);
</script>

<template>
    <div class="flex flex-col gap-4">
        <AppFilterBar v-model="filter" :jenis-options="JENIS_OPTIONS" :status-options="STATUS_OPTIONS" :result-count="filtered.length" />
        <ul v-if="filtered.length" class="ds-card divide-y overflow-hidden">
            <li v-for="r in filtered" :key="r.no" class="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 text-sm">
                <Badge variant="outline" class="ds-status" :data-status="r.status">{{ STATUS_LABEL[r.status] }}</Badge>
                <span class="font-semibold tabular-nums">{{ r.no }}</span>
                <span>{{ r.jenis }}</span>
                <span class="text-muted-foreground">{{ r.pemohon }}</span>
            </li>
        </ul>
        <div v-else class="ds-card px-5 py-8 text-center">
            <p class="font-semibold">Tidak ada dokumen yang cocok</p>
            <p class="mx-auto mb-3 max-w-md text-sm text-muted-foreground">Kata kunci atau filter terlalu sempit. Hapus salah satu filter untuk melihat lebih banyak dokumen.</p>
            <Button variant="outline" @click="filter = { q: '', jenis: '', status: '' }">Setel ulang filter</Button>
        </div>
    </div>
</template>
