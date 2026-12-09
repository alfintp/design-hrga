<script setup>
import { Button } from "@/components/ui/button";
import ToastHost from "@/components/app/ToastHost.vue";
import { useToast } from "@/components/app/useToast.js";
import { sel } from "@/design/theme.js";

const toast = useToast();
let undone = 0;
function show(kind) {
    if (kind === "ok") toast.push({ kind: "ok", title: "Dokumen terkirim", description: "Atasan akan menerima pemberitahuan. Status berubah menjadi Menunggu." });
    if (kind === "bad") toast.push({ kind: "bad", title: "Dokumen gagal dikirim", description: "Server tidak merespons. Isian tetap tersimpan. Coba kirim lagi." });
    if (kind === "undo")
        toast.push({
            kind: "info",
            title: "Dokumen DOK-0002 dipindah ke Selesai",
            action: { label: "Urungkan", onClick: () => toast.push({ kind: "ok", title: "Pemindahan dibatalkan (" + ++undone + "x)" }) },
        });
    if (kind === "info") toast.push({ kind: "info", title: "Draf tersimpan otomatis" });
    if (kind === "wait") toast.push({ kind: "wait", title: "Sesi hampir berakhir", description: "Simpan pekerjaan Anda. Sesi berakhir dalam 5 menit." });
}
</script>

<template>
    <div class="flex flex-col gap-3">
        <div class="flex flex-wrap items-center gap-3">
            <Button variant="outline" @click="show('ok')">Tampilkan toast berhasil</Button>
            <Button variant="outline" @click="show('bad')">Tampilkan toast gagal</Button>
            <Button variant="outline" @click="show('undo')">Tampilkan toast dengan Urungkan</Button>
            <Button variant="outline" @click="show('wait')">Tampilkan toast perlu perhatian</Button>
            <Button variant="outline" @click="show('info')">Tampilkan toast info</Button>
            <Button variant="ghost" @click="toast.clear()">Tutup semua</Button>
        </div>
        <div class="lab-screen" aria-label="Gambaran layar untuk posisi toast">
            <p class="lab-screen-t">Gambaran layar (data contoh). Di aplikasi, toast menempel ke jendela.</p>
            <ToastHost contained :variant="sel.tst" :position="sel.tps" />
        </div>
        <p class="text-sm text-muted-foreground">Hilang sendiri setelah beberapa detik, berhenti bila disentuh atau difokus. Toast gagal dibacakan langsung (role=alert).</p>
    </div>
</template>

<style scoped>
.lab-screen { position: relative; min-height: 340px; border: 1px dashed hsl(var(--input)); border-radius: var(--r-card); background: hsl(var(--card)); overflow: hidden; }
.lab-screen-t { margin: 12px; font-size: 13px; color: hsl(var(--muted-foreground)); }
</style>
