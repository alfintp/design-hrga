<script setup>
import { Plus, Search } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
</script>

<template>
    <div class="flex flex-col gap-6">
        <section class="flex flex-col gap-3" aria-labelledby="pv-t-1">
            <h2 id="pv-t-1" class="text-base">Varian</h2>
            <div class="flex flex-wrap items-center gap-3">
                <Button variant="default">Kirim dokumen</Button>
                <Button variant="outline">Simpan draf</Button>
                <Button variant="secondary">Lihat riwayat</Button>
                <Button variant="ghost">Batal</Button>
                <Button variant="destructive">Tolak dokumen</Button>
                <Button variant="link">Buka aturan cuti</Button>
            </div>
        </section>
        <section class="flex flex-col gap-3" aria-labelledby="pv-t-2">
            <h2 id="pv-t-2" class="text-base">Dengan ikon dan ukuran</h2>
            <div class="flex flex-wrap items-center gap-3">
                <Button variant="default"><Plus aria-hidden="true" />Tambah dokumen</Button>
                <Button variant="default" size="icon" aria-label="Cari dokumen"><Search aria-hidden="true" /></Button>
                <Button variant="outline" size="sm">Ukuran kecil</Button>
            </div>
        </section>
        <section class="flex flex-col gap-3" aria-labelledby="pv-t-3">
            <h2 id="pv-t-3" class="text-base">Nonaktif</h2>
            <div class="flex flex-wrap items-center gap-3">
                <Button variant="default" disabled>Kirim dokumen</Button>
                <Button variant="outline" disabled>Simpan draf</Button>
                <Button variant="destructive" disabled>Tolak dokumen</Button>
            </div>
            <p class="text-sm text-muted-foreground">Satu tombol utama per area. Label memakai kata kerja yang spesifik. Tombol nonaktif terlihat berbeda, bukan sekadar pudar.</p>
        </section>
    </div>
</template>
