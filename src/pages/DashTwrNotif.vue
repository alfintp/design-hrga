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
 * Dua blok TWR di Dashboard Utama (Pages/Dashboard.vue aplikasi asli).
 * 1. Banner "Technical Work Request": laporan kerusakan fasilitas yang menunggu tindakan admin (hanya untuk admin TWR), memuat
 *    fasilitas, kategori, tindakan, jenis pengerjaan, dan plan dengan tenggatnya.
 * 2. "Delegated Tasks": tugas TWR yang didelegasikan kepada pengguna, dengan Mark as Completed (isi tanggal dan catatan) dan
 *    Dismiss for Now. Lima baris per halaman. Semua isi adalah data contoh.
 */
const toast = useToast();
const PER = 5;
const day = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const fmt = (d) => d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
const ACTION = { delegate: "Didelegasikan", vendor: "Pengerjaan Vendor", self: "Dikerjakan Sendiri" };

const notifs = [
    { id: 1, fas: "Conveyor gudang bahan baku", cat: "Mesin / Alat", act: "vendor", jenis: "Perbaikan", plans: [{ t: "Survei vendor", due: day(2), done: true }, { t: "Penggantian bearing", due: day(6) }, { t: "Uji jalan", due: day(8) }] },
    { id: 2, fas: "Pintu rolling door loading dock", cat: "Building dan Fasilitas", act: "delegate", jenis: "Perbaikan", plans: [{ t: "Pengecekan rel", due: day(1) }, { t: "Pelumasan dan setel", due: day(3) }] },
    { id: 3, fas: "AC ruang QC Pasuruan", cat: "Building dan Fasilitas", act: "self", jenis: "Perawatan", plans: [{ t: "Cuci filter dan evaporator", due: day(4) }] },
    { id: 4, fas: "Lampu area packing", cat: "Building dan Fasilitas", act: "delegate", jenis: "Penggantian", plans: [{ t: "Ganti 6 unit lampu", due: day(-1) }] },
    { id: 5, fas: "Mixer adonan line 2", cat: "Mesin / Alat", act: "vendor", jenis: "Perbaikan", plans: [{ t: "Cek gearbox", due: day(5) }, { t: "Ganti seal", due: day(9) }] },
    { id: 6, fas: "Pagar sisi timur", cat: "Building dan Fasilitas", act: "self", jenis: "Perbaikan", plans: [{ t: "Las dan cat ulang", due: day(10) }] },
    { id: 7, fas: "Genset cadangan", cat: "Mesin / Alat", act: "vendor", jenis: "Perawatan", plans: [{ t: "Servis berkala", due: day(12) }] },
];
const nPage = ref(1);
const nPages = computed(() => Math.max(1, Math.ceil(notifs.length / PER)));
const nView = computed(() => notifs.slice((nPage.value - 1) * PER, nPage.value * PER));
const first = (n) => n.plans.find((p) => !p.done) || n.plans[n.plans.length - 1];

const tasks = ref([
    { id: 1, fas: "Pintu rolling door loading dock", rusak: "Pintu macet saat dibuka, ada bunyi gesekan", act: "delegate", pelapor: "Karyawan contoh A", plans: [{ t: "Pengecekan rel", due: day(1) }, { t: "Pelumasan dan setel", due: day(3) }] },
    { id: 2, fas: "Lampu area packing", rusak: "Enam lampu mati di lini packing", act: "delegate", pelapor: "Karyawan contoh B", plans: [{ t: "Ganti 6 unit lampu", due: day(-1) }] },
    { id: 3, fas: "Keran wastafel lantai 2", rusak: "Keran bocor terus menetes", act: "self", pelapor: "Karyawan contoh C", plans: [{ t: "Ganti kran dan seal", due: day(2) }] },
]);
const tPage = ref(1);
const tPages = computed(() => Math.max(1, Math.ceil(tasks.value.length / PER)));
const tView = computed(() => tasks.value.slice((tPage.value - 1) * PER, tPage.value * PER));
const overdue = (t) => first(t).due < day(0);

const form = ref({ id: null, tgl: "", notes: "" });
const sel = ref(null);
const err = ref("");
const open = (t) => { sel.value = t; form.value = { id: t.id, tgl: fmt(day(0)), notes: "" }; err.value = ""; };
function submit() {
    if (!form.value.notes.trim()) { err.value = "Catatan wajib diisi."; return; }
    const t = sel.value;
    tasks.value = tasks.value.filter((x) => x.id !== t.id);
    if (tPage.value > tPages.value) tPage.value = tPages.value;
    sel.value = null;
    toast.push({ kind: "ok", title: "Laporan penyelesaian terkirim", description: t.fas + ". Data contoh, tidak tersimpan ke server." });
}
function dismiss(t) {
    tasks.value = tasks.value.filter((x) => x.id !== t.id);
    toast.push({ kind: "ok", title: "Disembunyikan sementara", description: t.fas + " akan muncul lagi pada kunjungan berikutnya. Data contoh." });
}
</script>

<template>
    <section class="ds-card mtct" aria-labelledby="twn-h">
        <div class="mtct-top">
            <div><h2 id="twn-h" class="da-h2">Technical Work Request</h2><p class="tk-sub">Laporan kerusakan fasilitas yang perlu ditindaklanjuti admin TWR.</p></div>
            <Badge variant="outline" class="ds-status" data-status="wait">{{ notifs.length }} Laporan</Badge>
        </div>
        <div class="mtct-tbl" role="region" aria-labelledby="twn-h" tabindex="0">
            <Table class="twn-t">
                <TableCaption class="sr-only">Laporan TWR yang menunggu tindakan admin. Data contoh.</TableCaption>
                <TableHeader><TableRow><TableHead scope="col">Fasilitas</TableHead><TableHead scope="col">Kategori</TableHead><TableHead scope="col">Tindakan</TableHead><TableHead scope="col">Pengerjaan</TableHead><TableHead scope="col">Plan / Tenggat</TableHead></TableRow></TableHeader>
                <TableBody>
                    <TableRow v-for="n in nView" :key="n.id">
                        <TableCell><b>{{ n.fas }}</b></TableCell>
                        <TableCell>{{ n.cat }}</TableCell>
                        <TableCell><Badge variant="outline" class="ds-status" data-status="info">{{ ACTION[n.act] }}</Badge></TableCell>
                        <TableCell>{{ n.jenis }}</TableCell>
                        <TableCell><span class="twn-plan">{{ first(n).t }}</span><span class="tk-sub"> / {{ fmt(first(n).due) }}</span><span v-if="n.plans.length > 1" class="tk-sub twn-more"> +{{ n.plans.length - 1 }} lagi</span></TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
        <div v-if="nPages > 1" class="mtct-pg">
            <p class="tk-sub" role="status">Halaman {{ nPage }} dari {{ nPages }}</p>
            <div>
                <Button type="button" variant="outline" size="sm" :disabled="nPage === 1" aria-label="Halaman sebelumnya" @click="nPage--"><ChevronLeft aria-hidden="true" /></Button>
                <span class="mtct-pn" aria-current="page">{{ nPage }} / {{ nPages }}</span>
                <Button type="button" variant="outline" size="sm" :disabled="nPage === nPages" aria-label="Halaman berikutnya" @click="nPage++"><ChevronRight aria-hidden="true" /></Button>
            </div>
        </div>
    </section>

    <section v-if="tasks.length" class="ds-card mtct" aria-labelledby="dlg-h">
        <div class="mtct-top">
            <div><h2 id="dlg-h" class="da-h2">Delegated Tasks</h2><p class="tk-sub">Tugas TWR yang didelegasikan kepada Anda.</p></div>
            <Badge variant="outline" class="ds-status" data-status="wait">{{ tasks.length }} Items</Badge>
        </div>
        <div class="mtct-tbl" role="region" aria-labelledby="dlg-h" tabindex="0">
            <Table class="twn-t">
                <TableCaption class="sr-only">Tugas TWR yang didelegasikan kepada Anda, dengan tenggat. Data contoh.</TableCaption>
                <TableHeader><TableRow><TableHead scope="col">Fasilitas</TableHead><TableHead scope="col">Kerusakan</TableHead><TableHead scope="col">Tindakan</TableHead><TableHead scope="col">Pelapor</TableHead><TableHead scope="col">Tenggat</TableHead><TableHead scope="col"><span class="sr-only">Aksi</span></TableHead></TableRow></TableHeader>
                <TableBody>
                    <TableRow v-for="t in tView" :key="t.id">
                        <TableCell><b>{{ t.fas }}</b></TableCell>
                        <TableCell class="mtct-rs">{{ t.rusak }}</TableCell>
                        <TableCell><Badge variant="outline" class="ds-status" data-status="info">{{ ACTION[t.act] }}</Badge></TableCell>
                        <TableCell>{{ t.pelapor }}</TableCell>
                        <TableCell class="whitespace-nowrap"><Badge variant="outline" class="ds-status" :data-status="overdue(t) ? 'bad' : 'wait'">{{ overdue(t) ? "Lewat " : "" }}{{ fmt(first(t).due) }}</Badge></TableCell>
                        <TableCell class="text-right twn-act"><Button type="button" size="sm" :aria-label="'Selesaikan tugas ' + t.fas" @click="open(t)"><Check aria-hidden="true" />Mark as Completed</Button><Button type="button" size="sm" variant="outline" :aria-label="'Sembunyikan sementara ' + t.fas" @click="dismiss(t)">Dismiss for Now</Button></TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
        <div v-if="tPages > 1" class="mtct-pg">
            <p class="tk-sub" role="status">Halaman {{ tPage }} dari {{ tPages }}</p>
            <div>
                <Button type="button" variant="outline" size="sm" :disabled="tPage === 1" aria-label="Halaman sebelumnya" @click="tPage--"><ChevronLeft aria-hidden="true" /></Button>
                <span class="mtct-pn" aria-current="page">{{ tPage }} / {{ tPages }}</span>
                <Button type="button" variant="outline" size="sm" :disabled="tPage === tPages" aria-label="Halaman berikutnya" @click="tPage++"><ChevronRight aria-hidden="true" /></Button>
            </div>
        </div>

        <DialogRoot :open="!!sel" @update:open="(v) => !v && (sel = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent v-if="sel" class="ds-dlg ds-dlg--vA" aria-describedby="dlg-d">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">Laporan Penyelesaian</DialogTitle><DialogDescription id="dlg-d" class="ds-dlg-desc">{{ sel.fas }}</DialogDescription></div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div class="ds-dlg-field"><Label for="dlg-t">Tanggal <span aria-hidden="true">*</span></Label><p id="dlg-t" class="twn-date">{{ form.tgl }}</p></div>
                    <div class="ds-dlg-field"><Label for="dlg-n">Catatan <span aria-hidden="true">*</span></Label><Textarea id="dlg-n" v-model="form.notes" rows="3" placeholder="Jelaskan pekerjaan yang telah dilakukan..." :aria-invalid="!!err" /><p v-if="err" class="ds-dlg-err" role="alert">{{ err }}</p></div>
                    <div class="ds-dlg-foot"><Button type="button" variant="outline" @click="sel = null">Batal</Button><Button type="button" @click="submit">Kirim Laporan</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </section>
</template>
