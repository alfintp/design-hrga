<script setup>
import { computed, ref } from "vue";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-vue-next";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/app/useToast.js";

/*
 * Tabel "Checklist Perbaikan" di Dashboard Utama (blok MTC Pending Tasks di Pages/Dashboard.vue aplikasi asli, datanya dari
 * DashboardController::getMtcPendingTasks). Tugas perbaikan yang ditugaskan kepada pengguna dari butir NOT OK, diurutkan menurut
 * tenggat, lima baris per halaman. Tombol Finish membuka dialog Selesaikan Tugas. Semua isi adalah data contoh.
 */
const toast = useToast();
const PER = 5;
const day = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const tasks = ref([
    { id: 1, cat: "Genset", comp: "Oli mesin", crit: "Level oli di antara batas minimum dan maksimum", reason: "Level oli di bawah batas minimum", due: day(-3) },
    { id: 2, cat: "Pompa air", comp: "Tekanan keluaran", crit: "Tekanan stabil sesuai standar pompa", reason: "Tekanan turun saat beban penuh", due: day(-1) },
    { id: 3, cat: "Genset", comp: "Aki dan terminal", crit: "Terminal bersih, tidak berkarat", reason: "Terminal berkarat, perlu dibersihkan", due: day(1) },
    { id: 4, cat: "Panel listrik", comp: "Kabel dan sambungan", crit: "Sambungan kencang, tanpa bekas panas", reason: "Ada bekas panas pada satu sambungan", due: day(2) },
    { id: 5, cat: "AC ruang kerja", comp: "Filter udara", crit: "Filter bersih dari debu", reason: "Filter kotor, aliran udara lemah", due: day(4) },
    { id: 6, cat: "Pompa air", comp: "Seal dan sambungan pipa", crit: "Tidak ada rembesan", reason: "Rembesan kecil di sambungan pipa", due: day(6) },
    { id: 7, cat: "Lift barang", comp: "Rem darurat", crit: "Rem menahan beban uji", reason: "Rem terasa longgar saat uji", due: day(9) },
]);
const sorted = computed(() => [...tasks.value].sort((a, b) => a.due - b.due));
const today = day(0);
const overdue = (t) => t.due < today;
const fmt = (d) => d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });

const page = ref(1);
const pages = computed(() => Math.max(1, Math.ceil(sorted.value.length / PER)));
const view = computed(() => sorted.value.slice((page.value - 1) * PER, page.value * PER));
const from = computed(() => (sorted.value.length ? (page.value - 1) * PER + 1 : 0));
const to = computed(() => Math.min(page.value * PER, sorted.value.length));

const sel = ref(null);
const notes = ref("");
const open = (t) => { sel.value = t; notes.value = ""; };
function done() {
    const t = sel.value;
    tasks.value = tasks.value.filter((x) => x.id !== t.id);
    if (page.value > pages.value) page.value = pages.value;
    sel.value = null;
    toast.push({ kind: "ok", title: "Tugas ditandai selesai", description: t.comp + " / " + t.cat + ". Data contoh, tidak tersimpan ke server." });
}
</script>

<template>
    <section v-if="tasks.length" class="ds-card mtct" aria-labelledby="mtct-h">
        <div class="mtct-top">
            <h2 id="mtct-h" class="da-h2">Checklist Perbaikan</h2>
            <Badge variant="outline" class="ds-status" data-status="wait">{{ tasks.length }} Tasks</Badge>
        </div>
        <div class="mtct-tbl" role="region" aria-labelledby="mtct-h" tabindex="0">
            <Table class="mtct-t">
                <TableCaption class="sr-only">Tugas perbaikan yang ditugaskan kepada Anda, diurutkan menurut tenggat</TableCaption>
                <TableHeader><TableRow><TableHead scope="col">Status & Kategori</TableHead><TableHead scope="col">Komponen</TableHead><TableHead scope="col">Kriteria</TableHead><TableHead scope="col">Alasan / Catatan</TableHead><TableHead scope="col">Tenggat</TableHead><TableHead scope="col" class="text-right">Aksi</TableHead></TableRow></TableHeader>
                <TableBody>
                    <TableRow v-for="t in view" :key="t.id">
                        <TableCell><Badge variant="outline" class="ds-status" :data-status="overdue(t) ? 'bad' : 'wait'">{{ overdue(t) ? "OVERDUE" : "NEW TASK" }}</Badge><span class="tk-sub mtct-cat">{{ t.cat }}</span></TableCell>
                        <TableCell><b>{{ t.comp }}</b></TableCell>
                        <TableCell>{{ t.crit }}</TableCell>
                        <TableCell class="mtct-rs">"{{ t.reason }}"</TableCell>
                        <TableCell class="whitespace-nowrap"><Badge variant="outline" class="ds-status" :data-status="overdue(t) ? 'bad' : 'info'">{{ fmt(t.due) }}</Badge></TableCell>
                        <TableCell class="text-right"><Button type="button" size="sm" :aria-label="'Selesaikan tugas ' + t.comp + ', ' + t.cat" @click="open(t)"><Check aria-hidden="true" />Finish</Button></TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
        <div v-if="pages > 1" class="mtct-pg">
            <p class="tk-sub" role="status">Menampilkan {{ from }} sampai {{ to }} dari {{ sorted.length }} tugas</p>
            <div>
                <Button type="button" variant="outline" size="sm" :disabled="page === 1" aria-label="Halaman sebelumnya" @click="page--"><ChevronLeft aria-hidden="true" /></Button>
                <span class="mtct-pn" aria-current="page">{{ page }} / {{ pages }}</span>
                <Button type="button" variant="outline" size="sm" :disabled="page === pages" aria-label="Halaman berikutnya" @click="page++"><ChevronRight aria-hidden="true" /></Button>
            </div>
        </div>

        <DialogRoot :open="!!sel" @update:open="(v) => !v && (sel = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent v-if="sel" class="ds-dlg ds-dlg--vA" aria-describedby="mtct-d">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">Selesaikan Tugas</DialogTitle><DialogDescription id="mtct-d" class="ds-dlg-desc">{{ sel.comp }} / {{ sel.cat }}</DialogDescription></div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div class="ds-dlg-field"><Label for="mtct-n">Catatan Penyelesaian (opsional)</Label><Textarea id="mtct-n" v-model="notes" rows="3" placeholder="Apa yang sudah dilakukan..." /></div>
                    <div class="ds-dlg-foot"><Button type="button" variant="outline" @click="sel = null">Batal</Button><Button type="button" @click="done">Tandai Selesai</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </section>
</template>
