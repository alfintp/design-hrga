<script setup>
import { ref } from "vue";
import AppPagination from "@/components/app/AppPagination.vue";
import { sel } from "@/design/theme.js";

const page = ref(2);
const size = ref(10);
</script>

<template>
    <div class="flex flex-col gap-3">
        <div class="ds-card overflow-hidden">
            <AppPagination v-model="page" v-model:page-size="size" :total="47" :variant="sel.pgn" />
        </div>
        <p class="text-sm text-muted-foreground">Total 47 adalah angka contoh. Halaman aktif ditandai warna aksen dan aria-current, tombol di ujung nonaktif.</p>
    </div>
</template>
