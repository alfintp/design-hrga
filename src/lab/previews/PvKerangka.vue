<script setup>
import { computed, ref } from "vue";
import AppShell from "@/components/app/AppShell.vue";
import { NAV } from "@/components/app/nav.js";
import { sel } from "@/design/theme.js";

const active = ref("dash");
const name = computed(() => NAV.flatMap((g) => g.items).find((i) => i.id === active.value)?.t ?? "");
</script>

<template>
    <AppShell v-model:active="active" :group-variant="sel.gr">
        <div class="flex flex-col gap-1">
            <p class="text-sm text-muted-foreground">Menu / {{ name }}</p>
            <h2 class="text-xl">{{ name }}</h2>
            <p class="max-w-prose text-sm text-muted-foreground">
                Halaman contoh. Isi tiap halaman belum dibuat, bagian ini hanya memperlihatkan sidebar, grup menu, penanda aktif, dan header. Tekan Ctrl+K untuk mencari menu: daftar langsung muncul di bawah kolom, panah untuk memilih, Enter untuk membuka.
            </p>
        </div>
    </AppShell>
</template>
