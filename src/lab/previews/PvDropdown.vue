<script setup>
import { ref } from "vue";
import { Label } from "@/components/ui/label";
import AppSelect from "@/components/app/AppSelect.vue";
import { JENIS_OPTIONS } from "../../pages/sample.js";

const value = ref("");
</script>

<template>
    <div class="grid max-w-md gap-1.5">
        <Label for="dd-jenis">Jenis dokumen</Label>
        <AppSelect id="dd-jenis" v-model="value" :options="JENIS_OPTIONS" empty-label="Semua jenis" />
        <p class="text-sm text-muted-foreground" role="status">Pilihan sekarang: {{ value || "semua jenis" }}</p>
        <p class="mt-2 text-sm text-muted-foreground">Dipakai di form dan di filter. Ketik untuk menyaring daftar, panah bawah membuka daftar, Enter memilih, Escape menutup.</p>
    </div>
</template>
