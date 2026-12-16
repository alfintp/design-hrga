<script setup>
import { computed, ref } from "vue";
import { Eye, Search } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AppSelect from "@/components/app/AppSelect.vue";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppTabs from "@/components/app/AppTabs.vue";
import { hrefFor } from "@/shims/router-state.js";

/*
 * Tab "Dashboard QAQC" di Management Dashboard (Pages/Dashboard.vue di aplikasi asli, judul isi "Dashboard Analisa QAQC"):
 * ringkasan data Reject dan Waste untuk periode dan lokasi yang dipilih di kepala halaman. Dua sub-tab. Summary Reject: ringkasan
 * per form (total berat, total unit, jumlah kejadian) lalu tabel Source, Jenis Barang, Tanggal, Shift, Form, Operator / Panelis,
 * Kode Batch, Qty (gr), Qty (pcs). Summary Waste: satu tabel per form checksheet produksi, kolomnya mengikuti jenis form
 * (extru dan cetak, packing cookies, packing noodle dan pasta, bumbu, mixing cookies), dengan tombol lihat detail. Data contoh.
 */
const props = defineProps({
    pLabel: { type: String, required: true },
    wLabel: { type: String, required: true },
    wilayah: { type: String, default: "all" },
    periode: { type: String, default: "6" },
    // "reject" atau "waste": dipakai tab Dashboard Produksi yang memuat satu bagian saja, tanpa judul dan sub-tab
    only: { type: String, default: "" },
});
const sub = ref(props.only || "reject");
const fmt = (n) => Number(n).toLocaleString("id-ID", { maximumFractionDigits: 1 });
const OPR = ["Operator contoh A", "Operator contoh B", "Operator contoh C", "Operator contoh D"];
const PAN = ["Panelis contoh A", "Panelis contoh B", "Panelis contoh C"];
// tanggal contoh tersebar mundur dari 7 Des 2026, satu baris per kira-kira 12 hari; bulan = selisih bulan dari sekarang
const tgl = (i) => { const d = new Date(2026, 11, 7 - i * 12); return { text: d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }), bulan: Math.floor((i * 12) / 30) }; };
const lokOf = (i) => (i % 3 === 0 ? "psn" : "sby");
const inScope = (r) => r.bulan < Number(props.periode) && (props.wilayah === "all" || r.lok === props.wilayah);

/* ===== Summary Reject ===== */
const REJECT = [
    ["QAQC", "WIP Mie", "Analisa WIP Noodle & Spaghetti", "Panelis", 1840, 0], ["QAQC", "WIP Pasta", "Analisa WIP Pasta", "Panelis", 2260, 0], ["QAQC", "Cookies cokelat 500 gram", "Disposisi QAQC", "Operator", 0, 96],
    ["QAQC", "Mie kering 200 gram", "Releasing Produk", "Panelis", 0, 240], ["Produksi", "Mie basah", "Check Sheet Mixing Mie", "Operator", 980, 0], ["QAQC", "WIP Pasta", "Analisa WIP Pasta", "Panelis", 1520, 0],
    ["QAQC", "Pasta spaghetti 500 gram", "Disposisi QAQC", "Operator", 0, 54], ["Produksi", "Cookies keju 250 gram", "Check Sheet Mixing Cookies Blackmond", "Operator", 760, 0], ["QAQC", "WIP Mie", "Analisa WIP Noodle & Spaghetti", "Panelis", 2100, 0],
    ["QAQC", "Cookies keju 250 gram", "Releasing Produk", "Panelis", 0, 130], ["Produksi", "Pasta", "Check Sheet Mixing Cetak Pasta", "Operator", 1320, 0], ["QAQC", "Tepung mocaf 1 kg", "Disposisi QAQC", "Operator", 0, 28],
    ["QAQC", "WIP Pasta", "Analisa WIP Pasta", "Panelis", 1780, 0], ["Produksi", "Mie basah", "Check Sheet Mixing Mie", "Operator", 1140, 0], ["QAQC", "Mie kering 200 gram", "Releasing Produk", "Panelis", 0, 310],
];
const rejectRows = computed(() => REJECT.map(([source, jenis, form, who, gr, pcs], i) => {
    const t = tgl(i);
    return { id: i, source, jenis, kat: jenis.split(" ")[0], tanggal: t.text, bulan: t.bulan, lok: lokOf(i), shift: (i % 3) + 1, form, who: who === "Panelis" ? PAN[i % 3] : OPR[i % 4], batch: "B" + (2611 - i) + "-" + String(100 + i * 7), gr, pcs };
}).filter(inScope));
const rjKat = ref(""), rjForm = ref(""), rjProd = ref(""), rjQ = ref("");
const opt = (arr) => [...new Set(arr)].map((v) => ({ value: v, label: v }));
const rjShown = computed(() => rejectRows.value.filter((r) => (!rjKat.value || r.kat === rjKat.value) && (!rjForm.value || r.form === rjForm.value) && (!rjProd.value || r.jenis === rjProd.value) && (!rjQ.value.trim() || (r.batch + " " + r.who + " " + r.jenis).toLowerCase().includes(rjQ.value.trim().toLowerCase()))));
const totals = computed(() => {
    const g = {};
    rjShown.value.forEach((r) => { g[r.form] ||= { gr: 0, pcs: 0, count: 0 }; g[r.form].gr += r.gr; g[r.form].pcs += r.pcs; g[r.form].count++; });
    return Object.entries(g);
});

/* ===== Summary Waste ===== */
const WASTE = [
    { form: "Check Sheet Mixing Mie", head: ["Waste Extru", "Waste Cetak", "Hasil Cetak (pcs)"], plant: "sby", list: "sbyapp", rows: [["Mie basah", 38, 22, 1240], ["Mie kering", 41, 18, 1380], ["Mie basah", 29, 31, 1110]] },
    { form: "Data Material Packing Cookies", head: ["Waste Kemasan (pcs)", "Waste Sacun (pcs)", "Waste Tray (pcs)", "Hasil Produksi (pcs)"], plant: "sby", list: "sbyapp", rows: [["Cookies cokelat 500 gram", 14, 6, 9, 2400], ["Cookies keju 250 gram", 8, 4, 5, 1860]] },
    { form: "Data Material Packing Noodle & Pasta", head: ["Waste Kemasan (pcs)", "Waste Sapuan (gr)", "Qty (pcs)"], plant: "psn", list: "psnapp", rows: [["Mie kering 200 gram", 22, 540, 3120], ["Pasta spaghetti 500 gram", 17, 410, 2480], ["Mie kering 200 gram", 25, 620, 2950]] },
    { form: "Formulir Filling dan Packing Bumbu", head: ["Waste Kemasan (pcs)", "Hasil Produksi (pcs)"], plant: "psn", list: "psnapp", rows: [["Bumbu tabur original", 19, 5200], ["Bumbu tabur balado", 12, 4780]] },
    { form: "Check Sheet Mixing Cookies Blackmond", head: ["Sisa Adonan (gr)", "Waste Sapuan (gr)"], plant: "sby", list: "sbyapp", rows: [["Cookies cokelat 500 gram", 320, 140], ["Cookies cokelat 500 gram", 280, 165]] },
];
const wsForm = ref(""), wsProd = ref(""), wsQ = ref("");
const wasteAll = computed(() => { let n = 0; return WASTE.filter((g) => props.wilayah === "all" || g.plant === props.wilayah).map((g) => ({
    ...g,
    rows: g.rows.map(([produk, ...vals], i) => { const t = tgl(n++ % 12); return { id: g.form + i, produk, vals, tanggal: t.text, bulan: t.bulan, shift: (i % 3) + 1, who: OPR[i % 4] }; }).filter((r) => r.bulan < Number(props.periode)),
})).filter((g) => g.rows.length); });
const wasteGroups = computed(() => wasteAll.value.filter((g) => !wsForm.value || g.form === wsForm.value).map((g) => ({ ...g, rows: g.rows.filter((r) => (!wsProd.value || r.produk === wsProd.value) && (!wsQ.value.trim() || (r.produk + " " + r.who).toLowerCase().includes(wsQ.value.trim().toLowerCase()))) })).filter((g) => g.rows.length));
</script>

<template>
    <div :class="['flex flex-col gap-5 pt-1', only && 'dq-only']">
        <div v-if="!only"><h2 class="da-h2">Dashboard Analisa QAQC</h2><p class="tk-sub">Ringkasan data Reject dan Waste periode {{ pLabel }}, {{ wLabel }}.</p></div>

        <AppTabs v-model="sub" :tabs="[{ value: 'reject', label: 'Summary Reject' }, { value: 'waste', label: 'Summary Waste' }]" label="Ringkasan QAQC">
            <template #default="{ value }">
                <div v-if="value === 'reject'" class="flex flex-col gap-4 pt-1">
                    <div><h3 class="prf-h">Data Summary Reject</h3><p class="tk-sub">Data reject dari form QAQC (WIP Pasta, WIP Noodle dan Spaghetti, Disposisi, Releasing Produk).</p></div>
                    <div class="ds-card dd-flt-g dq-flt">
                        <div class="tk-fld"><Label for="dq-rk">Kategori Barang</Label><AppSelect id="dq-rk" v-model="rjKat" :options="opt(rejectRows.map((r) => r.kat))" empty-label="Semua Kategori" /></div>
                        <div class="tk-fld"><Label for="dq-rf">Sumber Laporan (Form)</Label><AppSelect id="dq-rf" v-model="rjForm" :options="opt(rejectRows.map((r) => r.form))" empty-label="Semua Laporan" /></div>
                        <div class="tk-fld"><Label for="dq-rp">Kategori Produk</Label><AppSelect id="dq-rp" v-model="rjProd" :options="opt(rejectRows.map((r) => r.jenis))" empty-label="Semua Produk" /></div>
                        <div class="tk-fld"><Label for="dq-rq">Pencarian Custom</Label><div class="ds-flt-search"><Search aria-hidden="true" /><Input id="dq-rq" v-model="rjQ" type="search" placeholder="Ketik batch, operator, dll..." /></div></div>
                    </div>
                    <ul v-if="totals.length" class="dq-tot" aria-label="Total reject per form">
                        <li v-for="[form, t] in totals" :key="form" class="ds-card">
                            <p class="dq-tot-f">{{ form }}</p>
                            <p v-if="t.gr > 0" class="dq-tot-r"><span>Total Berat</span><b>{{ fmt(t.gr) }} gr</b></p>
                            <p v-if="t.pcs > 0" class="dq-tot-r"><span>Total Unit</span><b>{{ fmt(t.pcs) }} pcs</b></p>
                            <p class="dq-tot-r"><span>Jumlah Kejadian</span><b>{{ t.count }} laporan</b></p>
                        </li>
                    </ul>
                    <div class="ds-card tk-tbl">
                        <Table style="min-width: 960px">
                            <TableCaption class="sr-only">Data summary reject periode {{ pLabel }}. Data contoh.</TableCaption>
                            <TableHeader><TableRow>
                                <TableHead scope="col">Source</TableHead><TableHead scope="col">Jenis Barang</TableHead><TableHead scope="col">Tanggal</TableHead><TableHead scope="col">Shift</TableHead><TableHead scope="col">Form</TableHead><TableHead scope="col">Operator / Panelis</TableHead><TableHead scope="col">Kode Batch</TableHead><TableHead scope="col" class="text-right">Qty (gr)</TableHead><TableHead scope="col" class="text-right">Qty (pcs)</TableHead>
                            </TableRow></TableHeader>
                            <TableBody>
                                <TableRow v-if="!rjShown.length"><TableCell colspan="9" class="text-center text-muted-foreground">Tidak ada data reject untuk periode ini</TableCell></TableRow>
                                <TableRow v-for="r in rjShown" :key="r.id">
                                    <TableCell>{{ r.source }}</TableCell><TableCell>{{ r.jenis }}</TableCell><TableCell class="whitespace-nowrap">{{ r.tanggal }}</TableCell><TableCell>{{ r.shift }}</TableCell><TableCell>{{ r.form }}</TableCell><TableCell>{{ r.who }}</TableCell><TableCell class="whitespace-nowrap">{{ r.batch }}</TableCell><TableCell class="text-right tabular-nums">{{ r.gr ? fmt(r.gr) : "-" }}</TableCell><TableCell class="text-right tabular-nums">{{ r.pcs ? fmt(r.pcs) : "-" }}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>
                </div>

                <div v-else class="flex flex-col gap-4 pt-1">
                    <div><h3 class="prf-h">Data Summary Waste</h3><p class="tk-sub">Data waste dari berbagai checksheet produksi.</p></div>
                    <div class="ds-card dd-flt-g dq-flt dq-flt--3">
                        <div class="tk-fld"><Label for="dq-wf">Filter Nama Form</Label><AppSelect id="dq-wf" v-model="wsForm" :options="opt(wasteAll.map((g) => g.form))" empty-label="Semua Form" /></div>
                        <div class="tk-fld"><Label for="dq-wp">Filter Produk</Label><AppSelect id="dq-wp" v-model="wsProd" :options="opt(wasteAll.flatMap((g) => g.rows.map((r) => r.produk)))" empty-label="Semua Produk" /></div>
                        <div class="tk-fld"><Label for="dq-wq">Pencarian Custom</Label><div class="ds-flt-search"><Search aria-hidden="true" /><Input id="dq-wq" v-model="wsQ" type="search" placeholder="Ketik operator, produk..." /></div></div>
                    </div>
                    <div v-if="!wasteGroups.length" class="ds-card tk-empty"><p class="tk-empty-t">Tidak ada data waste untuk periode ini</p></div>
                    <section v-for="g in wasteGroups" :key="g.form" class="ds-card dq-wg" :aria-labelledby="'dq-' + g.list + g.form.length">
                        <h4 :id="'dq-' + g.list + g.form.length" class="dq-wg-t">{{ g.form }}</h4>
                        <div class="tk-tbl">
                            <Table style="min-width: 760px">
                                <TableCaption class="sr-only">{{ g.form }}. Data contoh.</TableCaption>
                                <TableHeader><TableRow>
                                    <TableHead scope="col">Tanggal</TableHead><TableHead scope="col">Shift</TableHead><TableHead scope="col">Produk</TableHead>
                                    <TableHead v-for="h in g.head" :key="h" scope="col" class="text-right">{{ h }}</TableHead>
                                    <TableHead scope="col">Operator</TableHead><TableHead scope="col" class="text-center">Aksi</TableHead>
                                </TableRow></TableHeader>
                                <TableBody>
                                    <TableRow v-for="r in g.rows" :key="r.id">
                                        <TableCell class="whitespace-nowrap">{{ r.tanggal }}</TableCell><TableCell>{{ r.shift }}</TableCell><TableCell>{{ r.produk }}</TableCell>
                                        <TableCell v-for="(v, k) in r.vals" :key="k" class="text-right tabular-nums">{{ fmt(v) }}</TableCell>
                                        <TableCell>{{ r.who }}</TableCell>
                                        <TableCell class="text-center"><Button as="a" size="sm" variant="outline" :href="hrefFor('/halaman/' + g.list)" :aria-label="'Lihat detail ' + g.form + ' ' + r.tanggal" title="Lihat detail"><Eye aria-hidden="true" />Detail</Button></TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                    </section>
                </div>
            </template>
        </AppTabs>
    </div>
</template>
