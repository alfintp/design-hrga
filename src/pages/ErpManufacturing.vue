<script setup>
import { Clock, Factory, Info, Layers, TrendingDown, TrendingUp } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ChartBars from "@/components/app/ChartBars.vue";
import ChartGrouped from "@/components/app/ChartGrouped.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { hrefFor } from "@/shims/router-state.js";

/*
 * Modul ERP yang masih direncanakan, tampil sebagai prototype (Pages/Erp/Module.vue di aplikasi asli, dibuka lewat /erp/manufacturing).
 * Isinya empat kartu ringkasan (satu per fitur modul), tren bulanan dua tahun, distribusi per fitur, dan tabel aktivitas terbaru.
 * Angkanya dari generator dummy aplikasi asli (ErpDashboardController::mockMetrics, benih "manufacturing"), saya jalankan ulang
 * dengan benih yang sama, jadi nilainya sama dengan yang tampil di aplikasi asli. Di aplikasi asli kartu modul yang masih
 * direncanakan hanya membuka dialog "Modul belum tersedia", dan halaman ini hanya bisa dibuka lewat alamat langsung.
 */
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
const D26 = [65, 90, 73, 63, 65, 56, 66, 48, 80, 62, 63, 73];
const D25 = [53, 85, 85, 62, 47, 47, 32, 44, 45, 46, 49, 52];
const trend = BULAN.map((label, i) => ({ label, a: D26[i], b: D25[i] }));
const FITUR = ["Production Planning", "BOM Management", "Capacity Planning", "Work Orders"];
const breakdown = [71, 95, 32, 32].map((value, i) => ({ label: FITUR[i], value }));
const KPI = [
    { label: "Production Planning", value: "3.901", delta: "+7,6%", up: true },
    { label: "BOM Management", value: "7.285", delta: "-1,8%", up: false },
    { label: "Capacity Planning", value: "1.156", delta: "-5,4%", up: false },
    { label: "Work Orders", value: "2.666", delta: "+4,1%", up: true },
];
const ROWS = [
    ["MAN-2103", "Capacity Planning", "Rp 38.000.000", "Draft", "06 Sep 2026"],
    ["MAN-2013", "Production Planning", "Rp 33.000.000", "Draft", "05 Sep 2026"],
    ["MAN-2417", "Production Planning", "Rp 29.500.000", "Proses", "07 Sep 2026"],
    ["MAN-9253", "BOM Management", "Rp 22.800.000", "Menunggu", "12 Sep 2026"],
    ["MAN-3583", "Capacity Planning", "Rp 1.100.000", "Proses", "23 Sep 2026"],
    ["MAN-4548", "Capacity Planning", "Rp 38.400.000", "Proses", "06 Sep 2026"],
];
const TONE = { Selesai: "ok", Proses: "info", Menunggu: "wait" };
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Utama / ERP Dashboard / Manufacturing" :back-href="hrefFor('/halaman/erp')" back-label="Kembali ke ERP Dashboard" title="Manufacturing dan Production Planning" description="Perencanaan produksi, BOM, penjadwalan produksi, dan perencanaan kapasitas. Semua data di halaman ini adalah data contoh." />

        <section class="ds-card mf-head" aria-label="Tentang modul">
            <span class="eh-ic mf-ic" data-tone="ok" aria-hidden="true"><Factory /></span>
            <div class="mf-head-t">
                <p class="mf-head-n">Manufacturing &amp; Production Planning <Badge variant="outline" class="ds-status" data-status="wait"><Clock aria-hidden="true" />Prototype</Badge></p>
                <p class="mf-head-d">Perencanaan produksi, BOM management, production scheduling, dan capacity planning.</p>
                <p class="mf-head-c"><span class="eh-chip" data-ready="true"><Layers aria-hidden="true" />Operations</span></p>
            </div>
        </section>

        <aside class="ds-card mf-note" role="note">
            <Info aria-hidden="true" />
            <p>Angka pada dashboard ini masih <b>dummy (prototype)</b> sebagai referensi tampilan modul. Saat modul diaktifkan, data terhubung otomatis ke sistem lewat <b>API</b>. Struktur kartu dan grafik tetap sama, hanya sumber datanya yang berganti.</p>
        </aside>

        <section class="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Ringkasan per fitur">
            <div v-for="k in KPI" :key="k.label" class="ds-card ds-stat">
                <p class="ds-stat-l">{{ k.label }}</p>
                <p class="ds-stat-n mf-kv">{{ k.value }}
                    <span class="mf-d" :data-up="k.up"><component :is="k.up ? TrendingUp : TrendingDown" aria-hidden="true" /><span class="sr-only">{{ k.up ? "Naik" : "Turun" }} </span>{{ k.delta }}</span>
                </p>
                <p class="ds-stat-c">dibanding bulan lalu</p>
            </div>
        </section>

        <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <section class="ds-card erp-c lg:col-span-2" aria-labelledby="mf-tr">
                <div class="erp-c-h"><h2 id="mf-tr" class="da-h2">Tren Aktivitas Bulanan</h2><span class="mf-sub">12 bulan terakhir</span></div>
                <ChartGrouped :data="trend" :names="['2026', '2025']" :colors="[3, 7]" caption="Aktivitas Manufacturing per bulan, 2026 dibanding 2025" unit="" :height="240" />
            </section>
            <section class="ds-card erp-c" aria-labelledby="mf-br">
                <div class="erp-c-h"><h2 id="mf-br" class="da-h2">Distribusi per Fitur</h2></div>
                <ChartBars :data="breakdown" caption="Volume per fitur Manufacturing" :color="3" />
            </section>
        </div>

        <section class="ds-card erp-c" aria-labelledby="mf-ak">
            <div class="erp-c-h"><h2 id="mf-ak" class="da-h2">Aktivitas Terbaru</h2><span class="mf-sub">Contoh data</span></div>
            <div class="tk-tbl">
                <Table class="min-w-[620px]">
                    <TableCaption class="sr-only">Aktivitas terbaru modul Manufacturing. Data contoh.</TableCaption>
                    <TableHeader><TableRow><TableHead scope="col">Kode</TableHead><TableHead scope="col">Nama</TableHead><TableHead scope="col" class="text-right">Nilai</TableHead><TableHead scope="col" class="text-center">Status</TableHead><TableHead scope="col" class="text-right">Tanggal</TableHead></TableRow></TableHeader>
                    <TableBody>
                        <TableRow v-for="r in ROWS" :key="r[0]">
                            <TableCell class="font-semibold whitespace-nowrap">{{ r[0] }}</TableCell>
                            <TableCell>{{ r[1] }}</TableCell>
                            <TableCell class="text-right tabular-nums whitespace-nowrap">{{ r[2] }}</TableCell>
                            <TableCell class="text-center"><Badge variant="outline" class="ds-status" :data-status="TONE[r[3]]">{{ r[3] }}</Badge></TableCell>
                            <TableCell class="text-right whitespace-nowrap">{{ r[4] }}</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </div>
        </section>
    </div>
</template>
