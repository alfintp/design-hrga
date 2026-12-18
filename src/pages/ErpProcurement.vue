<script setup>
import { computed, ref } from "vue";
import { AlertTriangle, ArrowUpRight, CalendarDays, CheckCircle2, ClipboardList, Filter, Mail, Phone, RefreshCw, RotateCcw, Search, SlidersHorizontal, Truck, Users, Wallet } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppDateInput from "@/components/app/AppDateInput.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import StatCard from "@/components/app/StatCard.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor } from "@/shims/router-state.js";

/*
 * Modul Supply Chain, tab Procurement di ERP (Pages/Erp/SupplyChain/Procurement.vue di aplikasi asli): hutang vendor, pipeline PO,
 * pembayaran, dan kedatangan barang dari data Accurate, dengan rentang Po-to-Pay. Urutan bagian sama dengan aslinya: filter dan
 * pencarian, ringkasan pembelian (6 kartu), hutang vendor dengan aging dan jatuh tempo 7 hari, pipeline PO, top vendor pembelian,
 * pembayaran, kedatangan barang, kesehatan sinkronisasi. Penempatannya disesuaikan ke tata letak lab.
 * Semua angka, vendor, dan nomor dokumen adalah data contoh (aslinya dari database Accurate). Di lab, pencarian, vendor, dan
 * status menyaring tabel dan daftar. Rentang tanggal hanya mengubah label, karena angka ringkasan tidak dihitung ulang.
 */
const toast = useToast();
const HARI_INI = new Date(2026, 11, 7);

const idr = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
const idrC = (v) => {
    const n = Number(v) || 0, a = Math.abs(n);
    if (a >= 1e12) return "Rp " + (n / 1e12).toFixed(2).replace(".", ",") + " T";
    if (a >= 1e9) return "Rp " + (n / 1e9).toFixed(2).replace(".", ",") + " M";
    if (a >= 1e6) return "Rp " + (n / 1e6).toFixed(1).replace(".", ",") + " jt";
    if (a >= 1e3) return "Rp " + Math.round(n / 1e3) + " rb";
    return idr(n);
};
const BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const tgl = (d) => String(d.getDate()).padStart(2, "0") + " " + BLN[d.getMonth()] + " " + d.getFullYear();
const tglIso = (s) => (s ? tgl(new Date(s + "T00:00:00")) : "-");
const geser = (n) => { const d = new Date(HARI_INI); d.setDate(d.getDate() + n); return d; };
const hariLagi = (d) => Math.round((d - HARI_INI) / 864e5);
const labelJatuhTempo = (d) => {
    const n = hariLagi(d);
    return n < 0 ? "Telah lewat " + Math.abs(n) + " hr" : n === 0 ? "Hari ini" : n === 1 ? "Besok" : n + " hari";
};
const tonJatuhTempo = (d) => { const n = hariLagi(d); return n <= 0 ? "bad" : n <= 7 ? "wait" : "info"; };

/* ===== Data contoh ===== */
const VENDOR = [
    { no: "V-0012", name: "PT Contoh Kemasan Nusantara", city: "Sidoarjo", contact: "Bu Rina", phone: "031 5550 0112", email: "kasir@kemasan-contoh.id", inv: 5, out: 312500000, spend: 842000000 },
    { no: "V-0007", name: "CV Contoh Tepung Sejahtera", city: "Pasuruan", contact: "Pak Heru", phone: "0343 555 007", email: "", inv: 4, out: 248700000, spend: 1186500000 },
    { no: "V-0031", name: "PT Contoh Bahan Baku Prima", city: "Surabaya", contact: "", phone: "", email: "", inv: 6, out: 201300000, spend: 764200000 },
    { no: "V-0019", name: "UD Contoh Singkong Makmur", city: "Malang", contact: "Pak Dwi", phone: "0341 555 019", email: "ud-singkong@contoh.id", inv: 3, out: 144800000, spend: 612900000 },
    { no: "V-0024", name: "PT Contoh Logistik Jaya", city: "Surabaya", contact: "Mbak Sari", phone: "031 5550 0124", email: "tagihan@logistik-contoh.id", inv: 4, out: 112400000, spend: 288600000 },
    { no: "V-0003", name: "CV Contoh Mesin Teknik", city: "Gresik", contact: "Pak Anto", phone: "", email: "", inv: 2, out: 96100000, spend: 342300000 },
    { no: "V-0028", name: "PT Contoh Label Cetak", city: "Sidoarjo", contact: "", phone: "031 5550 0128", email: "", inv: 3, out: 71200000, spend: 214800000 },
    { no: "V-0015", name: "CV Contoh Pangan Lestari", city: "Mojokerto", contact: "Bu Yeni", phone: "0321 555 015", email: "yeni@pangan-contoh.id", inv: 4, out: 58800000, spend: 421700000 },
];
const AGING = { overdue: 6, today: 1, d1_7: 4, d8_30: 11, future_30: 9 };
const AGING_SEG = [
    { key: "overdue", label: "Overdue" }, { key: "today", label: "Hari ini" }, { key: "d1_7", label: "1 sampai 7 hari" }, { key: "d8_30", label: "8 sampai 30 hari" }, { key: "future_30", label: "Lebih dari 30 hari" },
].map((s) => ({ ...s, count: AGING[s.key] }));
const AGING_TOTAL = AGING_SEG.reduce((a, s) => a + s.count, 0);
const DUE = [
    { out: 84500000, vendor: "PT Contoh Kemasan Nusantara", no: "PI/2026/11/0188", due: geser(-9), dp: false },
    { out: 52300000, vendor: "CV Contoh Tepung Sejahtera", no: "PI/2026/11/0171", due: geser(-3), dp: false },
    { out: 40000000, vendor: "PT Contoh Logistik Jaya", no: "PI/2026/12/0009", due: geser(0), dp: true },
    { out: 67800000, vendor: "PT Contoh Bahan Baku Prima", no: "PI/2026/12/0014", due: geser(1), dp: false },
    { out: 28900000, vendor: "UD Contoh Singkong Makmur", no: "PI/2026/12/0021", due: geser(2), dp: false },
    { out: 19600000, vendor: "CV Contoh Mesin Teknik", no: "PI/2026/12/0026", due: geser(4), dp: false },
    { out: 35200000, vendor: "PT Contoh Label Cetak", no: "PI/2026/12/0033", due: geser(5), dp: false },
    { out: 22400000, vendor: "CV Contoh Pangan Lestari", no: "PI/2026/12/0038", due: geser(7), dp: false },
];
const PO_STATUS = [
    { s: "WAITING", n: 4, total: 286400000, tone: "wait" },
    { s: "ONPROCESS", n: 11, total: 1347600000, tone: "info" },
    { s: "FULLRECEIVED", n: 14, total: 1822900000, tone: "ok" },
    { s: "CLOSED", n: 7, total: 698200000, tone: "" },
    { s: "__empty", n: 2, total: 131400000, tone: "" },
];
const SHIP = { zero: 9, partial: 8 };
const FOLLOW = [
    { no: "PO/2026/09/0042", vendor: "PT Contoh Bahan Baku Prima", pct: 0, total: 214000000, hari: 89, status: "ONPROCESS" },
    { no: "PO/2026/09/0057", vendor: "CV Contoh Tepung Sejahtera", pct: 35, total: 388500000, hari: 76, status: "ONPROCESS" },
    { no: "PO/2026/10/0006", vendor: "PT Contoh Kemasan Nusantara", pct: 0, total: 96200000, hari: 61, status: "ONPROCESS" },
    { no: "PO/2026/10/0019", vendor: "UD Contoh Singkong Makmur", pct: 60, total: 142800000, hari: 49, status: "ONPROCESS" },
    { no: "PO/2026/10/0033", vendor: "CV Contoh Mesin Teknik", pct: 0, total: 78600000, hari: 38, status: "ONPROCESS" },
];
const PARTIAL = [
    { no: "PO/2026/09/0057", vendor: "CV Contoh Tepung Sejahtera", remain: 252500000, status: "ONPROCESS" },
    { no: "PO/2026/10/0019", vendor: "UD Contoh Singkong Makmur", remain: 57100000, status: "ONPROCESS" },
    { no: "PO/2026/10/0041", vendor: "PT Contoh Label Cetak", remain: 41800000, status: "ONPROCESS" },
    { no: "PO/2026/11/0008", vendor: "PT Contoh Kemasan Nusantara", remain: 33600000, status: "ONPROCESS" },
    { no: "PO/2026/11/0020", vendor: "CV Contoh Pangan Lestari", remain: 19200000, status: "ONPROCESS" },
];
const BULAN = [
    { l: "Jan 2026", po: 312000000, pay: 268000000, pc: 3, ar: 2 }, { l: "Feb 2026", po: 288000000, pay: 301000000, pc: 4, ar: 3 }, { l: "Mar 2026", po: 341000000, pay: 289000000, pc: 4, ar: 4 },
    { l: "Apr 2026", po: 366000000, pay: 322000000, pc: 5, ar: 3 }, { l: "Mei 2026", po: 392000000, pay: 345000000, pc: 4, ar: 4 }, { l: "Jun 2026", po: 355000000, pay: 371000000, pc: 5, ar: 3 },
    { l: "Jul 2026", po: 401000000, pay: 338000000, pc: 4, ar: 5 }, { l: "Agu 2026", po: 378000000, pay: 362000000, pc: 3, ar: 4 }, { l: "Sep 2026", po: 421000000, pay: 394000000, pc: 4, ar: 6 },
    { l: "Okt 2026", po: 446000000, pay: 402000000, pc: 4, ar: 5 }, { l: "Nov 2026", po: 351000000, pay: 291000000, pc: 3, ar: 4 }, { l: "Des 2026", po: 235500000, pay: 190400000, pc: 1, ar: 2 },
];
const METODE = [{ m: "Transfer bank", total: 2410000000, n: 36 }, { m: "Cek/Giro", total: 398400000, n: 5 }, { m: "Tunai/Lain-lain", total: 65000000, n: 3 }];
const BAYAR = [
    { tgl: "2026-12-05", vendor: "PT Contoh Logistik Jaya", no: "PP/2026/12/0003", m: "Transfer bank", total: 48600000 },
    { tgl: "2026-12-02", vendor: "CV Contoh Tepung Sejahtera", no: "PP/2026/12/0001", m: "Transfer bank", total: 141900000 },
    { tgl: "2026-11-27", vendor: "PT Contoh Kemasan Nusantara", no: "PP/2026/11/0041", m: "Cek/Giro", total: 98500000 },
    { tgl: "2026-11-24", vendor: "UD Contoh Singkong Makmur", no: "PP/2026/11/0038", m: "Transfer bank", total: 62200000 },
    { tgl: "2026-11-19", vendor: "CV Contoh Mesin Teknik", no: "PP/2026/11/0033", m: "Tunai/Lain-lain", total: 12400000 },
    { tgl: "2026-11-14", vendor: "PT Contoh Bahan Baku Prima", no: "PP/2026/11/0029", m: "Transfer bank", total: 117000000 },
];
const KEDATANGAN_STATUS = [{ s: "DITERIMA", n: 21, tone: "ok" }, { s: "DIFAKTUR", n: 14, tone: "info" }, { s: "DIFAKTUR SEBAGIAN", n: 5, tone: "wait" }];
const DATANG = [
    { vendor: "PT Contoh Bahan Baku Prima", no: "RI/2026/12/0004", total: 86400000, po: ["PO/2026/10/0006", "PO/2026/10/0019"], s: "DITERIMA" },
    { vendor: "CV Contoh Tepung Sejahtera", no: "RI/2026/12/0002", total: 142000000, po: ["PO/2026/09/0057"], s: "DIFAKTUR SEBAGIAN" },
    { vendor: "PT Contoh Kemasan Nusantara", no: "RI/2026/11/0058", total: 54700000, po: ["PO/2026/10/0006"], s: "DIFAKTUR" },
    { vendor: "UD Contoh Singkong Makmur", no: "RI/2026/11/0051", total: 71300000, po: ["PO/2026/10/0019"], s: "DITERIMA" },
    { vendor: "PT Contoh Label Cetak", no: "RI/2026/11/0047", total: null, po: [], s: "DITERIMA" },
    { vendor: "CV Contoh Pangan Lestari", no: "RI/2026/11/0043", total: 38900000, po: ["PO/2026/11/0020"], s: "DIFAKTUR" },
];
const SYNC = [
    { l: "Purchase Orders", t: "07 Des 2026 06.12", ok: true },
    { l: "Purchase Invoices", t: "07 Des 2026 06.14", ok: true },
    { l: "Purchase Payments", t: "07 Des 2026 06.15", ok: true },
    { l: "Receive Items", t: "Belum tersinkron", ok: false },
];
const LAST_SYNC = "07 Des 2026 06.15";

/* ===== Filter ===== */
const mulai = ref("2026-01-01");
const sampai = ref("2026-12-31");
const cari = ref("");
const vendor = ref("");
const status = ref("");
const aktif = ref({ cari: "", vendor: "", status: "" });
const vendorOpts = VENDOR.map((v) => ({ value: v.no, label: v.name }));
const statusOpts = PO_STATUS.map((p) => ({ value: p.s, label: p.s === "__empty" ? "Belum diisi" : p.s }));
const sapa = (t) => (t || "").toLowerCase();
const cocokCari = (...f) => !aktif.value.cari || f.some((x) => sapa(x).includes(sapa(aktif.value.cari)));
const cocokVendor = (v) => !aktif.value.vendor || VENDOR.find((x) => x.no === aktif.value.vendor)?.name === v;
const cocokStatus = (s) => !aktif.value.status || aktif.value.status === s;
const filterAktif = computed(() => !!(aktif.value.cari || aktif.value.vendor || aktif.value.status));
const vendorTerpilih = computed(() => !!aktif.value.vendor);

const terapkan = () => { aktif.value = { cari: cari.value.trim(), vendor: vendor.value, status: status.value }; };
const setel = () => {
    mulai.value = "2026-01-01"; sampai.value = "2026-12-31"; cari.value = ""; vendor.value = ""; status.value = "";
    terapkan();
};
const periode = (k) => {
    const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    if (k === "bulan") { mulai.value = iso(new Date(2026, 11, 1)); sampai.value = iso(new Date(2026, 11, 31)); }
    else if (k === "tahun") { mulai.value = "2026-01-01"; sampai.value = "2026-12-31"; }
    else { mulai.value = iso(HARI_INI); sampai.value = iso(geser(30)); }
    terapkan();
};
const pilihStatus = (s) => { status.value = s; terapkan(); };

/* ===== Turunan ===== */
const topOut = computed(() => VENDOR.filter((v) => cocokCari(v.name, v.no) && cocokVendor(v.name)).slice().sort((a, b) => b.out - a.out));
const outMax = computed(() => Math.max(...topOut.value.map((v) => v.out), 1));
const dueList = computed(() => DUE.filter((d) => cocokCari(d.vendor, d.no) && cocokVendor(d.vendor)).slice(0, 10));
const topSpend = computed(() => VENDOR.filter((v) => cocokCari(v.name, v.no) && cocokVendor(v.name)).slice().sort((a, b) => b.spend - a.spend));
const spendMax = computed(() => Math.max(...topSpend.value.map((v) => v.spend), 1));
const follow = computed(() => FOLLOW.filter((p) => cocokCari(p.no, p.vendor) && cocokStatus(p.status)));
const partial = computed(() => PARTIAL.filter((p) => cocokCari(p.no, p.vendor) && cocokStatus(p.status)));
const bayar = computed(() => BAYAR.filter((b) => cocokCari(b.vendor, b.no) && cocokVendor(b.vendor)));
const datang = computed(() => DATANG.filter((d) => cocokCari(d.vendor, d.no, ...d.po) && cocokVendor(d.vendor)));
const poMax = Math.max(...BULAN.map((b) => b.po), 1);
const payMax = Math.max(...BULAN.map((b) => b.pay), 1);
const arMax = Math.max(...BULAN.map((b) => b.ar), 1);
const metodeMax = Math.max(...METODE.map((m) => m.total), 1);
const shipTotal = SHIP.zero + SHIP.partial;
const stats = [
    { label: "Pembelian (PO)", value: idrC(4286500000), caption: "38 PO dibuat" },
    { label: "PO Aktif", value: idrC(1912300000), tone: "info", caption: "17 PO, 9 belum terkirim, 8 sebagian" },
    { label: "Hutang Vendor", value: idrC(1245800000), caption: "31 faktur, 12 vendor" },
    { label: "Faktur Overdue", value: 6, tone: "bad", caption: "5 jatuh tempo dalam 7 hari" },
    { label: "Pembayaran", value: idrC(2873400000), tone: "ok", caption: "44 pembayaran" },
    { label: "Vendor Aktif", value: 14, caption: "dengan faktur pada periode" },
];
const ZERO_PCT = (SHIP.zero / shipTotal) * 100;
const PART_PCT = (SHIP.partial / shipTotal) * 100;
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Utama / ERP Dashboard / Supply Chain / Procurement" :back-href="hrefFor('/halaman/erp')" back-label="Kembali ke ERP Dashboard" title="Procurement" description="Hutang vendor, pipeline PO, pembayaran, dan kedatangan barang untuk rentang Po-to-Pay Accurate. Semua data di halaman ini adalah data contoh.">
            <template #actions><Button type="button" variant="outline" @click="toast.push({ kind: 'info', title: 'Sinkronisasi disimulasikan', description: 'Data contoh, tidak terhubung ke Accurate.' })"><RefreshCw aria-hidden="true" />Sync dan log sync</Button></template>
        </PageHeader>

        <div class="pc-info">
            <aside class="ds-card pc-note" role="note"><ClipboardList aria-hidden="true" />
                <div><p class="pc-note-t">Rentang Po-to-Pay Accurate</p><p>PO dan kedatangan mengikuti filter tanggal. Hutang vendor selalu menunjukkan keadaan hari ini supaya aging dan overdue tidak bergeser.</p></div>
            </aside>
            <p class="ds-card pc-sync"><CheckCircle2 aria-hidden="true" />Terakhir diperbarui <strong>{{ LAST_SYNC }}</strong></p>
        </div>

        <section class="ds-card pc-filter" aria-labelledby="pc-fl">
            <div class="pc-filter-h"><h2 id="pc-fl" class="da-h2"><SlidersHorizontal aria-hidden="true" />Filter dan pencarian</h2><span class="pc-hint">Tekan Enter untuk mencari</span></div>
            <form class="pc-filter-g" role="search" @submit.prevent="terapkan">
                <div class="tk-fld pc-cari"><Label for="pc-q">Cari nomor atau vendor</Label><div class="pc-q"><Search aria-hidden="true" /><Input id="pc-q" v-model="cari" type="text" placeholder="No. PO, no. faktur, atau nama vendor..." /></div></div>
                <div class="tk-fld"><Label for="pc-v">Vendor</Label><AppSelect id="pc-v" v-model="vendor" :options="vendorOpts" empty-label="Semua vendor" /></div>
                <div class="tk-fld"><Label for="pc-s">Status PO</Label><AppSelect id="pc-s" v-model="status" :options="statusOpts" empty-label="Semua status" /></div>
                <div class="tk-fld"><Label for="pc-d1">Dari tanggal</Label><AppDateInput id="pc-d1" v-model="mulai" /></div>
                <div class="tk-fld"><Label for="pc-d2">Sampai tanggal</Label><AppDateInput id="pc-d2" v-model="sampai" /></div>
                <div class="pc-act"><Button type="submit" variant="default"><Filter aria-hidden="true" />Terapkan</Button><Button type="button" variant="outline" aria-label="Reset filter" title="Reset filter" @click="setel"><RotateCcw aria-hidden="true" /></Button></div>
            </form>
            <div class="pc-quick">
                <span class="pc-quick-l">Periode cepat:</span>
                <Button type="button" size="sm" variant="outline" @click="periode('bulan')">Bulan ini</Button>
                <Button type="button" size="sm" variant="outline" @click="periode('tahun')">Tahun ini</Button>
                <Button type="button" size="sm" variant="outline" @click="periode('depan')">30 hari ke depan</Button>
                <Badge v-if="filterAktif" variant="outline" class="ds-status pc-aktif" data-status="info">Filter aktif</Badge>
            </div>
            <p v-if="vendorTerpilih" class="pc-vnote" role="note">Filter vendor berlaku untuk Hutang, Pembayaran, dan Kedatangan. Daftar PO mengikuti pencarian, status, dan periode. Filter vendor khusus PO menyusul.</p>
        </section>

        <div class="pc-sec-h"><div><h2 class="da-h2">Ringkasan pembelian</h2><p>Snapshot Po-to-Pay pada periode terpilih</p></div><p class="pc-range"><CalendarDays aria-hidden="true" />{{ tglIso(mulai) }} sampai {{ tglIso(sampai) }}</p></div>
        <section class="grid grid-cols-2 gap-4 md:grid-cols-3" aria-label="Ringkasan pembelian">
            <StatCard v-for="s in stats" :key="s.label" :label="s.label" :value="s.value" :caption="s.caption" :tone="s.tone" />
        </section>

        <div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <section class="ds-card erp-c lg:col-span-8" aria-labelledby="pc-hv">
                <div class="erp-c-h"><h2 id="pc-hv" class="da-h2">Hutang vendor dan jatuh tempo</h2><span class="pc-hint">{{ AGING_TOTAL }} faktur open dengan due date, 2 faktur uang muka (DP)</span></div>
                <div class="pc-aging" role="img" :aria-label="'Aging hutang: ' + AGING_SEG.map((s) => s.label + ' ' + s.count).join(', ')">
                    <span v-for="s in AGING_SEG" v-show="s.count > 0" :key="s.key" :data-k="s.key" :style="{ width: (s.count / AGING_TOTAL) * 100 + '%' }" :title="s.label + ': ' + s.count + ' faktur'"></span>
                </div>
                <ul class="pc-leg"><li v-for="s in AGING_SEG" :key="s.key"><span class="pc-dot" :data-k="s.key" aria-hidden="true"></span>{{ s.label }} <strong>{{ s.count }}</strong></li></ul>

                <div class="tk-tbl">
                    <Table class="min-w-[560px]">
                        <TableCaption class="sr-only">Vendor dengan outstanding terbesar. Data contoh.</TableCaption>
                        <TableHeader><TableRow><TableHead scope="col">Vendor dengan outstanding terbesar</TableHead><TableHead scope="col" class="text-right">Faktur</TableHead><TableHead scope="col" class="text-right pc-w40">Outstanding</TableHead></TableRow></TableHeader>
                        <TableBody>
                            <TableRow v-for="v in topOut" :key="v.no">
                                <TableCell>
                                    <p class="pc-vn">{{ v.name }}</p>
                                    <p class="pc-vc">
                                        <span v-if="v.city">{{ v.city }}</span><span v-if="v.contact">{{ v.contact }}</span>
                                        <a v-if="v.phone" :href="'tel:' + v.phone" :aria-label="'Telepon ' + v.name"><Phone aria-hidden="true" />{{ v.phone }}</a>
                                        <a v-if="v.email" :href="'mailto:' + v.email" :aria-label="'Email ' + v.name"><Mail aria-hidden="true" /></a>
                                        <em v-if="!v.city && !v.contact && !v.phone && !v.email">belum ada kontak di master Accurate</em>
                                    </p>
                                </TableCell>
                                <TableCell class="text-right tabular-nums">{{ v.inv }} fkt</TableCell>
                                <TableCell><div class="pc-bar"><span class="pc-track" aria-hidden="true"><span :style="{ width: Math.max(4, (v.out / outMax) * 100) + '%' }"></span></span><span class="tabular-nums">{{ idr(v.out) }}</span></div></TableCell>
                            </TableRow>
                            <TableRow v-if="!topOut.length"><TableCell colspan="3" class="pc-empty">Tidak ada outstanding. Sinkronkan resource Purchase Invoices dari halaman Sync Accurate.</TableCell></TableRow>
                        </TableBody>
                    </Table>
                </div>

                <div class="pc-sub-h"><h3>Jatuh tempo 7 hari</h3><span class="pc-hint">10 terdekat, terbesar dulu</span></div>
                <div class="tk-tbl">
                    <Table class="min-w-[520px]">
                        <TableCaption class="sr-only">Faktur yang jatuh tempo dalam 7 hari. Data contoh.</TableCaption>
                        <TableHeader><TableRow><TableHead scope="col">Outstanding</TableHead><TableHead scope="col">Faktur</TableHead><TableHead scope="col" class="text-right">Jatuh tempo</TableHead></TableRow></TableHeader>
                        <TableBody>
                            <TableRow v-for="d in dueList" :key="d.no">
                                <TableCell><p class="pc-vn tabular-nums">{{ idr(d.out) }}</p><p class="pc-vc"><span>{{ d.vendor }}</span></p></TableCell>
                                <TableCell class="whitespace-nowrap"><Badge v-if="d.dp" variant="outline" class="ds-status mr-1" data-status="wait">DP</Badge>{{ d.no }}</TableCell>
                                <TableCell class="text-right"><p class="whitespace-nowrap">{{ tgl(d.due) }}</p><Badge variant="outline" class="ds-status" :data-status="tonJatuhTempo(d.due)">{{ labelJatuhTempo(d.due) }}</Badge></TableCell>
                            </TableRow>
                            <TableRow v-if="!dueList.length"><TableCell colspan="3" class="pc-empty">Tidak ada faktur jatuh tempo dalam 7 hari.</TableCell></TableRow>
                        </TableBody>
                    </Table>
                </div>
            </section>

            <section class="ds-card erp-c lg:col-span-4" aria-labelledby="pc-po">
                <div class="erp-c-h"><h2 id="pc-po" class="da-h2">Pipeline PO</h2></div>
                <div class="pc-tiles">
                    <button v-for="p in PO_STATUS" :key="p.s" type="button" class="pc-tile" :aria-pressed="aktif.status === p.s" @click="pilihStatus(p.s)">
                        <span class="pc-tile-t"><Badge variant="outline" class="ds-status" :data-status="p.tone || undefined">{{ p.s === "__empty" ? "Belum diisi" : p.s }}</Badge><ArrowUpRight aria-hidden="true" /></span>
                        <span class="pc-tile-n"><strong>{{ p.n }}</strong><span>{{ idrC(p.total) }}</span></span>
                    </button>
                </div>

                <h3 class="pc-h3">Progress terkirim ({{ shipTotal }} PO aktif)</h3>
                <div class="pc-ship" role="img" :aria-label="'Belum terkirim ' + SHIP.zero + ', terkirim sebagian ' + SHIP.partial"><span data-k="zero" :style="{ width: ZERO_PCT + '%' }" title="Belum terkirim"></span><span data-k="partial" :style="{ width: PART_PCT + '%' }" title="Terkirim sebagian"></span></div>
                <ul class="pc-leg"><li><span class="pc-dot" data-k="zero" aria-hidden="true"></span>Belum terkirim <strong>{{ SHIP.zero }}</strong></li><li><span class="pc-dot" data-k="partial" aria-hidden="true"></span>Sebagian <strong>{{ SHIP.partial }}</strong></li></ul>

                <div class="pc-sub-h"><h3>PO ONPROCESS terlama</h3><span class="pc-hint">target follow-up</span></div>
                <ul class="pc-list">
                    <li v-for="p in follow" :key="p.no"><div><p class="pc-vn">{{ p.no }}</p><p class="pc-vc"><span>{{ p.vendor }}</span><span>dibuat {{ p.hari }} hari lalu</span></p></div><div class="pc-r"><Badge variant="outline" class="ds-status" :data-status="p.pct ? 'info' : 'wait'">{{ p.pct }}%</Badge><span class="tabular-nums">{{ idrC(p.total) }}</span></div></li>
                    <li v-if="!follow.length" class="pc-empty">Tidak ada PO ONPROCESS tertahan.</li>
                </ul>

                <div class="pc-sub-h"><h3>Terkirim sebagian, belum tuntas</h3><span class="pc-hint">{{ partial.length }} terdekat, saldo <strong>{{ idrC(partial.reduce((a, p) => a + p.remain, 0)) }}</strong></span></div>
                <ul class="pc-list">
                    <li v-for="p in partial" :key="'p-' + p.no"><div><p class="pc-vn">{{ p.no }}</p><p class="pc-vc"><span>{{ p.vendor }}</span></p></div><span class="tabular-nums">{{ idrC(p.remain) }}</span></li>
                    <li v-if="!partial.length" class="pc-empty">Belum ada PO yang terkirim sebagian.</li>
                </ul>
            </section>
        </div>

        <section class="ds-card erp-c" aria-labelledby="pc-ts">
            <div class="erp-c-h"><h2 id="pc-ts" class="da-h2"><Users aria-hidden="true" />Top vendor pembelian</h2><span class="pc-hint">basis nilai faktur pada periode, termasuk pajak</span></div>
            <div class="tk-tbl">
                <Table class="min-w-[560px]">
                    <TableCaption class="sr-only">Vendor dengan nilai pembelian terbesar. Data contoh.</TableCaption>
                    <TableHeader><TableRow><TableHead scope="col">Vendor</TableHead><TableHead scope="col" class="text-right">Faktur</TableHead><TableHead scope="col" class="text-right pc-w40">Pembelian</TableHead></TableRow></TableHeader>
                    <TableBody>
                        <TableRow v-for="v in topSpend" :key="v.no">
                            <TableCell><p class="pc-vn">{{ v.name }}</p><p class="pc-vc"><span>{{ v.no }}</span></p></TableCell>
                            <TableCell class="text-right tabular-nums">{{ v.inv + 3 }} fkt</TableCell>
                            <TableCell><div class="pc-bar"><span class="pc-track" aria-hidden="true"><span :style="{ width: Math.max(4, (v.spend / spendMax) * 100) + '%' }"></span></span><span class="tabular-nums">{{ idr(v.spend) }}</span></div></TableCell>
                        </TableRow>
                        <TableRow v-if="!topSpend.length"><TableCell colspan="3" class="pc-empty">Tidak ada faktur pembelian pada periode ini.</TableCell></TableRow>
                    </TableBody>
                </Table>
            </div>
        </section>

        <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section class="ds-card erp-c" aria-labelledby="pc-pb">
                <div class="erp-c-h"><h2 id="pc-pb" class="da-h2"><Wallet aria-hidden="true" />Pembayaran (terverifikasi Accurate)</h2></div>
                <ul class="pc-months" aria-label="Nilai PO dan nilai dibayar per bulan">
                    <li v-for="b in BULAN" :key="'pay-' + b.l">
                        <div class="pc-m-bars" aria-hidden="true"><span class="pc-track" title="Nilai PO"><span data-k="po" :style="{ width: Math.max(2, (b.po / poMax) * 100) + '%' }"></span></span><span class="pc-track" title="Nilai dibayar"><span data-k="pay" :style="{ width: Math.max(2, (b.pay / payMax) * 100) + '%' }"></span></span></div>
                        <div class="pc-m-t"><span class="pc-m-l">{{ b.l }}</span><span class="tabular-nums">{{ idrC(b.pay) }}</span><span class="pc-hint">{{ b.pc }} pemb., PO {{ idrC(b.po) }}</span></div>
                    </li>
                </ul>
                <ul class="pc-leg"><li><span class="pc-dot" data-k="po" aria-hidden="true"></span>Nilai PO</li><li><span class="pc-dot" data-k="pay" aria-hidden="true"></span>Nilai dibayar</li></ul>

                <h3 class="pc-h3">Metode pembayaran</h3>
                <ul class="pc-meth">
                    <li v-for="m in METODE" :key="m.m"><span>{{ m.m }}</span><span class="pc-track" aria-hidden="true"><span data-k="pay" :style="{ width: Math.max(3, (m.total / metodeMax) * 100) + '%' }"></span></span><span class="tabular-nums"><strong>{{ idrC(m.total) }}</strong>, {{ m.n }}x</span></li>
                </ul>

                <h3 class="pc-h3">Pembayaran terbaru</h3>
                <div class="tk-tbl">
                    <Table class="min-w-[460px]">
                        <TableCaption class="sr-only">Pembayaran terbaru. Data contoh.</TableCaption>
                        <TableHeader><TableRow><TableHead scope="col">Tanggal</TableHead><TableHead scope="col">Vendor</TableHead><TableHead scope="col">Metode</TableHead><TableHead scope="col" class="text-right">Nominal</TableHead></TableRow></TableHeader>
                        <TableBody>
                            <TableRow v-for="b in bayar" :key="b.no"><TableCell class="whitespace-nowrap">{{ tglIso(b.tgl) }}</TableCell><TableCell><p class="pc-vn">{{ b.vendor }}</p><p class="pc-vc"><span>{{ b.no }}</span></p></TableCell><TableCell>{{ b.m }}</TableCell><TableCell class="text-right tabular-nums whitespace-nowrap">{{ idr(b.total) }}</TableCell></TableRow>
                            <TableRow v-if="!bayar.length"><TableCell colspan="4" class="pc-empty">Tidak ada pembayaran pada periode ini.</TableCell></TableRow>
                        </TableBody>
                    </Table>
                </div>
            </section>

            <section class="ds-card erp-c" aria-labelledby="pc-kd">
                <div class="erp-c-h"><h2 id="pc-kd" class="da-h2"><Truck aria-hidden="true" />Kedatangan barang (Receive Item)</h2></div>
                <ul class="pc-leg pc-leg--top"><li v-for="s in KEDATANGAN_STATUS" :key="s.s"><Badge variant="outline" class="ds-status" :data-status="s.tone">{{ s.s }}</Badge><strong>{{ s.n }}</strong></li></ul>
                <ul class="pc-arr" aria-label="Jumlah kedatangan per bulan">
                    <li v-for="b in BULAN" :key="'arr-' + b.l"><span class="pc-m-l">{{ b.l }}</span><span class="pc-track" aria-hidden="true"><span data-k="ar" :style="{ width: Math.max(4, (b.ar / arMax) * 100) + '%' }"></span></span><span class="tabular-nums">{{ b.ar }} biji</span></li>
                </ul>

                <h3 class="pc-h3">Kedatangan terbaru</h3>
                <div class="tk-tbl">
                    <Table class="min-w-[460px]">
                        <TableCaption class="sr-only">Kedatangan barang terbaru. Data contoh.</TableCaption>
                        <TableHeader><TableRow><TableHead scope="col">Vendor</TableHead><TableHead scope="col" class="text-right">Nilai</TableHead><TableHead scope="col">Status</TableHead></TableRow></TableHeader>
                        <TableBody>
                            <TableRow v-for="d in datang" :key="d.no">
                                <TableCell><p class="pc-vn">{{ d.vendor }}</p><p class="pc-vc"><span>{{ d.no }}</span></p></TableCell>
                                <TableCell class="text-right"><p class="tabular-nums whitespace-nowrap">{{ d.total != null ? idrC(d.total) : "-" }}</p><p v-if="d.po.length" class="pc-vc pc-vc--r" :title="d.po.join(', ')"><span>PO {{ d.po[0] }}<template v-if="d.po.length > 1"> +{{ d.po.length - 1 }}</template></span></p></TableCell>
                                <TableCell><Badge variant="outline" class="ds-status" :data-status="KEDATANGAN_STATUS.find((s) => s.s === d.s)?.tone">{{ d.s }}</Badge></TableCell>
                            </TableRow>
                            <TableRow v-if="!datang.length"><TableCell colspan="3" class="pc-empty">Tidak ada kedatangan pada periode ini.</TableCell></TableRow>
                        </TableBody>
                    </Table>
                </div>
            </section>
        </div>

        <section class="ds-card erp-c" aria-labelledby="pc-sy">
            <div class="erp-c-h"><h2 id="pc-sy" class="da-h2">Kesehatan sinkronisasi</h2></div>
            <ul class="pc-syncs">
                <li v-for="s in SYNC" :key="s.l"><div><p class="pc-vn">{{ s.l }}</p><p class="pc-vc"><span>{{ s.t }}</span></p></div><span class="pc-ok" :data-ok="s.ok"><component :is="s.ok ? CheckCircle2 : AlertTriangle" aria-hidden="true" /><span class="sr-only">{{ s.ok ? "Sinkron berhasil" : "Belum pernah sinkron" }}</span></span></li>
            </ul>
        </section>
    </div>
</template>
