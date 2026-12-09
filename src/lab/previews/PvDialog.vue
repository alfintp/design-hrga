<script setup>
import { ref } from "vue";
import { ThumbsDown, ThumbsUp, Trash2 } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import AppDialog from "@/components/app/AppDialog.vue";
import { sel } from "@/design/theme.js";

const open = ref(false);
const kind = ref("setuju");
const result = ref("");
const fail = ref(false);
function openDlg(k) {
    kind.value = k;
    open.value = true;
}
function onConfirm({ kind: k, reason }) {
    result.value = { setuju: "Dokumen DOK-0001 (contoh) disetujui.", tolak: "Dokumen DOK-0001 (contoh) ditolak. Alasan: " + reason, hapus: "Draf contoh dihapus." }[k];
}
</script>

<template>
    <div class="flex flex-col gap-3">
        <div class="flex flex-wrap items-center gap-3">
            <Button variant="default" @click="openDlg('setuju')"><ThumbsUp aria-hidden="true" />Setujui dokumen contoh</Button>
            <Button variant="destructive" @click="openDlg('tolak')"><ThumbsDown aria-hidden="true" />Tolak dokumen contoh</Button>
            <Button variant="destructive" @click="openDlg('hapus')"><Trash2 aria-hidden="true" />Hapus draf contoh</Button>
        </div>
        <label class="flex min-h-11 cursor-pointer items-center gap-3 text-sm"><input v-model="fail" type="checkbox" class="h-5 w-5" />Simulasikan gagal menyimpan</label>
        <p v-if="result" class="text-sm font-semibold" role="status">{{ result }}</p>
        <p class="text-sm text-muted-foreground">Klik salah satu tombol untuk membuka. Menolak mewajibkan alasan. Escape menutup dan fokus kembali ke tombol yang membuka. Berhasil: dialog menutup dan hasil tampil di atas. Gagal (centang kotak di atas): dialog tetap terbuka dengan pesan galat dan tombol Coba lagi.</p>
        <AppDialog v-model="open" :kind="kind" :variant="sel.dlg" :simulate-fail="fail" target="dokumen DOK-0001 (contoh)" @confirm="onConfirm" />
    </div>
</template>
