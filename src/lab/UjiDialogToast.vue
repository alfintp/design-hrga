<script setup>
import { ref } from "vue";
import AppDialog from "@/components/app/AppDialog.vue";
import { useToast } from "@/components/app/useToast.js";
import { sel } from "@/design/theme.js";

/*
 * Tombol uji di panel Opsi (mode Halaman penuh), supaya dialog dan toast bisa dicoba langsung tanpa mencari tombol di halaman.
 * mode "dialog": setujui, tolak (alasan wajib), hapus draf, dengan pilihan simulasi gagal menyimpan (dialog tetap terbuka, pesan galat tampil).
 * mode "toast": berhasil, gagal, perlu perhatian, info, dan toast dengan Urungkan.
 * Emit "buka" saat dialog dibuka, supaya panel Opsi menutup dan dialog tidak tertutup panel. Gaya netral seperti panel Opsi.
 */
const props = defineProps({ mode: { type: String, required: true } });
const emit = defineEmits(["buka"]);

const toast = useToast();
const dlgOpen = ref(false);
const dlgKind = ref("setuju");
const fail = ref(false);
let undone = 0;

function bukaDialog(k) {
    dlgKind.value = k;
    dlgOpen.value = true;
    emit("buka");
}
function onConfirm({ kind, reason }) {
    if (kind === "setuju") toast.push({ kind: "ok", title: "Dokumen DOK-0001 disetujui (contoh)", description: "Pemohon akan menerima pemberitahuan." });
    if (kind === "tolak") toast.push({ kind: "ok", title: "Dokumen DOK-0001 ditolak (contoh)", description: "Alasan: " + reason });
    if (kind === "hapus") toast.push({ kind: "ok", title: "Draf contoh dihapus" });
}
function pushToast(k) {
    if (k === "ok") toast.push({ kind: "ok", title: "Dokumen terkirim", description: "Atasan akan menerima pemberitahuan. Status berubah menjadi Menunggu." });
    if (k === "bad") toast.push({ kind: "bad", title: "Dokumen gagal dikirim", description: "Server tidak merespons. Isian tetap tersimpan. Coba kirim lagi." });
    if (k === "wait") toast.push({ kind: "wait", title: "Sesi hampir berakhir", description: "Simpan pekerjaan Anda. Sesi berakhir dalam 5 menit." });
    if (k === "info") toast.push({ kind: "info", title: "Draf tersimpan otomatis" });
    if (k === "undo")
        toast.push({
            kind: "info",
            title: "Dokumen DOK-0002 dipindah ke Selesai",
            action: { label: "Urungkan", onClick: () => toast.push({ kind: "ok", title: "Pemindahan dibatalkan (" + ++undone + "x)" }) },
        });
}
</script>

<template>
    <div class="ut">
        <template v-if="props.mode === 'dialog'">
            <p class="ut-t">Coba dialog</p>
            <div class="ut-row">
                <button type="button" class="ut-btn" @click="bukaDialog('setuju')">Setujui dokumen</button>
                <button type="button" class="ut-btn" @click="bukaDialog('tolak')">Tolak dokumen</button>
                <button type="button" class="ut-btn" @click="bukaDialog('hapus')">Hapus draf</button>
            </div>
            <label class="ut-chk"><input v-model="fail" type="checkbox" />Simulasikan gagal menyimpan</label>
            <p class="ut-h">Berhasil: dialog menutup dan toast hijau muncul. Gagal: dialog tetap terbuka dengan pesan galat merah dan tombol Coba lagi. Panel ini menutup sendiri supaya dialog terlihat utuh.</p>
            <AppDialog v-model="dlgOpen" :kind="dlgKind" :variant="sel.dlg" :simulate-fail="fail" target="dokumen DOK-0001 (contoh)" @confirm="onConfirm" />
        </template>
        <template v-else>
            <p class="ut-t">Coba toast</p>
            <div class="ut-row">
                <button type="button" class="ut-btn" @click="pushToast('ok')">Berhasil</button>
                <button type="button" class="ut-btn" @click="pushToast('bad')">Gagal</button>
                <button type="button" class="ut-btn" @click="pushToast('wait')">Perlu perhatian</button>
                <button type="button" class="ut-btn" @click="pushToast('info')">Info</button>
                <button type="button" class="ut-btn" @click="pushToast('undo')">Dengan Urungkan</button>
                <button type="button" class="ut-btn" @click="toast.clear()">Tutup semua</button>
            </div>
        </template>
    </div>
</template>

<style scoped>
.ut { display: flex; flex-direction: column; gap: 8px; margin: 4px 0 8px; padding: 10px 12px; border: 1px dashed #6b7480; border-radius: 8px; background: #f4f5f7; color: #1b1f24; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 14px; line-height: 1.5; }
.ut-t { margin: 0; font-weight: 600; }
.ut-row { display: flex; flex-wrap: wrap; gap: 6px; }
.ut-btn { min-height: 44px; padding: 0 12px; border: 1px solid #1b1f24; border-radius: 6px; background: #fff; color: #1b1f24; font: inherit; font-weight: 500; cursor: pointer; }
.ut-btn:hover { background: #e4e7eb; }
.ut-btn:focus-visible { outline: 3px solid #0b6bb5; outline-offset: 2px; }
.ut-chk { display: flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer; }
.ut-chk input { width: 20px; height: 20px; accent-color: #1b1f24; }
.ut-h { margin: 0; color: #4b535e; font-size: 13px; }
</style>
